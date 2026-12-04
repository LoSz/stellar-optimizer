import type { CharacterKey } from '@genshin-optimizer/gi/consts'
import {
  type RotationTemplate,
  rotationTemplates,
} from '@genshin-optimizer/engine/sim'
import type { Tierlist, TierlistEntry } from './tierlist'

/** What the account has of a character */
export interface OwnedCharacter {
  level: number
  constellation: number
}

export interface AccountPlanOptions {
  /** Teams in the lineup, none sharing a character (2: the two halves of the Abyss) */
  teamCount: number
  /** Candidate teams kept, best first */
  maxCandidates?: number
  /** Rotations to match teams with; absent: the built-in templates */
  templates?: readonly RotationTemplate[]
}

/** A team the account can field */
export interface PlannedTeam {
  members: CharacterKey[]
  /** Its tier (the best of its members' in a character tierlist), 0 the best */
  tier: number
  score: number
  /** From a team of the tierlist (its line), or a built-in rotation's team */
  source: 'tierlist' | 'template'
  line?: number
  /** Members that took a slot's alternative instead of its first choice */
  substitutes: CharacterKey[]
  /** The rotation it is played with: the tierlist's own, or a built-in one for these members */
  rotation?: { text: string; opener?: string; template?: string }
}

export interface AccountPlan {
  candidates: PlannedTeam[]
  /** The best teams that share no character, at most `teamCount`, best first */
  lineup: PlannedTeam[]
  /** Tierlist teams the account cannot field, and the characters it lacks */
  unfieldable: { line: number; tier: number; missing: CharacterKey[] }[]
}

const TIER_POINTS = 100
const SUBSTITUTE_COST = 10
const ROTATION_BONUS = 15
const INVESTMENT_POINTS = 10
const MAX_LEVEL = 90
const MAX_CONSTELLATION = 6
// (C(60, 4) lineups at most: an exhaustive search stays well under a second)
const SEARCH_LIMIT = 60
const MAX_LINEUP = 4

const tierPoints = (tier: number, tiers: number) =>
  (tiers - tier) * TIER_POINTS

const teamKey = (members: readonly CharacterKey[]) =>
  [...members].sort().join('|')

function investment(
  members: readonly CharacterKey[],
  owned: Partial<Record<CharacterKey, OwnedCharacter>>
) {
  const total = members.reduce((sum, key) => {
    const char = owned[key]
    if (!char) return sum
    return (
      sum +
      Math.min(char.level, MAX_LEVEL) / MAX_LEVEL +
      char.constellation / MAX_CONSTELLATION / 2
    )
  }, 0)
  return (total / Math.max(members.length, 1)) * INVESTMENT_POINTS
}

/** The built-in rotation written for exactly these members */
function templateFor(
  members: readonly CharacterKey[],
  templates: readonly RotationTemplate[]
) {
  const key = teamKey(members)
  return templates.find((t) => teamKey(t.members) === key)
}

/** The first choice of each slot the account has, preferring a slot's earlier alternatives */
function fillSlots(
  entry: TierlistEntry,
  owned: Partial<Record<CharacterKey, OwnedCharacter>>
) {
  const members: CharacterKey[] = []
  const substitutes: CharacterKey[] = []
  const missing: CharacterKey[] = []
  for (const slot of entry.slots) {
    const pick = slot.find((key) => owned[key] && !members.includes(key))
    if (!pick) {
      missing.push(slot[0]!)
      continue
    }
    members.push(pick)
    if (pick !== slot[0]) substitutes.push(pick)
  }
  return { members, substitutes, missing }
}

function rotationOf(
  members: readonly CharacterKey[],
  written: string | undefined,
  templates: readonly RotationTemplate[]
): PlannedTeam['rotation'] {
  if (written) return { text: written }
  const template = templateFor(members, templates)
  if (!template) return undefined
  return {
    text: template.text,
    ...(template.opener ? { opener: template.opener } : {}),
    template: template.id,
  }
}

function teamCandidates(
  tierlist: Tierlist,
  owned: Partial<Record<CharacterKey, OwnedCharacter>>,
  templates: readonly RotationTemplate[]
) {
  const candidates: PlannedTeam[] = []
  const unfieldable: AccountPlan['unfieldable'] = []
  for (const entry of tierlist.entries) {
    const { members, substitutes, missing } = fillSlots(entry, owned)
    if (missing.length) {
      unfieldable.push({ line: entry.line, tier: entry.tier, missing })
      continue
    }
    const rotation = rotationOf(members, entry.rotation, templates)
    candidates.push({
      members,
      tier: entry.tier,
      score:
        tierPoints(entry.tier, tierlist.tiers.length) -
        substitutes.length * SUBSTITUTE_COST +
        (rotation ? ROTATION_BONUS : 0) +
        investment(members, owned),
      source: 'tierlist',
      line: entry.line,
      substitutes,
      ...(rotation ? { rotation } : {}),
    })
  }
  return { candidates, unfieldable }
}

/**
 * A character tierlist's teams: the built-in rotations' teams the account has every member of,
 * scored by their members' tiers (the main DPS's counted twice)
 */
function characterCandidates(
  tierlist: Tierlist,
  owned: Partial<Record<CharacterKey, OwnedCharacter>>,
  templates: readonly RotationTemplate[]
) {
  const tierOf = new Map<CharacterKey, number>()
  for (const entry of tierlist.entries) {
    const key = entry.slots[0]?.[0]
    if (key && !tierOf.has(key)) tierOf.set(key, entry.tier)
  }
  const tiers = tierlist.tiers.length
  const points = (key: CharacterKey) => {
    const tier = tierOf.get(key)
    return tier === undefined ? 0 : tierPoints(tier, tiers)
  }
  const candidates: PlannedTeam[] = []
  for (const template of templates) {
    if (!template.members.every((key) => owned[key])) continue
    if (!tierOf.has(template.characterKey)) continue
    const members = [
      template.characterKey,
      ...template.members.filter((key) => key !== template.characterKey),
    ]
    const ranked = members.filter((key) => tierOf.has(key))
    candidates.push({
      members,
      tier: Math.min(...ranked.map((key) => tierOf.get(key)!)),
      score:
        (members.reduce((sum, key) => sum + points(key), 0) +
          points(template.characterKey)) /
          (members.length + 1) +
        ROTATION_BONUS +
        investment(members, owned),
      source: 'template',
      substitutes: [],
      rotation: {
        text: template.text,
        ...(template.opener ? { opener: template.opener } : {}),
        template: template.id,
      },
    })
  }
  return { candidates, unfieldable: [] }
}

/**
 * The most disjoint teams, at most `count` (up to 4), with the highest total score (ties: the
 * earlier candidates)
 */
export function bestLineup(candidates: readonly PlannedTeam[], count: number) {
  const size = Math.min(Math.max(count, 1), MAX_LINEUP)
  const pool = candidates.slice(0, SEARCH_LIMIT)
  let best: PlannedTeam[] = []
  let bestScore = Number.NEGATIVE_INFINITY
  const used = new Set<CharacterKey>()
  const chosen: PlannedTeam[] = []
  const search = (from: number, score: number) => {
    const better =
      chosen.length > best.length ||
      (chosen.length === best.length && score > bestScore)
    if (better) {
      best = [...chosen]
      bestScore = score
    }
    if (chosen.length === size) return
    for (let i = from; i < pool.length; i++) {
      const team = pool[i]!
      if (team.members.some((key) => used.has(key))) continue
      for (const key of team.members) used.add(key)
      chosen.push(team)
      search(i + 1, score + team.score)
      chosen.pop()
      for (const key of team.members) used.delete(key)
    }
  }
  search(0, 0)
  return best
}

/**
 * The teams an account can field from a tierlist, best first, and the lineup of disjoint teams to
 * optimize: tier first, then fewer substitutes, a rotation to play, and the members' levels and
 * constellations
 */
export function planAccount(
  tierlist: Tierlist,
  owned: Partial<Record<CharacterKey, OwnedCharacter>>,
  { teamCount, maxCandidates = 30, templates = rotationTemplates }: AccountPlanOptions
): AccountPlan {
  const { candidates, unfieldable } =
    tierlist.kind === 'teams'
      ? teamCandidates(tierlist, owned, templates)
      : characterCandidates(tierlist, owned, templates)
  const seen = new Set<string>()
  const ranked = candidates
    .map((team, order) => ({ team, order }))
    .sort((a, b) => b.team.score - a.team.score || a.order - b.order)
    .map(({ team }) => team)
    .filter((team) => {
      const key = teamKey(team.members)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, maxCandidates)
  return {
    candidates: ranked,
    lineup: bestLineup(ranked, teamCount),
    unfieldable,
  }
}

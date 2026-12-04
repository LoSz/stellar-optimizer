import type { CharacterKey } from '@genshin-optimizer/gi/consts'
import { resolveCharacterName } from './characterNames'

/** A tierlist's team, or one character of a character tierlist */
export interface TierlistEntry {
  /** The tier's position, 0 the best */
  tier: number
  /** Per member slot, the characters that may fill it, preferred first ("Bennett / Xiangling") */
  slots: CharacterKey[][]
  /** The written rotation given under it (a line starting with `>`), in the site's syntax */
  rotation?: string
  /** Its line in the text, from 1 */
  line: number
}

export interface Tierlist {
  /** What each entry lists: whole teams, or characters ranked on their own */
  kind: 'teams' | 'characters'
  /** Tier labels, best first */
  tiers: string[]
  entries: TierlistEntry[]
  /** Names that match no character (or more than one) */
  unknown: { name: string; line: number }[]
}

export type TierlistKind = Tierlist['kind'] | 'auto'

const TEAM_SIZE = 4
const MAX_NAME_WORDS = 3

const headerPattern =
  /^\s*(?:\[\s*([^\]]{1,12})\s*\]|(.{1,12}?)\s*(?:tier)?\s*:|(.{1,12}?)\s+tier)\s*$/i
const inlinePattern = /^\s*([^:,;/]{1,12}?)\s*(?:tier)?\s*:\s*(.+)$/i

/** A slot's text ("Bennett / Xiangling") as the characters it names */
function slotKeys(
  text: string,
  unknown: (name: string) => void
): CharacterKey[] {
  const keys: CharacterKey[] = []
  for (const name of text.split('/').map((s) => s.trim())) {
    if (!name) continue
    const key = resolveCharacterName(name)
    if (key) {
      if (!keys.includes(key)) keys.push(key)
    } else unknown(name)
  }
  return keys
}

/** Names written without separators ("Hu Tao Xingqiu Zhongli Yelan"), longest match first */
function splitNames(text: string, unknown: (name: string) => void) {
  const words = text.split(/\s+/).filter(Boolean)
  const slots: CharacterKey[][] = []
  let i = 0
  while (i < words.length) {
    let taken = 0
    for (let n = Math.min(MAX_NAME_WORDS, words.length - i); n > 0; n--) {
      const key = resolveCharacterName(words.slice(i, i + n).join(' '))
      if (key) {
        slots.push([key])
        taken = n
        break
      }
    }
    if (!taken) {
      unknown(words[i]!)
      taken = 1
    }
    i += taken
  }
  return slots
}

function entrySlots(text: string, unknown: (name: string) => void) {
  const parts = text
    .split(/[,+&]/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length === 1 && !parts[0]!.includes('/')) {
    const whole = resolveCharacterName(parts[0]!)
    return whole ? [[whole]] : splitNames(parts[0]!, unknown)
  }
  return parts
    .map((part) => slotKeys(part, unknown))
    .filter((keys) => keys.length)
}

/**
 * Reads a tierlist written as text:
 *
 * ```
 * S: Mavuika, Citlali, Xilonen, Bennett
 * [A]
 * Neuvillette, Furina, Zhongli / Xilonen, Kazuha
 * > Furina E Q -> Kazuha E Q -> ...
 * ```
 *
 * A tier is a header line (`S:`, `[S]`, `S tier`) or the start of a line (`S: …`). Teams on a line
 * are separated by `;`, members by `,` `+` or `&`, and a slot's alternatives by `/`. A `>` line
 * gives the rotation of the team above it. `#` and `//` start comments. With `kind` `auto`, it is a
 * team tierlist when most entries name four characters, else a character tierlist (where every
 * name on a line is ranked in its tier).
 */
export function parseTierlist(text: string, kind: TierlistKind = 'auto') {
  const tiers: string[] = []
  const raw: { tier: number; slots: CharacterKey[][]; line: number }[] = []
  const rotations = new Map<number, string>()
  const unknown: Tierlist['unknown'] = []
  const tierOf = (label: string) => {
    const name = label.trim()
    const found = tiers.findIndex((t) => t.toLowerCase() === name.toLowerCase())
    if (found >= 0) return found
    tiers.push(name)
    return tiers.length - 1
  }
  let tier = -1
  text.split(/\r?\n/).forEach((source, index) => {
    const line = index + 1
    const content = source.replace(/(^|\s)(#|\/\/).*$/, '').trim()
    if (!content) return
    if (content.startsWith('>')) {
      const last = raw[raw.length - 1]
      if (!last) return
      const rotation = content.slice(1).trim()
      const previous = rotations.get(raw.length - 1)
      rotations.set(
        raw.length - 1,
        previous ? `${previous} -> ${rotation}` : rotation
      )
      return
    }
    const header = content.match(headerPattern)
    const headerLabel =
      header?.[1] ??
      header?.[2] ??
      header?.[3] ??
      (/^[^\s,;/]{1,3}$/.test(content) ? content : undefined)
    if (headerLabel && !resolveCharacterName(headerLabel)) {
      tier = tierOf(headerLabel)
      return
    }
    let body = content
    const inline = content.match(inlinePattern)
    if (inline && !resolveCharacterName(inline[1]!)) {
      tier = tierOf(inline[1]!)
      body = inline[2]!
    }
    if (tier < 0) tier = tierOf('Unranked')
    const missing = (name: string) => unknown.push({ name, line })
    for (const entry of body.split(';')) {
      const slots = entrySlots(entry, missing)
      if (slots.length) raw.push({ tier, slots, line })
    }
  })
  const teamLike = raw.filter((e) => e.slots.length === TEAM_SIZE).length
  const resolved: Tierlist['kind'] =
    kind === 'auto' ? (teamLike * 2 > raw.length ? 'teams' : 'characters') : kind
  const entries: TierlistEntry[] =
    resolved === 'teams'
      ? raw.map((e, i) => {
          const rotation = rotations.get(i)
          return {
            tier: e.tier,
            slots: e.slots,
            line: e.line,
            ...(rotation ? { rotation } : {}),
          }
        })
      : raw.flatMap((e) =>
          e.slots.flat().map((key) => ({
            tier: e.tier,
            slots: [[key]],
            line: e.line,
          }))
        )
  return { kind: resolved, tiers, entries, unknown } satisfies Tierlist
}

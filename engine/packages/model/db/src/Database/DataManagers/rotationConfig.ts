import type {
  ArtifactSlotKey,
  CharacterKey,
} from '@genshin-optimizer/gi/consts'
import { artSlotMainKeys } from '@genshin-optimizer/gi/consts'
import type { ArtCharDatabase } from '../ArtCharDatabase'
import type { CustomMultiTarget, CustomTarget } from './CustomMultiTarget'
import { MAX_NAME_LENGTH, validateCustomMultiTarget } from './CustomMultiTarget'
import type {
  ArtSetExclusion,
  ArtSetExclusionKey,
  OptConfig,
} from './OptConfigDataManager'
import { allArtifactSetExclusionKeys, isSetRule } from './OptConfigDataManager'
import type { ArtifactData } from './Team'
import type { TeamOptAttack } from './TeamOpt'

export const OPT_CONFIG_FILE_TYPE = 'stellar-opt-config'
export const OPT_CONFIG_FILE_VERSION = 1

/** What a saved rotation's multi-target cannot hold: the attack kept only its path and hits */
const lossyAttackFields = [
  'limits',
  'states',
  'statSnapshots',
  'onField',
  'talentMultiplier',
  'healing',
  'reactionContributors',
  'reactionContributorStates',
] as const satisfies readonly (keyof TeamOptAttack)[]

/**
 * A member's rotation as a multi-target: one target per attack, weighted by its hits per
 * rotation. `lossy` counts the attacks whose per-attack buff settings the multi-target drops.
 */
export function rotationToMultiTarget(
  attacks: readonly TeamOptAttack[],
  name: string,
  description?: string
): { multiTarget: CustomMultiTarget; lossy: number } {
  let lossy = 0
  const targets: CustomTarget[] = []
  for (const attack of attacks) {
    if (!(attack.hits > 0) || !attack.path.length) continue
    if (attack.path[0] === 'custom') continue
    if (lossyAttackFields.some((field) => attack[field] !== undefined)) lossy++
    targets.push({
      weight: attack.hits,
      path: [...attack.path],
      hitMode: attack.hitMode,
      ...(attack.reaction ? { reaction: attack.reaction } : {}),
      ...(attack.infusionAura ? { infusionAura: attack.infusionAura } : {}),
      bonusStats: { ...(attack.bonusStats ?? {}) },
      description: attack.description ?? '',
    })
  }
  return {
    multiTarget: {
      name: name.slice(0, MAX_NAME_LENGTH),
      description,
      targets,
    },
    lossy,
  }
}

/**
 * A build's shape as optimizer filters: its 4-piece set (or its 2-piece sets) the only bonuses
 * left on, and its sands, goblet and circlet main stats the only ones allowed. Absent: the build
 * has no set bonus (or no main stat) to keep.
 */
export function buildToOptFilters(
  build: ArtifactData
): Pick<Partial<OptConfig>, 'artSetExclusion' | 'mainStatKeys'> {
  const filters: Pick<
    Partial<OptConfig>,
    'artSetExclusion' | 'mainStatKeys'
  > = {}
  const setNum = build.setNum ?? {}
  const bonusSets = Object.entries(setNum).filter(([, n]) => (n ?? 0) >= 2)
  if (bonusSets.length) {
    const exclusion: ArtSetExclusion = {}
    for (const key of allArtifactSetExclusionKeys) {
      if (isSetRule(key)) continue
      const pieces = setNum[key as keyof typeof setNum] ?? 0
      if (pieces >= 4) continue
      exclusion[key as ArtSetExclusionKey] = pieces >= 2 ? [4] : [2, 4]
    }
    filters.artSetExclusion = exclusion
  }
  const mains = build.mains ?? {}
  const slots = [
    'sands',
    'goblet',
    'circlet',
  ] as const satisfies readonly Exclude<ArtifactSlotKey, 'flower' | 'plume'>[]
  if (slots.some((slot) => mains[slot])) {
    filters.mainStatKeys = {
      sands: [...artSlotMainKeys.sands],
      goblet: [...artSlotMainKeys.goblet],
      circlet: [...artSlotMainKeys.circlet],
    }
    for (const slot of slots) {
      const main = mains[slot]
      if (main && (artSlotMainKeys[slot] as readonly string[]).includes(main))
        filters.mainStatKeys[slot] = [main] as never
    }
  }
  return filters
}

/** Puts `multiTarget` in the list: over one with the same name, else at the end. Its index. */
export function upsertMultiTarget(
  list: readonly CustomMultiTarget[],
  multiTarget: CustomMultiTarget
): { list: CustomMultiTarget[]; index: number } {
  const next = [...list]
  const at = next.findIndex(({ name }) => name === multiTarget.name)
  if (at >= 0) {
    next[at] = multiTarget
    return { list: next, index: at }
  }
  next.push(multiTarget)
  return { list: next, index: next.length - 1 }
}

export interface SaveRotationConfigOptions {
  /** The multi-target's name: one with this name already is replaced */
  name: string
  description?: string
  /** Make it the optimization target of the member's Optimize tab */
  setTarget: boolean
  /** The build whose set bonuses and main stats become the Optimize tab's filters */
  build?: ArtifactData
  /** Artifact levels and main stat assumption, from Team Optimize */
  levels?: { levelLow: number; levelHigh: number; assumeMaxMain: boolean }
}

/**
 * Saves a member's rotation as a multi-target on its loadout and, as asked, makes it the
 * Optimize tab's target and its build the Optimize tab's set and main stat filters.
 */
export function saveRotationConfig(
  database: ArtCharDatabase,
  teamCharId: string,
  attacks: readonly TeamOptAttack[],
  options: SaveRotationConfigOptions
): { index: number; targets: number; lossy: number } | undefined {
  const teamChar = database.teamChars.get(teamCharId)
  if (!teamChar) return undefined
  const { multiTarget, lossy } = rotationToMultiTarget(
    attacks,
    options.name,
    options.description
  )
  if (!multiTarget.targets.length) return undefined
  const { list, index } = upsertMultiTarget(
    teamChar.customMultiTargets,
    multiTarget
  )
  database.teamChars.set(teamCharId, { customMultiTargets: list })
  const config: Partial<OptConfig> = {
    ...(options.setTarget
      ? { optimizationTarget: ['custom', index.toString()] }
      : {}),
    ...(options.build ? buildToOptFilters(options.build) : {}),
    ...(options.levels
      ? {
          levelLow: options.levels.levelLow,
          levelHigh: options.levels.levelHigh,
          mainStatAssumptionLevel: options.levels.assumeMaxMain ? 20 : 0,
        }
      : {}),
  }
  if (Object.keys(config).length)
    database.optConfigs.set(teamChar.optConfigId, config)
  return { index, targets: multiTarget.targets.length, lossy }
}

/** A loadout's optimization setup as a file: its multi-targets and Optimize tab settings */
export interface OptConfigFile {
  type: typeof OPT_CONFIG_FILE_TYPE
  version: typeof OPT_CONFIG_FILE_VERSION
  characterKey: CharacterKey
  customMultiTargets: CustomMultiTarget[]
  /** The Optimize tab's settings, without the ones about this player's inventory */
  optConfig: object
}

/** (a cached entry carries its database id, which means nothing in another database) */
function withoutId(config: object): object {
  const { id: _id, ...rest } = config as { id?: unknown }
  return rest
}

export function exportOptConfigFile(
  database: ArtCharDatabase,
  teamCharId: string
): OptConfigFile | undefined {
  const teamChar = database.teamChars.get(teamCharId)
  if (!teamChar) return undefined
  return {
    type: OPT_CONFIG_FILE_TYPE,
    version: OPT_CONFIG_FILE_VERSION,
    characterKey: teamChar.key,
    customMultiTargets: structuredClone(teamChar.customMultiTargets),
    optConfig: withoutId(database.optConfigs.export(teamChar.optConfigId)),
  }
}

/** Reads a config file's text. Absent: not one (or not JSON). */
export function parseOptConfigFile(text: string): OptConfigFile | undefined {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return undefined
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined
  const { type, version, characterKey, customMultiTargets, optConfig } =
    data as Partial<OptConfigFile>
  if (type !== OPT_CONFIG_FILE_TYPE || version !== OPT_CONFIG_FILE_VERSION)
    return undefined
  if (typeof characterKey !== 'string') return undefined
  if (!optConfig || typeof optConfig !== 'object' || Array.isArray(optConfig))
    return undefined
  const targets = Array.isArray(customMultiTargets)
    ? customMultiTargets.flatMap((cmt) => {
        const valid = validateCustomMultiTarget(cmt)
        return valid ? [valid] : []
      })
    : []
  return {
    type,
    version,
    characterKey: characterKey as CharacterKey,
    customMultiTargets: targets,
    optConfig,
  }
}

/**
 * Loads a config file into a loadout: its multi-targets join the loadout's (one with the same
 * name is replaced) and its settings replace the Optimize tab's, apart from the ones about this
 * player's inventory (excluded artifacts and characters), which stay.
 */
export function importOptConfigFile(
  database: ArtCharDatabase,
  teamCharId: string,
  file: OptConfigFile
): boolean {
  const teamChar = database.teamChars.get(teamCharId)
  if (!teamChar) return false
  let list = teamChar.customMultiTargets
  const moved = new Map<number, number>()
  file.customMultiTargets.forEach((multiTarget, i) => {
    const result = upsertMultiTarget(list, multiTarget)
    list = result.list
    moved.set(i, result.index)
  })
  const {
    useExcludedArts: _useExcludedArts,
    excludedLocations: _excludedLocations,
    artExclusion: _artExclusion,
    generatedBuildListId: _generatedBuildListId,
    optimizationTarget,
    ...settings
  } = file.optConfig as Partial<OptConfig>
  let target = Array.isArray(optimizationTarget)
    ? optimizationTarget.filter((s): s is string => typeof s === 'string')
    : undefined
  if (target?.[0] === 'custom') {
    const index = moved.get(Number.parseInt(target[1] ?? ''))
    target = index === undefined ? undefined : ['custom', index.toString()]
  }
  database.teamChars.set(teamCharId, { customMultiTargets: list })
  const current = database.optConfigs.get(teamChar.optConfigId)
  return database.optConfigs.set(teamChar.optConfigId, {
    ...settings,
    optimizationTarget: target,
    ...(current
      ? {
          useExcludedArts: current.useExcludedArts,
          excludedLocations: current.excludedLocations,
          artExclusion: current.artExclusion,
          generatedBuildListId: current.generatedBuildListId,
        }
      : {}),
  })
}

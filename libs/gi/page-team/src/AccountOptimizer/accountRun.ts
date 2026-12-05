import type {
  OwnedCharacter,
  PlannedTeam,
} from '@genshin-optimizer/engine/optimizers/account'
import type { TeamOptResult } from '@genshin-optimizer/engine/optimizers/team'
import {
  initStatus,
  runTeamOpt,
  startTeamOptWorker,
  TeamOptWorkerUnavailable,
} from '@genshin-optimizer/engine/optimizers/team'
import type { CharacterKey, GenderKey } from '@genshin-optimizer/gi/consts'
import type {
  ArtCharDatabase,
  LoadoutDatum,
  TeamOpt,
} from '@genshin-optimizer/gi/db'
import { initTeamOpt } from '@genshin-optimizer/gi/db'
import { nextPaint } from '@genshin-optimizer/gi/solver'
import { runEnemyOf } from '@genshin-optimizer/gi/ui'
import type { i18n } from 'i18next'
import { equipTeamResult } from '../TeamOptimize/apply'
import { memberNamesOf } from '../TeamOptimize/memberNames'
import {
  applySavedRotationAsync,
  teamRunRotationForRun,
} from '../TeamOptimize/rotationReplay'
import {
  playedRotationKey,
  rotationIdOf,
  setWrittenRotation,
} from '../TeamOptimize/rotationStore'
import { templateText } from '../TeamOptimize/rotationText'
import { teamRoster } from '../TeamOptimize/runScope'
import {
  damageInputsKey,
  inventoryRequirementsKey,
} from '../TeamOptimize/useTeamOpt'

/** `Team.importedFrom.name` of the teams the account optimizer made: it reuses them */
export const ACCOUNT_OPTIMIZER_SOURCE = 'Account optimizer'

export type AccountTeamOutcome =
  | { type: 'optimized'; teamId: string; result: TeamOptResult; dps?: number }
  | { type: 'noRotation'; teamId: string }
  | { type: 'failed'; teamId?: string; message: string }

export interface AccountRunSettings {
  i18n: i18n
  gender: GenderKey
  maxWorkers: number
  /** A name for each team (`members` → name) */
  teamName: (team: PlannedTeam) => string
  onTeam: (index: number, outcome?: AccountTeamOutcome) => void
  signal: AbortSignal
}

/** What the account has of each character, for `planAccount` */
export function ownedCharacters(database: ArtCharDatabase) {
  const owned: Partial<Record<CharacterKey, OwnedCharacter>> = {}
  for (const char of database.chars.values)
    owned[char.key] = { level: char.level, constellation: char.constellation }
  return owned
}

const sameMembers = (a: readonly CharacterKey[], b: readonly CharacterKey[]) =>
  a.length === b.length && a.every((key) => b.includes(key))

function teamMembers(database: ArtCharDatabase, teamId: string) {
  return (database.teams.get(teamId)?.loadoutData ?? []).flatMap((datum) => {
    const key = datum && database.teamChars.get(datum.teamCharId)?.key
    return key ? [key] : []
  })
}

/** The account optimizer's earlier team of these members, else a new one */
function teamFor(
  database: ArtCharDatabase,
  team: PlannedTeam,
  name: string,
  teamOpt: Partial<TeamOpt>
) {
  const found = database.teams.keys.find(
    (id) =>
      database.teams.get(id)?.importedFrom?.name === ACCOUNT_OPTIMIZER_SOURCE &&
      sameMembers(teamMembers(database, id), team.members)
  )
  if (found) {
    database.teams.set(found, (stored) => {
      stored.teamOpt = { ...initTeamOpt(), ...stored.teamOpt, ...teamOpt }
    })
    return found
  }
  const loadoutData: LoadoutDatum[] = team.members.map((key) => {
    database.chars.getWithInitWeapon(key)
    return {
      teamCharId: database.teamChars.new(key),
      buildType: 'equipped',
      buildId: '',
      buildTcId: '',
      compare: false,
      compareType: 'equipped',
      compareBuildId: '',
      compareBuildTcId: '',
    }
  })
  return database.teams.new({
    name,
    importedFrom: { name: ACCOUNT_OPTIMIZER_SOURCE },
    loadoutData,
    teamOpt: { ...initTeamOpt(), ...teamOpt },
    lastEdit: Date.now(),
  })
}

async function writeRotation(
  database: ArtCharDatabase,
  teamId: string,
  team: PlannedTeam,
  { i18n, gender }: Pick<AccountRunSettings, 'i18n' | 'gender'>
) {
  const rotation = team.rotation
  if (!rotation) return false
  const names = memberNamesOf(
    team.members.map((characterKey) => ({ characterKey })),
    i18n,
    gender
  )
  const named = (text: string) =>
    rotation.template ? templateText(text, names) : text
  setWrittenRotation(database, rotationIdOf(teamId), {
    text: named(rotation.text),
    opener: named(rotation.opener ?? ''),
    timing: '',
  })
  await nextPaint()
  return applySavedRotationAsync(database, teamId, { kqm: false, i18n, gender })
}

async function optimize(
  database: ArtCharDatabase,
  teamId: string,
  { i18n, gender, maxWorkers, signal }: AccountRunSettings
) {
  const team = database.teams.get(teamId)
  const teamOpt = team?.teamOpt ?? initTeamOpt()
  const job = {
    teamId,
    gender,
    teamOpt,
    rotation: teamRunRotationForRun(database, gender, i18n, teamId),
    maxWorkers,
    lowImpact: false,
  }
  let result: TeamOptResult | undefined
  const startTime = performance.now()
  const updates = {
    onResult: (found: TeamOptResult) => {
      result = found
    },
    onOptions: () => {},
  }
  try {
    const worker = startTeamOptWorker(database, job, {
      ...updates,
      onProgress: () => {},
    })
    signal.addEventListener('abort', worker.stop, { once: true })
    await worker.done
  } catch (error) {
    if (!(error instanceof TeamOptWorkerUnavailable) || signal.aborted)
      throw error
    await runTeamOpt(database, job, initStatus(), updates, () => signal.aborted)
  }
  if (!result) throw new Error('Team optimize found no build')
  const rotation = result.writtenRotation
  database.teamOptResults.setRun(teamId, {
    savedAt: Date.now(),
    seconds: (performance.now() - startTime) / 1000,
    roster: teamRoster(database, teamId),
    requirementsKey: inventoryRequirementsKey(database, teamId),
    inputsKey: damageInputsKey(database, teamId),
    rotationKey: rotation
      ? playedRotationKey(
          rotation.text,
          rotation.opener,
          rotation.timing,
          rotation.frameData
        )
      : undefined,
    teamOpt,
    ...(team ? { enemy: runEnemyOf(team) } : {}),
    result: result as never,
  })
  return result
}

/**
 * Optimizes the lineup's teams in order, best first: each makes (or reuses) its team, writes its
 * rotation and runs Team optimize on the whole inventory, minus the artifacts and weapons the
 * teams before it took. Nothing is equipped: each result is saved on its team, as a Team optimize
 * run is.
 */
export async function runAccountOptimizer(
  database: ArtCharDatabase,
  lineup: readonly PlannedTeam[],
  settings: AccountRunSettings
) {
  const takenArtifacts = new Set<string>()
  const takenWeapons = new Set<string>()
  const outcomes: AccountTeamOutcome[] = []
  for (const [index, team] of lineup.entries()) {
    if (settings.signal.aborted) break
    settings.onTeam(index)
    await nextPaint()
    let teamId: string | undefined
    let outcome: AccountTeamOutcome
    try {
      teamId = teamFor(database, team, settings.teamName(team), {
        onField: team.members[0],
        useOtherChars: true,
        optimizeWeapons: true,
        excludedArts: [...takenArtifacts],
        excludedWeapons: [...takenWeapons],
      })
      if (!(await writeRotation(database, teamId, team, settings)))
        outcome = { type: 'noRotation', teamId }
      else {
        const result = await optimize(database, teamId, settings)
        for (const build of Object.values(result.builds))
          for (const id of Object.values(build ?? {}))
            if (id) takenArtifacts.add(id)
        for (const id of Object.values(result.weapons))
          if (id) takenWeapons.add(id)
        const seconds =
          result.rotationTime ??
          database.teams.get(teamId)?.teamOpt?.rotationTime
        outcome = {
          type: 'optimized',
          teamId,
          result,
          ...(seconds ? { dps: result.after.total / seconds } : {}),
        }
      }
    } catch (error) {
      if (settings.signal.aborted) break
      outcome = {
        type: 'failed',
        ...(teamId ? { teamId } : {}),
        message: error instanceof Error ? error.message : String(error),
      }
    }
    outcomes.push(outcome)
    settings.onTeam(index, outcome)
  }
  return outcomes
}

/** Puts every optimized team's builds on its characters (each team keeps its own undo) */
export function equipAccountResults(
  database: ArtCharDatabase,
  outcomes: readonly (AccountTeamOutcome | undefined)[]
) {
  for (const outcome of outcomes)
    if (outcome?.type === 'optimized')
      equipTeamResult(database, outcome.teamId, outcome.result)
}

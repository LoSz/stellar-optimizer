import {
  allArtifactSetKeys,
  allCharacterKeys,
  allWeaponKeys,
} from '@genshin-optimizer/gi/consts'
import type { TeamLinkJson } from './teamLink'

/**
 * Another site's teams and rotations, pasted into Teams › Import: each source turns its own data
 * into a team link's JSON, which the import page then previews and checks like any team link.
 */
export interface TeamSource {
  /** Shown on the import page as where the teams came from */
  name: string
  /** The source's home page */
  url: string
  /** The pasted text as team link data, or undefined when it is not this source's */
  read(text: string): TeamLinkJson | undefined
}

export const TEAM_SOURCES: readonly TeamSource[] = []

/** The pasted text read by the first source that knows it, with that source named */
export function teamLinkFromSources(
  text: string,
  sources: readonly TeamSource[] = TEAM_SOURCES
): TeamLinkJson | undefined {
  const trimmed = text.trim()
  if (!trimmed) return undefined
  for (const source of sources) {
    let data: TeamLinkJson | undefined
    try {
      data = source.read(trimmed)
    } catch {
      data = undefined
    }
    if (data)
      return {
        ...data,
        source: data.source ?? { name: source.name, url: source.url },
      }
  }
  return undefined
}

const looseName = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toLowerCase()
const looseIndex = (keys: readonly string[]) =>
  new Map(keys.map((key) => [looseName(key), key]))
const CHARACTERS = looseIndex(allCharacterKeys)
const WEAPONS = looseIndex(allWeaponKeys)
const SETS = looseIndex(allArtifactSetKeys)

/**
 * A GOOD key from a name as other sites write it ("Raiden Shogun", "raiden_shogun",
 * "Mistsplitter Reforged"); the name unchanged when it matches none, so the import page names it.
 */
export const goodCharacterKey = (name: string) =>
  CHARACTERS.get(looseName(name)) ?? name
export const goodWeaponKey = (name: string) =>
  WEAPONS.get(looseName(name)) ?? name
export const goodArtifactSetKey = (name: string) =>
  SETS.get(looseName(name)) ?? name

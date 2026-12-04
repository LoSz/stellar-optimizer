import type {
  ArtifactSetKey,
  ArtifactSlotKey,
  AscensionKey,
  CharacterKey,
  MainStatKey,
  SubstatKey,
  WeaponKey,
} from '@genshin-optimizer/gi/consts'
import { charKeyToLocCharKey, talentLimits } from '@genshin-optimizer/gi/consts'
import type {
  IArtifact,
  ICharacter,
  IWeapon,
} from '@genshin-optimizer/gi/schema'
import * as enkaData from '../enka/enkaData_gen.json'
import type { IGOOD } from '../schemas/good-format'

/**
 * HoYoLAB Battle Chronicle (`/event/game_record/genshin/api/character/detail`).
 * Only the fields read here are typed; everything is optional because the API changes without notice.
 */
export interface HoyolabProperty {
  property_type?: number | string
  value?: string | number
  times?: number
}
export interface HoyolabPropInfo {
  property_type?: number
  name?: string
  filter_name?: string
}
export interface HoyolabSkill {
  skill_id?: number
  skill_type?: number
  name?: string
  level?: number
  is_unlock?: boolean
}
export interface HoyolabConstellation {
  id?: number
  pos?: number
  name?: string
  effect?: string
  is_actived?: boolean
}
export interface HoyolabRelic {
  id?: number
  name?: string
  pos?: number
  rarity?: number
  level?: number
  set?: { id?: number; name?: string }
  main_property?: HoyolabProperty
  sub_property_list?: HoyolabProperty[]
}
export interface HoyolabWeapon {
  id?: number
  name?: string
  level?: number
  promote_level?: number
  affix_level?: number
}
export interface HoyolabCharacterBase {
  id?: number
  name?: string
  element?: string
  level?: number
  promote_level?: number
  actived_constellation_num?: number
}
export interface HoyolabCharacter extends HoyolabCharacterBase {
  base?: HoyolabCharacterBase
  weapon?: HoyolabWeapon
  relics?: HoyolabRelic[]
  skills?: HoyolabSkill[]
  constellations?: HoyolabConstellation[]
}
export interface HoyolabDetail {
  list?: HoyolabCharacter[]
  property_map?: Record<string, HoyolabPropInfo>
}

/**
 * The file Stellar Optimizer's HoYoLAB exporter script saves: the Battle Chronicle's own responses,
 * unconverted, so that new characters and fixes only need a site update, not a new script.
 */
export interface HoyolabExport {
  format: 'HoYoLAB'
  game: 'genshin'
  version: 1
  source?: string
  exportedAt?: string
  uid?: string
  server?: string
  nickname?: string
  level?: number
  /** `character/detail` `data` objects (the script asks in batches) */
  details: HoyolabDetail[]
}

export interface HoyolabImport {
  good: IGOOD
  /** The account's characters this app has, in Battle Chronicle order */
  characters: CharacterKey[]
  /** Entries left out: characters, weapons or sets this app doesn't have yet */
  skipped: {
    avatarId: number
    name?: string
    item: 'character' | 'weapon' | 'artifact'
  }[]
  /** The Traveler's, when the account has one */
  gender?: 'F' | 'M'
  uid?: string
  nickname?: string
  level?: number
}

type Ids = {
  characters: Record<string, number[]>
  travelers: Record<string, number[][]>
  weapons: Record<string, number>
  artifactSets: Record<string, number>
}
const ids = enkaData as unknown as Ids

let lookups:
  | {
      characters: Map<number, CharacterKey>
      /** character key -> [auto, skill, burst] skill ids */
      talents: Map<CharacterKey, number[][]>
      /** a Traveler element's skill id -> its key */
      travelerSkills: Map<number, CharacterKey>
      weapons: Map<number, WeaponKey>
      sets: Map<number, ArtifactSetKey>
    }
  | undefined
function tables() {
  if (lookups) return lookups
  const characters = new Map<number, CharacterKey>()
  const talents = new Map<CharacterKey, number[][]>()
  const travelerSkills = new Map<number, CharacterKey>()
  for (const [key, [avatarId, , ...skills]] of Object.entries(
    ids.characters
  )) {
    characters.set(avatarId, key as CharacterKey)
    talents.set(key as CharacterKey, [skills])
  }
  for (const [key, list] of Object.entries(ids.travelers)) {
    talents.set(
      key as CharacterKey,
      list.map(([, ...skills]) => skills)
    )
    // (the Normal Attack is shared by every element: only Skill and Burst tell them apart)
    for (const [, , ...elemental] of list)
      for (const id of elemental) travelerSkills.set(id, key as CharacterKey)
  }
  const invert = <K extends string>(map: Record<string, number>) =>
    new Map(Object.entries(map).map(([key, id]) => [id, key as K]))
  lookups = {
    characters,
    talents,
    travelerSkills,
    weapons: invert<WeaponKey>(ids.weapons),
    sets: invert<ArtifactSetKey>(ids.artifactSets),
  }
  return lookups
}

const TRAVELER_GENDER: Record<number, 'F' | 'M'> = {
  10000005: 'M',
  10000007: 'F',
}
const ELEMENT: Record<string, string> = {
  anemo: 'Anemo',
  wind: 'Anemo',
  geo: 'Geo',
  rock: 'Geo',
  electro: 'Electro',
  electric: 'Electro',
  dendro: 'Dendro',
  grass: 'Dendro',
  hydro: 'Hydro',
  water: 'Hydro',
  pyro: 'Pyro',
  fire: 'Pyro',
  cryo: 'Cryo',
  ice: 'Cryo',
}

const SLOT: Record<number, ArtifactSlotKey> = {
  1: 'flower',
  2: 'plume',
  3: 'sands',
  4: 'goblet',
  5: 'circlet',
}

/** HoYoLAB's `property_type`s are the game's FightProp numbers */
const STAT_BY_TYPE: Record<number, MainStatKey | SubstatKey> = {
  2: 'hp',
  3: 'hp_',
  5: 'atk',
  6: 'atk_',
  8: 'def',
  9: 'def_',
  20: 'critRate_',
  22: 'critDMG_',
  23: 'enerRech_',
  26: 'heal_',
  28: 'eleMas',
  30: 'physical_dmg_',
  40: 'pyro_dmg_',
  41: 'electro_dmg_',
  42: 'hydro_dmg_',
  43: 'dendro_dmg_',
  44: 'anemo_dmg_',
  45: 'geo_dmg_',
  46: 'cryo_dmg_',
}
/** Fallback by the (English) `property_map` name, should the numbers ever change */
const STAT_BY_NAME: Record<string, MainStatKey | SubstatKey> = {
  hp: 'hp',
  maxhp: 'hp',
  atk: 'atk',
  def: 'def',
  critrate: 'critRate_',
  critdmg: 'critDMG_',
  energyrecharge: 'enerRech_',
  healingbonus: 'heal_',
  elementalmastery: 'eleMas',
  physicaldmgbonus: 'physical_dmg_',
  pyrodmgbonus: 'pyro_dmg_',
  electrodmgbonus: 'electro_dmg_',
  hydrodmgbonus: 'hydro_dmg_',
  dendrodmgbonus: 'dendro_dmg_',
  anemodmgbonus: 'anemo_dmg_',
  geodmgbonus: 'geo_dmg_',
  cryodmgbonus: 'cryo_dmg_',
}
const percentOf: Partial<Record<string, MainStatKey | SubstatKey>> = {
  hp: 'hp_',
  atk: 'atk_',
  def: 'def_',
}

const normalize = (s: unknown) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
const stripMarkup = (s: unknown) =>
  String(s ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')

function int(value: unknown, fallback: number) {
  const n = Math.trunc(Number(value))
  return Number.isFinite(n) ? n : fallback
}
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n))

/** "4,780", "10.5%", "+23" -> 4780, 10.5, 23 */
export function hoyolabStatValue(value: unknown): number {
  if (typeof value === 'number') return value
  const n = Number.parseFloat(String(value ?? '').replace(/[,+%\s]/g, ''))
  return Number.isFinite(n) ? n : 0
}

export function hoyolabStatKey(
  property: HoyolabProperty | undefined,
  propertyMap: HoyolabDetail['property_map'] = {}
): MainStatKey | SubstatKey | undefined {
  if (!property) return undefined
  const type = int(property.property_type, -1)
  const byType = STAT_BY_TYPE[type]
  if (byType) return byType
  const info = propertyMap[String(property.property_type)]
  const name = normalize(info?.filter_name || info?.name)
  const byName = STAT_BY_NAME[name.replace(/percent(age)?$/, '')]
  if (!byName) return undefined
  const percent =
    /percent(age)?$/.test(name) || String(property.value ?? '').includes('%')
  return (percent && percentOf[byName]) || byName
}

/** The lowest ascension a level allows: at a cap (20, 40, …, 80) it can be either side. */
function minAscension(level: number): AscensionKey {
  const caps = [20, 40, 50, 60, 70, 80]
  const i = caps.findIndex((cap) => level <= cap)
  return (i === -1 ? 6 : i) as AscensionKey
}

function characterKey(
  character: HoyolabCharacter
): { key: CharacterKey; gender?: 'F' | 'M' } | undefined {
  const t = tables()
  const id = int(character.id, 0)
  const gender = TRAVELER_GENDER[id]
  if (!gender) {
    const key = t.characters.get(id)
    return key && { key }
  }
  for (const skill of character.skills ?? []) {
    const key = t.travelerSkills.get(int(skill.skill_id, 0))
    if (key) return { key, gender }
  }
  const element = ELEMENT[normalize(character.element)]
  return element
    ? { key: `Traveler${element}` as CharacterKey, gender }
    : undefined
}

/**
 * HoYoLAB shows talent levels with constellation bonuses included (a C3 "Lv. 13"), while GOOD
 * keeps the levels the player raised. A constellation's text names the talent it raises.
 */
function talents(
  character: HoyolabCharacter,
  key: CharacterKey,
  constellation: number
): ICharacter['talent'] {
  const skills = (character.skills ?? []).filter(
    (s) => s.skill_type === undefined || s.skill_type === 1
  )
  const byId = new Map(skills.map((s) => [int(s.skill_id, 0), s]))
  const known = tables().talents.get(key) ?? []
  let picked: (HoyolabSkill | undefined)[] = []
  for (const idList of known) {
    const found = idList.map((id) => byId.get(id))
    if (found.some(Boolean)) {
      picked = found
      break
    }
  }
  if (!picked.some(Boolean))
    // (a fourth active talent, such as an alternate sprint, sits between Skill and Burst)
    picked = [skills[0], skills[1], skills[skills.length - 1]]

  const active = (character.constellations ?? [])
    .filter((c) => c.is_actived ?? int(c.pos, 7) <= constellation)
    .map((c) => normalize(stripMarkup(c.effect)))
  const levels = picked.map((skill) => {
    let level = clamp(int(skill?.level, 1), 1, 15)
    const name = normalize(skill?.name)
    if (name)
      for (const effect of active) {
        const boost = new RegExp(`levelof${name}by(\\d)`).exec(effect)
        if (boost) level -= Number(boost[1])
      }
    return Math.max(1, level)
  })
  return { auto: levels[0], skill: levels[1], burst: levels[2] }
}

/** The `character/detail` payloads in whatever shape they came: the exporter file, raw responses, or a bare list. */
function detailsOf(input: unknown): HoyolabDetail[] {
  if (!input || typeof input !== 'object') return []
  if (Array.isArray(input)) return input.flatMap(detailsOf)
  const obj = input as Record<string, unknown>
  if (Array.isArray(obj['details'])) return obj['details'].flatMap(detailsOf)
  if (obj['data'] && typeof obj['data'] === 'object')
    return detailsOf(obj['data'])
  if (Array.isArray(obj['list'])) return [obj as HoyolabDetail]
  return []
}

/** Whether a parsed JSON file is HoYoLAB Battle Chronicle data this converter reads */
export function isHoyolabData(input: unknown): boolean {
  if (!input || typeof input !== 'object') return false
  if ((input as { format?: unknown }).format === 'HoYoLAB') return true
  return detailsOf(input).some((d) =>
    d.list?.some((c) => c && typeof c === 'object' && ('base' in c || 'relics' in c))
  )
}

/**
 * HoYoLAB Battle Chronicle character details as a GOOD import: each character this app has (level,
 * ascension, constellation, talent levels without constellation bonuses) with the weapon and
 * artifacts it wears. The Battle Chronicle has no locks and no unequipped items, so everything
 * comes unlocked and an import should keep what is not in it.
 */
export function hoyolabToGood(input: unknown): HoyolabImport {
  const t = tables()
  const characters: ICharacter[] = []
  const weapons: IWeapon[] = []
  const artifacts: IArtifact[] = []
  const skipped: HoyolabImport['skipped'] = []
  const seen = new Set<CharacterKey>()
  let gender: HoyolabImport['gender']

  for (const detail of detailsOf(input)) {
    const propertyMap = detail.property_map ?? {}
    for (const entry of detail.list ?? []) {
      const character: HoyolabCharacter = { ...entry, ...entry.base }
      const avatarId = int(character.id, 0)
      const found = characterKey(character)
      if (!found) {
        skipped.push({ avatarId, name: character.name, item: 'character' })
        continue
      }
      const { key } = found
      if (seen.has(key)) continue
      seen.add(key)
      if (found.gender) gender = found.gender

      const level = clamp(int(character.level, 1), 1, 100)
      const constellation = clamp(
        int(
          character.actived_constellation_num,
          (character.constellations ?? []).filter((c) => c.is_actived).length
        ),
        0,
        6
      )
      const talent = talents(character, key, constellation)
      let ascension: AscensionKey
      if (character.promote_level !== undefined)
        ascension = clamp(int(character.promote_level, 0), 0, 6) as AscensionKey
      else {
        // At a level cap, the talents tell whether the character is already ascended.
        ascension = minAscension(level)
        const highest = Math.max(talent.auto, talent.skill, talent.burst)
        if (
          [20, 40, 50, 60, 70, 80].includes(level) &&
          highest > talentLimits[ascension]
        )
          ascension = (ascension + 1) as AscensionKey
      }
      characters.push({ key, level, ascension, constellation, talent })

      const location = charKeyToLocCharKey(key)
      const weapon = entry.weapon
      if (weapon) {
        const weaponKey = t.weapons.get(int(weapon.id, 0))
        if (!weaponKey)
          skipped.push({ avatarId, name: weapon.name, item: 'weapon' })
        else {
          const weaponLevel = clamp(int(weapon.level, 1), 1, 90)
          weapons.push({
            key: weaponKey,
            level: weaponLevel,
            ascension: (weapon.promote_level !== undefined
              ? clamp(int(weapon.promote_level, 0), 0, 6)
              : minAscension(weaponLevel)) as AscensionKey,
            refinement: clamp(
              int(weapon.affix_level, 1),
              1,
              5
            ) as IWeapon['refinement'],
            location,
            lock: false,
          })
        }
      }

      for (const relic of entry.relics ?? []) {
        const setKey = t.sets.get(int(relic.set?.id, 0))
        const slotKey = SLOT[int(relic.pos, 0)]
        const mainStatKey = hoyolabStatKey(relic.main_property, propertyMap)
        if (!setKey || !slotKey || !mainStatKey) {
          skipped.push({
            avatarId,
            name: relic.set?.name ?? relic.name,
            item: 'artifact',
          })
          continue
        }
        artifacts.push({
          setKey,
          slotKey,
          level: clamp(int(relic.level, 0), 0, 20),
          rarity: clamp(int(relic.rarity, 5), 1, 5) as IArtifact['rarity'],
          mainStatKey: mainStatKey as MainStatKey,
          location,
          lock: false,
          substats: (relic.sub_property_list ?? []).flatMap((sub) => {
            const statKey = hoyolabStatKey(sub, propertyMap)
            return statKey
              ? [
                  {
                    key: statKey as SubstatKey,
                    value: hoyolabStatValue(sub.value),
                  },
                ]
              : []
          }),
        })
      }
    }
  }

  const meta =
    input && typeof input === 'object' && !Array.isArray(input)
      ? (input as Partial<HoyolabExport>)
      : {}
  return {
    good: {
      format: 'GOOD',
      source: 'HoYoLAB',
      version: 3,
      characters,
      weapons,
      artifacts,
    },
    characters: characters.map((c) => c.key),
    skipped,
    ...(gender ? { gender } : {}),
    ...(meta.uid ? { uid: String(meta.uid) } : {}),
    ...(meta.nickname ? { nickname: String(meta.nickname) } : {}),
    ...(meta.level ? { level: int(meta.level, 0) } : {}),
  }
}

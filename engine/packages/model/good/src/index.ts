// Re-export all schemas and types from gi-schema

export type {
  ArtifactSortKey,
  FilterOption,
  IArtifact,
  ICharacter,
  ICharacterTalent,
  ISubstat,
  IWeapon,
} from '@genshin-optimizer/gi/schema'
export {
  artifactSchema,
  artifactSortKeys,
  characterSchema,
  filterOptionSchema,
  initialFilterOption,
  isTalentKey,
  parseArtifact,
  parseCharacter,
  parseWeapon,
  substatSchema,
  weaponSchema,
} from '@genshin-optimizer/gi/schema'
export type { EnkaAvatar, EnkaImport, EnkaShowcase } from './enka/enkaToGood'
// Enka.Network showcases as GOOD imports
export {
  enkaAvatarCharacterKey,
  enkaFightStats,
  enkaToGood,
} from './enka/enkaToGood'
export type {
  HoyolabExport,
  HoyolabImport,
} from './hoyolab/hoyolabToGood'
// HoYoLAB Battle Chronicle character details as GOOD imports
export { hoyolabToGood, isHoyolabData } from './hoyolab/hoyolabToGood'
// GOOD format (specific to this package)
export type { IGOOD } from './schemas/good-format'

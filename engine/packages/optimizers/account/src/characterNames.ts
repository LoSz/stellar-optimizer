import {
  allCharacterKeys,
  allElementKeys,
  type CharacterKey,
} from '@genshin-optimizer/gi/consts'

const normalize = (name: string) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

/** Community names that no part of the key gives */
const NICKNAMES: Record<string, CharacterKey> = {
  childe: 'Tartaglia',
  ei: 'RaidenShogun',
  raiden: 'RaidenShogun',
  kazuha: 'KaedeharaKazuha',
  ayaka: 'KamisatoAyaka',
  ayato: 'KamisatoAyato',
  kokomi: 'SangonomiyaKokomi',
  itto: 'AratakiItto',
  yae: 'YaeMiko',
  kuki: 'KukiShinobu',
  sara: 'KujouSara',
  heizou: 'ShikanoinHeizou',
  scaramouche: 'Wanderer',
  scara: 'Wanderer',
}

const travelerAliases = (): [string, CharacterKey][] =>
  allElementKeys.flatMap((element) => {
    const key = allCharacterKeys.find(
      (k) => k.toLowerCase() === `traveler${element}`
    )
    if (!key) return []
    return [
      `traveler${element}`,
      `${element}traveler`,
      `${element}mc`,
      `mc${element}`,
    ].map((alias): [string, CharacterKey] => [alias, key])
  })

let index: Map<string, CharacterKey> | undefined

function nameIndex() {
  if (index) return index
  const found = new Map<string, CharacterKey>()
  const byWord = new Map<string, Set<CharacterKey>>()
  for (const key of allCharacterKeys) {
    found.set(normalize(key), key)
    if (key.startsWith('Traveler')) continue
    for (const word of key.split(/(?=[A-Z])/)) {
      const w = normalize(word)
      if (w.length < 3) continue
      const keys = byWord.get(w) ?? new Set()
      keys.add(key)
      byWord.set(w, keys)
    }
  }
  for (const [word, keys] of byWord)
    if (keys.size === 1 && !found.has(word)) found.set(word, [...keys][0]!)
  for (const [alias, key] of [
    ...Object.entries(NICKNAMES),
    ...travelerAliases(),
  ])
    if (allCharacterKeys.includes(key as CharacterKey) && !found.has(alias))
      found.set(alias, key as CharacterKey)
  index = found
  return found
}

/**
 * The character a tierlist names: its key, any word of it no other character shares ("Kazuha",
 * "Shogun"), a common nickname ("Childe", "Ei"), "Anemo Traveler", or the start of exactly one key.
 * Constellation and refinement marks ("C6", "(C2R1)") are ignored.
 */
export function resolveCharacterName(name: string): CharacterKey | undefined {
  const cleaned = normalize(
    name.replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\b[CcRr]\d\b/g, ' ')
  )
  if (!cleaned) return undefined
  const names = nameIndex()
  const exact = names.get(cleaned)
  if (exact) return exact
  if (cleaned.length < 4) return undefined
  const starts = allCharacterKeys.filter(
    (key) =>
      !key.startsWith('Traveler') && normalize(key).startsWith(cleaned)
  )
  return starts.length === 1 ? starts[0] : undefined
}

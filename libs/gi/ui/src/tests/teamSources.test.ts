import { describe, expect, it } from 'vitest'
import type { TeamSource } from '../util/teamSources'
import {
  goodArtifactSetKey,
  goodCharacterKey,
  goodWeaponKey,
  teamLinkFromSources,
} from '../util/teamSources'

const example: TeamSource = {
  name: 'Example',
  url: 'https://example.com',
  read: (text) =>
    text.startsWith('example:')
      ? {
          format: 'stellar-team',
          version: 1,
          teams: [{ members: [{ character: text.slice(8) }] }],
        }
      : undefined,
}
const broken: TeamSource = {
  name: 'Broken',
  url: 'https://broken.example',
  read: () => {
    throw new Error('bad data')
  },
}

describe('team sources', () => {
  it('reads pasted text with the first source that knows it, naming the source', () => {
    expect(teamLinkFromSources(' example:Bennett ', [broken, example])).toEqual(
      {
        format: 'stellar-team',
        version: 1,
        source: { name: 'Example', url: 'https://example.com' },
        teams: [{ members: [{ character: 'Bennett' }] }],
      }
    )
    expect(teamLinkFromSources('other', [example])).toBeUndefined()
    expect(teamLinkFromSources('   ', [example])).toBeUndefined()
  })

  it('finds GOOD keys from names as other sites write them', () => {
    expect(goodCharacterKey('Raiden Shogun')).toBe('RaidenShogun')
    expect(goodCharacterKey('raiden_shogun')).toBe('RaidenShogun')
    expect(goodCharacterKey('Kaedehara Kazuha')).toBe('KaedeharaKazuha')
    expect(goodWeaponKey('Mistsplitter Reforged')).toBe('MistsplitterReforged')
    expect(goodArtifactSetKey('Emblem of Severed Fate')).toBe(
      'EmblemOfSeveredFate'
    )
    expect(goodCharacterKey('Nobody')).toBe('Nobody')
  })
})

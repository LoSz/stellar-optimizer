import type { RotationTemplate } from '@genshin-optimizer/engine/sim'
import type { CharacterKey } from '@genshin-optimizer/gi/consts'
import { describe, expect, it } from 'vitest'
import {
  bestLineup,
  type OwnedCharacter,
  type PlannedTeam,
  planAccount,
} from '../accountPlan'
import { resolveCharacterName } from '../characterNames'
import { parseTierlist } from '../tierlist'

const own = (...keys: CharacterKey[]) =>
  Object.fromEntries(
    keys.map((key) => [key, { level: 90, constellation: 0 }])
  ) as Partial<Record<CharacterKey, OwnedCharacter>>

const template = (
  characterKey: CharacterKey,
  members: CharacterKey[]
): RotationTemplate => ({
  id: members.join('-'),
  characterKey,
  kind: 'hypercarry',
  members,
  text: members.map((m) => `${m} E`).join(' -> '),
  seconds: 20,
  source: { name: 'test', url: '' },
})

describe('resolveCharacterName', () => {
  it.each([
    ['Hu Tao', 'HuTao'],
    ['kazuha', 'KaedeharaKazuha'],
    ['Raiden Shogun', 'RaidenShogun'],
    ['Ei', 'RaidenShogun'],
    ['Childe', 'Tartaglia'],
    ['Bennett (C6)', 'Bennett'],
    ['C2 Xingqiu', 'Xingqiu'],
    ['Anemo Traveler', 'TravelerAnemo'],
    ['neuvi', 'Neuvillette'],
  ])('%s is %s', (name, key) => {
    expect(resolveCharacterName(name)).toBe(key)
  })

  it('leaves unknown and ambiguous names out', () => {
    expect(resolveCharacterName('Paimon')).toBeUndefined()
    expect(resolveCharacterName('Kamisato')).toBeUndefined()
  })
})

describe('parseTierlist', () => {
  it('reads tiers, teams, alternatives and rotations', () => {
    const list = parseTierlist(
      [
        '# my list',
        'S: Mavuika, Citlali, Xilonen, Bennett',
        '[A]',
        'Neuvillette, Furina, Zhongli / Xilonen, Kazuha',
        '> Neuvillette C -> Furina E',
        'B tier',
        'Hu Tao Xingqiu Zhongli Yelan; Raiden + Bennett + Xingqiu + Xiangling',
      ].join('\n')
    )
    expect(list.kind).toBe('teams')
    expect(list.tiers).toEqual(['S', 'A', 'B'])
    expect(list.entries.map((e) => [e.tier, e.line])).toEqual([
      [0, 2],
      [1, 4],
      [2, 7],
      [2, 7],
    ])
    expect(list.entries[1]!.slots[2]).toEqual(['Zhongli', 'Xilonen'])
    expect(list.entries[1]!.rotation).toBe('Neuvillette C -> Furina E')
    expect(list.entries[2]!.slots.flat()).toEqual([
      'HuTao',
      'Xingqiu',
      'Zhongli',
      'Yelan',
    ])
    expect(list.unknown).toEqual([])
  })

  it('reads a character tierlist and reports unknown names', () => {
    const list = parseTierlist('SS: Neuvillette, Furina, Paimon\nS: Bennett')
    expect(list.kind).toBe('characters')
    expect(list.entries.map((e) => [e.tier, e.slots[0]![0]])).toEqual([
      [0, 'Neuvillette'],
      [0, 'Furina'],
      [1, 'Bennett'],
    ])
    expect(list.unknown).toEqual([{ name: 'Paimon', line: 1 }])
  })
})

describe('planAccount', () => {
  const templates = [
    template('Neuvillette', [
      'Neuvillette',
      'Furina',
      'Zhongli',
      'KaedeharaKazuha',
    ]),
    template('HuTao', ['HuTao', 'Xingqiu', 'Zhongli', 'Yelan']),
    template('RaidenShogun', [
      'RaidenShogun',
      'Bennett',
      'Xingqiu',
      'Xiangling',
    ]),
  ]

  it('fields what the account has, substitutes, and picks a disjoint lineup', () => {
    const list = parseTierlist(
      [
        'S: Mavuika, Citlali, Xilonen, Bennett',
        'S: Neuvillette, Furina, Xilonen / Zhongli, Kazuha',
        'A: Hu Tao, Xingqiu, Zhongli, Yelan',
        'B: Raiden, Bennett, Xingqiu, Xiangling',
      ].join('\n')
    )
    const plan = planAccount(
      list,
      own(
        'Neuvillette',
        'Furina',
        'Zhongli',
        'KaedeharaKazuha',
        'HuTao',
        'Xingqiu',
        'Yelan',
        'RaidenShogun',
        'Bennett',
        'Xiangling'
      ),
      { teamCount: 2, templates }
    )
    expect(plan.unfieldable).toEqual([
      { line: 1, tier: 0, missing: ['Mavuika', 'Citlali', 'Xilonen'] },
    ])
    expect(plan.candidates.map((t) => t.members[0])).toEqual([
      'Neuvillette',
      'HuTao',
      'RaidenShogun',
    ])
    expect(plan.candidates[0]!.substitutes).toEqual(['Zhongli'])
    expect(plan.candidates[0]!.rotation?.template).toBe(templates[0]!.id)
    // (Hu Tao's team shares Zhongli with the S team: the lineup takes Raiden's instead)
    expect(plan.lineup.map((t) => t.members[0])).toEqual([
      'Neuvillette',
      'RaidenShogun',
    ])
  })

  it('builds a character tierlist into the built-in teams it can field', () => {
    const list = parseTierlist('S: Hu Tao, Raiden\nA: Neuvillette')
    const plan = planAccount(
      list,
      own(
        'HuTao',
        'Xingqiu',
        'Zhongli',
        'Yelan',
        'RaidenShogun',
        'Bennett',
        'Xiangling'
      ),
      { teamCount: 2, templates }
    )
    expect(plan.candidates.map((t) => t.members[0]).sort()).toEqual([
      'HuTao',
      'RaidenShogun',
    ])
    expect(plan.candidates.every((t) => t.source === 'template')).toBe(true)
    expect(plan.lineup).toHaveLength(1)
  })
})

describe('bestLineup', () => {
  const team = (score: number, ...members: CharacterKey[]): PlannedTeam => ({
    members,
    tier: 0,
    score,
    source: 'tierlist',
    substitutes: [],
  })

  it('prefers more teams, then the higher total', () => {
    const a = team(300, 'HuTao', 'Xingqiu')
    const b = team(250, 'HuTao', 'Yelan')
    const c = team(200, 'Xingqiu', 'Bennett')
    const d = team(100, 'Bennett', 'Furina')
    expect(bestLineup([a, b, c, d], 2)).toEqual([b, c])
    expect(bestLineup([a, b, c, d], 1)).toEqual([a])
  })
})

import { describe, expect, it } from 'vitest'
import * as fixture from './fixtures/export.json'
import {
  hoyolabStatKey,
  hoyolabStatValue,
  hoyolabToGood,
  isHoyolabData,
} from './hoyolabToGood'

const data = JSON.parse(JSON.stringify(fixture)) as Record<string, unknown>

describe('hoyolabToGood', () => {
  it('reads each character with its weapon and artifacts', () => {
    const result = hoyolabToGood(data)
    expect(result.characters).toEqual([
      'HuTao',
      'KamisatoAyaka',
      'TravelerDendro',
      'Bennett',
    ])
    expect(result).toMatchObject({
      uid: '800000001',
      nickname: 'Tester',
      level: 60,
      gender: 'F',
    })
    expect(result.good).toMatchObject({
      format: 'GOOD',
      version: 3,
      source: 'HoYoLAB',
    })
    expect(result.skipped).toEqual([
      { avatarId: 10000046, name: 'Unreleased Set', item: 'artifact' },
      { avatarId: 10009999, name: 'Someone New', item: 'character' },
      { avatarId: 10000032, name: 'New Sword', item: 'weapon' },
    ])
  })

  it('takes constellation bonuses off the talent levels HoYoLAB shows', () => {
    const { good } = hoyolabToGood(data)
    const byKey = Object.fromEntries(
      (good.characters ?? []).map((c) => [c.key, c])
    )
    expect(byKey['HuTao']).toEqual({
      key: 'HuTao',
      level: 90,
      ascension: 6,
      constellation: 3,
      talent: { auto: 10, skill: 10, burst: 10 },
    })
    expect(byKey['Bennett']?.talent).toEqual({ auto: 1, skill: 8, burst: 10 })
    expect(byKey['Bennett']?.constellation).toBe(6)
  })

  it('finds talents by skill id, past an alternate sprint', () => {
    const { good } = hoyolabToGood(data)
    const ayaka = good.characters?.find((c) => c.key === 'KamisatoAyaka')
    expect(ayaka?.talent).toEqual({ auto: 6, skill: 8, burst: 9 })
  })

  it('reads ascension at a level cap from the talents', () => {
    const { good } = hoyolabToGood(data)
    const ayaka = good.characters?.find((c) => c.key === 'KamisatoAyaka')
    expect(ayaka).toMatchObject({ level: 80, ascension: 6 })
    const bennett = good.characters?.find((c) => c.key === 'Bennett')
    expect(bennett).toMatchObject({ level: 80, ascension: 6 })
    const traveler = good.characters?.find((c) => c.key === 'TravelerDendro')
    expect(traveler).toMatchObject({ level: 70, ascension: 4 })
  })

  it('converts weapons and artifacts', () => {
    const { good } = hoyolabToGood(data)
    expect(good.weapons).toEqual([
      {
        key: 'StaffOfHoma',
        level: 90,
        ascension: 6,
        refinement: 1,
        location: 'HuTao',
        lock: false,
      },
      expect.objectContaining({
        key: 'MistsplitterReforged',
        level: 80,
        ascension: 5,
        refinement: 2,
      }),
      expect.objectContaining({ key: 'AquilaFavonia', location: 'Traveler' }),
    ])
    expect(good.artifacts).toHaveLength(5)
    expect(good.artifacts?.[0]).toEqual({
      setKey: 'CrimsonWitchOfFlames',
      slotKey: 'flower',
      level: 20,
      rarity: 5,
      mainStatKey: 'hp',
      location: 'HuTao',
      lock: false,
      substats: [
        { key: 'critRate_', value: 10.5 },
        { key: 'critDMG_', value: 21.8 },
        { key: 'eleMas', value: 23 },
        { key: 'hp_', value: 5.3 },
      ],
    })
    expect(good.artifacts?.map((a) => a.mainStatKey)).toEqual([
      'hp',
      'atk',
      'hp_',
      'pyro_dmg_',
      'cryo_dmg_',
    ])
  })

  it('reads raw API responses and bare detail lists too', () => {
    const details = data['details'] as unknown[]
    const raw = details.map((d) => ({ retcode: 0, message: 'OK', data: d }))
    expect(hoyolabToGood(raw).characters).toHaveLength(4)
    expect(hoyolabToGood(details[0]).characters).toEqual([
      'HuTao',
      'KamisatoAyaka',
    ])
    expect(isHoyolabData(raw[0])).toBe(true)
    expect(isHoyolabData(data)).toBe(true)
    expect(isHoyolabData({ format: 'GOOD', characters: [] })).toBe(false)
  })

  it('falls back to property names for unknown property types', () => {
    const map = {
      '9001': { property_type: 9001, name: 'CRIT Rate' },
      '9002': { property_type: 9002, name: 'ATK' },
    }
    expect(hoyolabStatKey({ property_type: 9001, value: '3.9%' }, map)).toBe(
      'critRate_'
    )
    expect(hoyolabStatKey({ property_type: 9002, value: '5.8%' }, map)).toBe(
      'atk_'
    )
    expect(hoyolabStatKey({ property_type: 9002, value: '19' }, map)).toBe(
      'atk'
    )
    expect(hoyolabStatValue('4,780')).toBe(4780)
  })
})

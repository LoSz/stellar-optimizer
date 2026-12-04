import { createTestDBStorage } from '@genshin-optimizer/common/database'
import { ArtCharDatabase } from '../ArtCharDatabase'
import {
  buildToOptFilters,
  exportOptConfigFile,
  importOptConfigFile,
  parseOptConfigFile,
  rotationToMultiTarget,
  saveRotationConfig,
} from './rotationConfig'
import type { TeamOptAttack } from './TeamOpt'
import { initTeamOptAttack } from './TeamOpt'

const attacks: TeamOptAttack[] = [
  { ...initTeamOptAttack(['skill', 'dmg'], 2), reaction: 'aggravate' },
  {
    ...initTeamOptAttack(['burst', 'dmg'], 12),
    hitMode: 'critHit',
    bonusStats: { atk_: 20 },
    limits: [{ owner: 'Fischl', path: ['Fischl', 'c6'], hits: 3 }],
    description: 'burst',
  },
  initTeamOptAttack(['normal', '0'], 0),
]

describe('rotation as a multi-target', () => {
  it('keeps each attack with hits as a target weighted by them', () => {
    const { multiTarget, lossy } = rotationToMultiTarget(attacks, 'Rotation')
    expect(multiTarget.name).toBe('Rotation')
    expect(multiTarget.targets).toHaveLength(2)
    expect(multiTarget.targets[0]).toMatchObject({
      weight: 2,
      path: ['skill', 'dmg'],
      reaction: 'aggravate',
    })
    expect(multiTarget.targets[1]).toMatchObject({
      weight: 12,
      hitMode: 'critHit',
      bonusStats: { atk_: 20 },
      description: 'burst',
    })
    // (the burst's buff limit has no place in a multi-target)
    expect(lossy).toBe(1)
  })
})

describe('build as optimizer filters', () => {
  it('keeps a 4-piece set and the main stats', () => {
    const { artSetExclusion, mainStatKeys } = buildToOptFilters({
      setNum: { EmblemOfSeveredFate: 4, GladiatorsFinale: 1 },
      mains: {
        sands: 'enerRech_',
        goblet: 'electro_dmg_',
        circlet: 'critRate_',
      },
    })
    expect(artSetExclusion?.EmblemOfSeveredFate).toBeUndefined()
    expect(artSetExclusion?.GladiatorsFinale).toEqual([2, 4])
    expect(mainStatKeys).toEqual({
      sands: ['enerRech_'],
      goblet: ['electro_dmg_'],
      circlet: ['critRate_'],
    })
  })
  it('keeps two 2-piece sets without their 4-piece bonuses', () => {
    const { artSetExclusion } = buildToOptFilters({
      setNum: { GladiatorsFinale: 2, ShimenawasReminiscence: 2 },
    })
    expect(artSetExclusion?.GladiatorsFinale).toEqual([4])
    expect(artSetExclusion?.ShimenawasReminiscence).toEqual([4])
    expect(artSetExclusion?.EmblemOfSeveredFate).toEqual([2, 4])
  })
  it('leaves sets alone for a build without a set bonus', () => {
    expect(buildToOptFilters({ setNum: {}, mains: {} })).toEqual({})
  })
})

describe('saving a rotation config', () => {
  let database: ArtCharDatabase
  beforeEach(() => {
    database = new ArtCharDatabase(1, createTestDBStorage('go'))
  })

  it('saves the multi-target, targets it, and replaces it when saved again', () => {
    const teamCharId = database.teamChars.new('Fischl')
    const saved = saveRotationConfig(database, teamCharId, attacks, {
      name: 'Aggravate rotation',
      setTarget: true,
      build: { setNum: { GoldenTroupe: 4 }, mains: { sands: 'atk_' } },
      levels: { levelLow: 16, levelHigh: 20, assumeMaxMain: true },
    })
    expect(saved).toEqual({ index: 0, targets: 2, lossy: 1 })
    const teamChar = database.teamChars.get(teamCharId)!
    const config = database.optConfigs.get(teamChar.optConfigId)!
    expect(config.optimizationTarget).toEqual(['custom', '0'])
    expect(config.mainStatKeys.sands).toEqual(['atk_'])
    expect(config.artSetExclusion.GoldenTroupe).toBeUndefined()
    expect(config.artSetExclusion.GladiatorsFinale).toEqual([2, 4])
    expect(config.levelLow).toBe(16)
    expect(config.mainStatAssumptionLevel).toBe(20)

    saveRotationConfig(database, teamCharId, attacks.slice(0, 1), {
      name: 'Aggravate rotation',
      setTarget: false,
    })
    const again = database.teamChars.get(teamCharId)!
    expect(again.customMultiTargets).toHaveLength(1)
    expect(again.customMultiTargets[0].targets).toHaveLength(1)
  })

  it('saves nothing for a rotation without hits', () => {
    const teamCharId = database.teamChars.new('Fischl')
    expect(
      saveRotationConfig(database, teamCharId, [attacks[2]], {
        name: 'Empty',
        setTarget: true,
      })
    ).toBeUndefined()
    expect(database.teamChars.get(teamCharId)!.customMultiTargets).toEqual([])
  })
})

describe('config files', () => {
  it('round-trips multi-targets and settings, remapping the target', () => {
    const database = new ArtCharDatabase(1, createTestDBStorage('go'))
    const from = database.teamChars.new('Fischl')
    saveRotationConfig(database, from, attacks, {
      name: 'Rotation',
      setTarget: true,
      build: { setNum: { GoldenTroupe: 4 } },
      levels: { levelLow: 12, levelHigh: 20, assumeMaxMain: false },
    })
    const file = exportOptConfigFile(database, from)!
    expect('id' in file.optConfig).toBe(false)
    const parsed = parseOptConfigFile(JSON.stringify(file))
    expect(parsed?.customMultiTargets).toHaveLength(1)

    const to = database.teamChars.new('Fischl')
    database.teamChars.set(to, {
      customMultiTargets: [
        { name: 'Mine', description: undefined, targets: [] },
      ],
    })
    expect(importOptConfigFile(database, to, parsed!)).toBe(true)
    const teamChar = database.teamChars.get(to)!
    expect(teamChar.customMultiTargets.map(({ name }) => name)).toEqual([
      'Mine',
      'Rotation',
    ])
    const config = database.optConfigs.get(teamChar.optConfigId)!
    expect(config.optimizationTarget).toEqual(['custom', '1'])
    expect(config.levelLow).toBe(12)
    expect(config.artSetExclusion.GladiatorsFinale).toEqual([2, 4])
  })

  it('rejects text that is not a config file', () => {
    expect(parseOptConfigFile('not json')).toBeUndefined()
    expect(parseOptConfigFile('{"type":"team"}')).toBeUndefined()
  })
})

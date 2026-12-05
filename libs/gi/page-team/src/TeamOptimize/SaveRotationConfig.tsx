import {
  CardThemed,
  InfoTooltipInline,
  ModalWrapper,
} from '@genshin-optimizer/common/ui'
import type { TeamOptMember } from '@genshin-optimizer/engine/team'
import type { CharacterKey } from '@genshin-optimizer/gi/consts'
import type { TeamOpt } from '@genshin-optimizer/gi/db'
import { saveRotationConfig } from '@genshin-optimizer/gi/db'
import { useDatabase, useDBMeta } from '@genshin-optimizer/gi/db-ui'
import { giCtaSx } from '@genshin-optimizer/gi/theme'
import { CharacterName } from '@genshin-optimizer/gi/ui'
import SaveAltIcon from '@mui/icons-material/SaveAlt'
import {
  Alert,
  Box,
  Button,
  CardContent,
  Checkbox,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MemberAvatar } from './MemberAvatar'
import { DrawnCheck } from './motion'
import { numSx, type } from './ui'

type Saved = { characterKey: CharacterKey; targets: number; lossy: number }

/**
 * Saves each member's rotation as a multi-target on its loadout, for its Optimize tab: optionally
 * its optimization target, with its build's sets and main stats and this tab's artifact levels
 */
export function SaveRotationConfigModal({
  members,
  teamOpt,
  teamName,
  onClose,
}: {
  members: TeamOptMember[]
  teamOpt: TeamOpt
  teamName: string
  onClose: () => void
}) {
  const { t } = useTranslation('page_team')
  const database = useDatabase()
  const { gender } = useDBMeta()
  const titleId = useId()
  const withAttacks = members.filter((m) =>
    teamOpt.attacks[m.characterKey]?.some((a) => a.hits > 0)
  )
  const [chosen, setChosen] = useState<CharacterKey[]>(() =>
    withAttacks.map((m) => m.characterKey)
  )
  const [name, setName] = useState(() =>
    t('teamOpt.saveConfig.defaultName', {
      defaultValue: '{{team}} rotation',
      team: teamName,
    })
  )
  const [setTarget, setSetTarget] = useState(true)
  const [keepBuild, setKeepBuild] = useState(true)
  const [keepLevels, setKeepLevels] = useState(true)
  const [saved, setSaved] = useState<Saved[]>()

  const toggle = (key: CharacterKey) =>
    setChosen((list) =>
      list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
    )
  const save = () => {
    const results: Saved[] = []
    for (const member of withAttacks) {
      if (!chosen.includes(member.characterKey)) continue
      const result = saveRotationConfig(
        database,
        member.teamCharId,
        teamOpt.attacks[member.characterKey] ?? [],
        {
          name: name.trim(),
          description: t('teamOpt.saveConfig.description', {
            defaultValue: 'Saved from the Team optimize rotation of {{team}}',
            team: teamName,
          }),
          setTarget,
          ...(keepBuild
            ? {
                build: database.teams.getLoadoutArtifactData(
                  member.loadoutDatum
                ),
              }
            : {}),
          ...(keepLevels
            ? {
                levels: {
                  levelLow: teamOpt.levelLow,
                  levelHigh: teamOpt.levelHigh,
                  assumeMaxMain: teamOpt.assumeMaxMain,
                },
              }
            : {}),
        }
      )
      if (result)
        results.push({
          characterKey: member.characterKey,
          targets: result.targets,
          lossy: result.lossy,
        })
    }
    setSaved(results)
  }
  const lossy = saved?.reduce((sum, s) => sum + s.lossy, 0) ?? 0
  const canSave = !!name.trim() && chosen.length > 0 && !saved

  return (
    <ModalWrapper open onClose={onClose} aria-labelledby={titleId}>
      <CardThemed>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography
            component="h2"
            id={titleId}
            sx={{
              ...type.title,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            {t('teamOpt.saveConfig.title', 'Save rotation as configs')}
            <InfoTooltipInline
              title={t(
                'teamOpt.saveConfig.info',
                "Each member's attacks become a multi-target on its loadout, with each attack weighted by its hits per rotation. Its Optimize tab can then optimize for this rotation. Saving again under the same name replaces it."
              )}
            />
          </Typography>
          <TextField
            fullWidth
            size="small"
            label={t('teamOpt.saveConfig.name', 'Multi-target name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!!saved}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {withAttacks.map(({ characterKey }) => {
              const done = saved?.find((s) => s.characterKey === characterKey)
              return (
                <Box
                  key={characterKey}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minHeight: 36,
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={chosen.includes(characterKey)}
                    onChange={() => toggle(characterKey)}
                    disabled={!!saved}
                  />
                  <MemberAvatar characterKey={characterKey} size={22} />
                  <Typography variant="body2" sx={{ flexGrow: 1 }}>
                    <CharacterName
                      characterKey={characterKey}
                      gender={gender}
                    />
                  </Typography>
                  {done && <DrawnCheck size={16} />}
                  <Typography variant="body2" color="text.secondary" sx={numSx}>
                    {t('teamOpt.transfer.attacks', {
                      defaultValue: '{{count}} attacks',
                      count:
                        done?.targets ??
                        teamOpt.attacks[characterKey]?.filter((a) => a.hits > 0)
                          .length ??
                        0,
                    })}
                  </Typography>
                </Box>
              )
            })}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={setTarget}
                  onChange={() => setSetTarget((v) => !v)}
                  disabled={!!saved}
                />
              }
              label={t(
                'teamOpt.saveConfig.setTarget',
                'Use as optimization target'
              )}
            />
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={keepBuild}
                  onChange={() => setKeepBuild((v) => !v)}
                  disabled={!!saved}
                />
              }
              label={t(
                'teamOpt.saveConfig.keepBuild',
                "Keep the build's sets and main stats"
              )}
            />
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={keepLevels}
                  onChange={() => setKeepLevels((v) => !v)}
                  disabled={!!saved}
                />
              }
              label={t(
                'teamOpt.saveConfig.keepLevels',
                'Use these artifact levels'
              )}
            />
          </Box>
          {saved && (
            <Alert severity={saved.length ? 'success' : 'warning'}>
              {saved.length
                ? t(
                    'teamOpt.saveConfig.saved',
                    'Saved. Each member’s Optimize tab can use it now.'
                  )
                : t('teamOpt.saveConfig.none', 'Nothing to save.')}
              {lossy > 0 &&
                ` ${t('teamOpt.saveConfig.lossy', {
                  defaultValue:
                    'Attacks whose per-attack buff settings a multi-target cannot keep: {{count}}.',
                  count: lossy,
                })}`}
            </Alert>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button variant="text" color="inherit" onClick={onClose}>
              {saved
                ? t('teamOpt.saveConfig.done', 'Done')
                : t('teamOpt.transfer.cancel', 'Cancel')}
            </Button>
            {!saved && (
              <Button
                variant="contained"
                startIcon={<SaveAltIcon />}
                disabled={!canSave}
                sx={canSave ? giCtaSx : undefined}
                onClick={save}
              >
                {t('teamOpt.saveConfig.save', 'Save')}
              </Button>
            )}
          </Box>
        </CardContent>
      </CardThemed>
    </ModalWrapper>
  )
}

import { useBoolState } from '@genshin-optimizer/common/react-util'
import {
  CardThemed,
  downloadJson,
  ModalWrapper,
} from '@genshin-optimizer/common/ui'
import {
  exportOptConfigFile,
  importOptConfigFile,
  parseOptConfigFile,
} from '@genshin-optimizer/gi/db'
import { TeamCharacterContext, useDatabase } from '@genshin-optimizer/gi/db-ui'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import {
  Alert,
  Box,
  Button,
  CardContent,
  TextField,
  Typography,
} from '@mui/material'
import { useContext, useEffect, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SettingsCard, SettingsCardButton } from './SettingsCard'

/** The loadout's multi-targets and optimizer settings as a JSON config: copy it, or load one */
export function OptConfigFileCard({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation('page_character_optimize')
  const database = useDatabase()
  const { teamCharId, teamChar } = useContext(TeamCharacterContext)
  const [note, setNote] = useState<string>()
  const [show, onShow, onHide] = useBoolState()
  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setNote(undefined), 2400)
    return () => clearTimeout(timer)
  }, [note])

  const copy = async () => {
    const file = exportOptConfigFile(database, teamCharId)
    if (!file) return
    const json = JSON.stringify(file)
    try {
      await navigator.clipboard.writeText(json)
      setNote(t('configFile.copied', 'Config copied as JSON'))
    } catch {
      downloadJson(`${teamChar.key}-opt-config.json`, json)
      setNote(t('configFile.downloaded', 'Config downloaded'))
    }
  }

  return (
    <>
      <SettingsCard
        title={t('configFile.title', 'Config')}
        info={t(
          'configFile.info',
          'Copy this loadout\u2019s multi-targets and optimizer settings as JSON, or load one copied before.'
        )}
        summary={note}
        action={
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <SettingsCardButton
              onClick={copy}
              disabled={disabled}
              startIcon={<ContentCopyIcon />}
            >
              {t('configFile.copy', 'Copy')}
            </SettingsCardButton>
            <SettingsCardButton
              onClick={onShow}
              disabled={disabled}
              startIcon={<FileDownloadIcon />}
            >
              {t('configFile.load', 'Load')}
            </SettingsCardButton>
          </Box>
        }
      />
      {show && (
        <LoadModal
          onClose={onHide}
          onLoaded={() => setNote(t('configFile.loaded', 'Config loaded'))}
        />
      )}
    </>
  )
}

function LoadModal({
  onClose,
  onLoaded,
}: {
  onClose: () => void
  onLoaded: () => void
}) {
  const { t } = useTranslation('page_character_optimize')
  const database = useDatabase()
  const { teamCharId, teamChar } = useContext(TeamCharacterContext)
  const titleId = useId()
  const [text, setText] = useState('')
  const file = useMemo(
    () => (text.trim() ? parseOptConfigFile(text) : undefined),
    [text]
  )
  const otherCharacter = !!file && file.characterKey !== teamChar.key
  const usable = !!file && !otherCharacter
  return (
    <ModalWrapper open onClose={onClose} aria-labelledby={titleId}>
      <CardThemed>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography component="h2" id={titleId} variant="h6">
            {t('configFile.loadTitle', 'Load an optimization config')}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            autoFocus
            label={t('configFile.label', 'Config JSON')}
            value={text}
            onChange={(e) => setText(e.target.value)}
            error={!!text.trim() && !file}
            helperText={
              text.trim() && !file
                ? t('configFile.invalid', 'This is not an optimization config.')
                : undefined
            }
          />
          {file && !otherCharacter && (
            <Typography variant="body2" color="text.secondary">
              {t('configFile.summary', {
                defaultValue:
                  'Multi-targets: {{count}}. Settings replace this loadout’s; excluded artifacts and characters stay.',
                count: file.customMultiTargets.length,
              })}
            </Typography>
          )}
          {otherCharacter && (
            <Alert severity="warning">
              {t(
                'configFile.otherCharacter',
                'This config is for another character.'
              )}
            </Alert>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button variant="text" color="inherit" onClick={onClose}>
              {t('configFile.cancel', 'Cancel')}
            </Button>
            <Button
              variant="contained"
              disabled={!usable}
              onClick={() => {
                if (!file) return
                if (importOptConfigFile(database, teamCharId, file)) onLoaded()
                onClose()
              }}
            >
              {t('configFile.loadButton', 'Load')}
            </Button>
          </Box>
        </CardContent>
      </CardThemed>
    </ModalWrapper>
  )
}

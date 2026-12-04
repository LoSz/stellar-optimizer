import { giCtaSx } from '@genshin-optimizer/gi/theme'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import type { FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { enkaErrorMessage } from '../../util'

export function UidForm({
  uid,
  setUid,
  loading,
  error,
  onSubmit,
}: {
  uid: string
  setUid: (uid: string) => void
  loading: boolean
  error?: string
  onSubmit: (e: FormEvent) => void
}) {
  const { t } = useTranslation('ui')
  return (
    <>
      <Box
        component="form"
        onSubmit={onSubmit}
        sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}
      >
        <TextField
          autoFocus
          label={t('enka.uid', 'UID')}
          value={uid}
          onChange={(e) => setUid(e.target.value.replace(/\D/g, ''))}
          inputProps={{ inputMode: 'numeric', maxLength: 10 }}
          disabled={loading}
          size="small"
          sx={{ flexGrow: 1, maxWidth: 260 }}
        />
        <Button
          type="submit"
          sx={{ ...giCtaSx, height: 40 }}
          disabled={loading || !uid}
          startIcon={
            loading ? <CircularProgress size={16} color="inherit" /> : undefined
          }
        >
          {loading ? t('enka.fetching', 'Fetching…') : t('enka.fetch', 'Fetch')}
        </Button>
      </Box>
      {error && (
        <Alert severity="warning" sx={{ alignItems: 'center' }}>
          {enkaErrorMessage(t, error)}
        </Alert>
      )}
      <Box
        component="ol"
        sx={{
          m: 0,
          pl: 2.5,
          display: 'grid',
          gap: 0.5,
          color: 'text.secondary',
          fontSize: '0.875rem',
        }}
      >
        <li>
          {t(
            'enka.howto.open',
            'In the game, open the Paimon menu, then your profile, then Edit Profile.'
          )}
        </li>
        <li>
          {t(
            'enka.howto.showcase',
            'Put the characters you want in the Character Showcase, and turn on Show Character Details.'
          )}
        </li>
        <li>
          {t(
            'enka.howto.uid',
            'Enter your UID here. A change in the game can take a few minutes to show.'
          )}
        </li>
      </Box>
      <Typography variant="caption" color="text.secondary">
        <Trans
          t={t}
          i18nKey="enka.note"
          defaults="Data comes from <enka>Enka.Network</enka>. Only what your showcase characters wear is imported: for your whole inventory, use a <scanner>scanner</scanner>."
          components={{
            enka: (
              <Link
                href="https://enka.network/"
                target="_blank"
                rel="noreferrer"
              />
            ),
            scanner: <Link component={RouterLink} to="/scanner" />,
          }}
        />
      </Typography>
    </>
  )
}

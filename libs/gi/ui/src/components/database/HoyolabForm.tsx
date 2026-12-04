import { isHoyolabData } from '@genshin-optimizer/gi/good'
import { giCtaSx } from '@genshin-optimizer/gi/theme'
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import FileOpenOutlinedIcon from '@mui/icons-material/FileOpenOutlined'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import { Alert, Box, Button, Link, TextField, Typography } from '@mui/material'
import type { TFunction } from 'i18next'
import type { DragEvent, MouseEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import {
  HOYOLAB_BATTLE_CHRONICLE_URL,
  HOYOLAB_EXPORT_BOOKMARKLET,
  HOYOLAB_EXPORT_SCRIPT,
} from '../../util/hoyolabExporter'

/** The text of an exporter file (or a pasted copy) as JSON this import reads, or why not */
export function readHoyolabFile(
  text: string
): { json: unknown } | { error: string } {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { error: 'json' }
  }
  if (isHoyolabData(json)) return { json }
  if ((json as { format?: unknown } | null)?.format === 'GOOD')
    return { error: 'good' }
  return { error: 'not_hoyolab' }
}

function hoyolabErrorMessage(t: TFunction<'ui'>, error: string) {
  switch (error) {
    case 'json':
      return t(
        'hoyolab.error.json',
        'This is not the file the script saves. Open hoyolab-genshin-<UID>.json, or paste all of its text.'
      )
    case 'good':
      return t(
        'hoyolab.error.good',
        'This is already a GOOD file: open it from Settings, under Database, with Upload.'
      )
    case 'unknown':
      return t(
        'hoyolab.error.unknown',
        'The characters in this file are not in Stellar Optimizer yet.'
      )
    default:
      return t(
        'hoyolab.error.notHoyolab',
        'This file has no HoYoLAB character details. Run the script again on your Battle Chronicle page.'
      )
  }
}

export function HoyolabForm({
  error,
  onRead,
}: {
  error?: string
  onRead: (text: string) => void
}) {
  const { t } = useTranslation('ui')
  const [copied, setCopied] = useState(false)
  const [pasted, setPasted] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const bookmarklet = useRef<HTMLAnchorElement>(null)
  // (set outside React: it warns about javascript: URLs in href)
  useEffect(() => {
    bookmarklet.current?.setAttribute('href', HOYOLAB_EXPORT_BOOKMARKLET)
  }, [])

  const copyScript = () =>
    navigator.clipboard
      .writeText(HOYOLAB_EXPORT_SCRIPT)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  const readFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onRead(String(reader.result ?? ''))
    reader.readAsText(file)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    readFile(e.dataTransfer.files[0])
  }

  return (
    <>
      {error && (
        <Alert severity="warning" sx={{ alignItems: 'center' }}>
          {hoyolabErrorMessage(t, error)}
        </Alert>
      )}
      <Box
        component="ol"
        sx={{
          m: 0,
          pl: 2.5,
          display: 'grid',
          gap: 1.5,
          color: 'text.secondary',
          fontSize: '0.875rem',
        }}
      >
        <li>
          <Box sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}>
            {t(
              'hoyolab.howto.open',
              'Open your Battle Chronicle on HoYoLAB and sign in. Its Character Details must be on (HoYoLAB, Battle Chronicle, Settings).'
            )}
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              href={HOYOLAB_BATTLE_CHRONICLE_URL}
              target="_blank"
              rel="noreferrer"
              endIcon={<OpenInNewRoundedIcon />}
            >
              {t('hoyolab.openChronicle', 'Open Battle Chronicle')}
            </Button>
          </Box>
        </li>
        <li>
          <Box sx={{ display: 'grid', gap: 0.75, justifyItems: 'start' }}>
            {t(
              'hoyolab.howto.run',
              'Run the export script there: paste it into the browser console (F12, then Console; Chrome asks you to type "allow pasting" first), or drag the bookmark to your bookmarks bar and click it on that page.'
            )}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={copyScript}
                startIcon={<ContentCopyRoundedIcon />}
              >
                {copied
                  ? t('hoyolab.copied', 'Script copied')
                  : t('hoyolab.copyScript', 'Copy script')}
              </Button>
              <Link
                ref={bookmarklet}
                onClick={(e: MouseEvent) => e.preventDefault()}
                title={t(
                  'hoyolab.bookmarkHint',
                  'Drag me to your bookmarks bar'
                )}
                underline="none"
                color="inherit"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.25,
                  py: 0.5,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  cursor: 'grab',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                }}
              >
                <BookmarkAddOutlinedIcon fontSize="small" />
                {t('hoyolab.bookmark', 'SO: HoYoLAB export')}
              </Link>
            </Box>
          </Box>
        </li>
        <li>
          {t(
            'hoyolab.howto.file',
            'The script saves hoyolab-genshin-<UID>.json and copies it. Open the file here, drop it on this box, or paste it.'
          )}
        </li>
      </Box>
      <Box
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        sx={{
          display: 'grid',
          gap: 1,
          p: 1.5,
          border: 1,
          borderStyle: 'dashed',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <Box>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              readFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <Button
            sx={giCtaSx}
            startIcon={<FileOpenOutlinedIcon />}
            onClick={() => fileInput.current?.click()}
          >
            {t('hoyolab.openFile', 'Open file')}
          </Button>
        </Box>
        <TextField
          multiline
          minRows={2}
          maxRows={6}
          size="small"
          value={pasted}
          placeholder={t('hoyolab.pastePlaceholder', 'Or paste here')}
          onChange={(e) => {
            const text = e.target.value
            setPasted(text)
            if (text.trim()) onRead(text)
          }}
          inputProps={{ spellCheck: false, style: { fontFamily: 'monospace' } }}
        />
      </Box>
      <Typography variant="caption" color="text.secondary">
        <Trans
          t={t}
          i18nKey="hoyolab.note"
          defaults="The script runs in your own browser with your HoYoLAB sign-in and talks to HoYoLAB only. HoYoLAB shows what characters wear, not your whole inventory, and nothing comes locked: for unequipped gear, use a <scanner>scanner</scanner>."
          components={{
            scanner: <Link component={RouterLink} to="/scanner" />,
          }}
        />
      </Typography>
    </>
  )
}

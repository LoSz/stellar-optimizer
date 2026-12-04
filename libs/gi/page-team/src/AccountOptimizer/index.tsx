import { PageHeader } from '@genshin-optimizer/common/ui'
import type {
  PlannedTeam,
  TierlistKind,
} from '@genshin-optimizer/engine/optimizers/account'
import {
  parseTierlist,
  planAccount,
} from '@genshin-optimizer/engine/optimizers/account'
import type { CharacterKey } from '@genshin-optimizer/gi/consts'
import { useDatabase, useDBMeta } from '@genshin-optimizer/gi/db-ui'
import { giCtaSx } from '@genshin-optimizer/gi/theme'
import { CharacterName, useNumWorkers } from '@genshin-optimizer/gi/ui'
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded'
import {
  Alert,
  Box,
  Button,
  CardContent,
  Chip,
  LinearProgress,
  Link,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { MemberAvatar } from '../TeamOptimize/MemberAvatar'
import { memberNamesOf } from '../TeamOptimize/memberNames'
import {
  type AccountTeamOutcome,
  equipAccountResults,
  ownedCharacters,
  runAccountOptimizer,
} from './accountRun'

const TEXT_KEY = 'accountOptimizer.tierlist'
const COUNT_KEY = 'accountOptimizer.teamCount'
const EXAMPLE = [
  '# One team per line, best tier first. "/" gives a slot alternatives.',
  'S: Mavuika, Citlali, Xilonen, Bennett',
  'S: Neuvillette, Furina, Zhongli / Xilonen, Kazuha',
  'A: Raiden, Bennett, Xingqiu, Xiangling',
  'A: Hu Tao, Yelan, Columbina, Ineffa',
].join('\n')

const readNumber = (key: string, fallback: number) => {
  const value = Number(localStorage.getItem(key))
  return Number.isFinite(value) && value > 0 ? value : fallback
}

/**
 * One-click account optimizer (`#/teams/account`): a tierlist pasted in, the teams the account can
 * field from it, and the best lineup of teams that share no character, each optimized with Team
 * optimize in tier order so the better teams get the first pick of artifacts and weapons.
 */
export default function AccountOptimizerPage() {
  const { t, i18n } = useTranslation('page_team')
  const database = useDatabase()
  const { gender } = useDBMeta()
  const [maxWorkers] = useNumWorkers()
  const [text, setText] = useState(
    () => localStorage.getItem(TEXT_KEY) ?? EXAMPLE
  )
  const [kind, setKind] = useState<TierlistKind>('auto')
  const [teamCount, setTeamCount] = useState(() => readNumber(COUNT_KEY, 2))
  useEffect(() => localStorage.setItem(TEXT_KEY, text), [text])
  useEffect(() => localStorage.setItem(COUNT_KEY, `${teamCount}`), [teamCount])

  const [charsVersion, setCharsVersion] = useState(0)
  useEffect(
    () => database.chars.followAny(() => setCharsVersion((v) => v + 1)),
    [database]
  )
  const tierlist = useMemo(() => parseTierlist(text, kind), [text, kind])
  const plan = useMemo(
    () => planAccount(tierlist, ownedCharacters(database), { teamCount }),
    [tierlist, database, teamCount, charsVersion]
  )
  const [lineup, setLineup] = useState<PlannedTeam[]>()
  const [running, setRunning] = useState<number>()
  const [outcomes, setOutcomes] = useState<(AccountTeamOutcome | undefined)[]>(
    []
  )
  const [equipped, setEquipped] = useState(false)
  const task = useRef<AbortController | null>(null)
  useEffect(() => () => task.current?.abort(), [])

  const tierName = (tier: number) => tierlist.tiers[tier] ?? '?'
  const teamName = (team: PlannedTeam) =>
    `${tierName(team.tier)} · ${memberNamesOf(
      team.members.map((characterKey) => ({ characterKey })),
      i18n,
      gender
    )
      .map(({ name }) => name)
      .join(', ')}`

  const start = async () => {
    if (task.current) return
    const abort = new AbortController()
    task.current = abort
    const teams = plan.lineup
    setLineup(teams)
    setOutcomes([])
    setEquipped(false)
    try {
      await runAccountOptimizer(database, teams, {
        i18n,
        gender,
        maxWorkers,
        teamName,
        signal: abort.signal,
        onTeam: (index, outcome) => {
          if (abort.signal.aborted) return
          setRunning(outcome ? undefined : index)
          if (outcome)
            setOutcomes((list) => {
              const next = [...list]
              next[index] = outcome
              return next
            })
        },
      })
    } finally {
      if (task.current === abort) task.current = null
      setRunning(undefined)
    }
  }
  const stop = () => {
    task.current?.abort()
    task.current = null
    setRunning(undefined)
  }
  const busy = running !== undefined
  const shownLineup = lineup ?? plan.lineup
  const optimizedCount = outcomes.filter((o) => o?.type === 'optimized').length

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <PageHeader
        title={t('account.title', 'Account optimizer')}
        actions={
          busy ? (
            <Button color="inherit" variant="outlined" onClick={stop}>
              {t('account.stop', 'Stop')}
            </Button>
          ) : (
            <Button
              sx={giCtaSx}
              startIcon={<AutoFixHighRoundedIcon />}
              disabled={!plan.lineup.length}
              onClick={() => void start()}
            >
              {t('account.optimize', 'Optimize my account')}
            </Button>
          )
        }
      />
      <Typography variant="body2" color="text.secondary">
        {t(
          'account.intro',
          'Paste a tierlist of teams (or of characters). The teams your account can field are ranked, the best lineup of teams that share no character is picked, and each one is optimized with Team optimize in tier order: the better teams get the first pick of your artifacts and weapons. Nothing is equipped until you choose to.'
        )}
      </Typography>
      <Box
        display="grid"
        gap={2}
        gridTemplateColumns={{ xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }}
      >
        <Box display="flex" flexDirection="column" gap={1}>
          <TextField
            multiline
            minRows={10}
            maxRows={24}
            value={text}
            onChange={(e) => setText(e.target.value)}
            label={t('account.tierlist', 'Tierlist')}
            disabled={busy}
            inputProps={{
              spellCheck: false,
              style: { fontFamily: 'monospace' },
            }}
          />
          <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
            <ToggleButtonGroup
              size="small"
              exclusive
              value={kind}
              disabled={busy}
              onChange={(_, value: TierlistKind | null) =>
                value && setKind(value)
              }
            >
              <ToggleButton value="auto">
                {t('account.kind.auto', 'Detect')}
              </ToggleButton>
              <ToggleButton value="teams">
                {t('account.kind.teams', 'Teams')}
              </ToggleButton>
              <ToggleButton value="characters">
                {t('account.kind.characters', 'Characters')}
              </ToggleButton>
            </ToggleButtonGroup>
            <TextField
              select
              size="small"
              value={teamCount}
              disabled={busy}
              onChange={(e) => setTeamCount(Number(e.target.value))}
              label={t('account.teamCount', 'Teams in lineup')}
              sx={{ minWidth: 140 }}
            >
              {[1, 2, 3, 4].map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          {tierlist.unknown.length > 0 && (
            <Alert severity="warning">
              {t('account.unknown', 'Names not recognized:')}{' '}
              {tierlist.unknown
                .map(({ name, line }) => `${name} (${line})`)
                .join(', ')}
            </Alert>
          )}
        </Box>
        <Box display="flex" flexDirection="column" gap={1}>
          <Typography variant="h6">{t('account.lineup', 'Lineup')}</Typography>
          {!shownLineup.length && (
            <Alert severity="info">
              {t(
                'account.empty',
                'Your account cannot field any team of this tierlist yet.'
              )}
            </Alert>
          )}
          {shownLineup.map((team, index) => (
            <TeamRow
              key={team.members.join()}
              team={team}
              tier={tierName(team.tier)}
              running={running === index}
              outcome={outcomes[index]}
            />
          ))}
          {optimizedCount > 0 && !busy && (
            <Button
              variant="outlined"
              color="inherit"
              disabled={equipped}
              onClick={() => {
                equipAccountResults(database, outcomes)
                setEquipped(true)
              }}
            >
              {equipped
                ? t('account.equipped', 'Equipped (undo on each team)')
                : t('account.equip', 'Equip all optimized teams')}
            </Button>
          )}
          {plan.candidates.length > shownLineup.length && (
            <>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                {t('account.candidates', 'Other teams you can field')}
              </Typography>
              {plan.candidates
                .filter(
                  (team) =>
                    !shownLineup.some(
                      (shown) => shown.members.join() === team.members.join()
                    )
                )
                .map((team) => (
                  <TeamRow
                    key={team.members.join()}
                    team={team}
                    tier={tierName(team.tier)}
                  />
                ))}
            </>
          )}
          {plan.unfieldable.length > 0 && (
            <>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                {t('account.unfieldable', 'Missing characters')}
              </Typography>
              {plan.unfieldable.map(({ line, tier, missing }) => (
                <Typography key={line} variant="body2" color="text.secondary">
                  {tierName(tier)} · {t('account.line', 'line')} {line}:{' '}
                  <Names keys={missing} />
                </Typography>
              ))}
            </>
          )}
        </Box>
      </Box>
    </Box>
  )
}

function Names({ keys }: { keys: readonly CharacterKey[] }) {
  const { gender } = useDBMeta()
  return (
    <>
      {keys.map((key, i) => (
        <span key={key}>
          {i > 0 && ', '}
          <CharacterName characterKey={key} gender={gender} />
        </span>
      ))}
    </>
  )
}

function TeamRow({
  team,
  tier,
  running = false,
  outcome,
}: {
  team: PlannedTeam
  tier: string
  running?: boolean
  outcome?: AccountTeamOutcome
}) {
  const { t } = useTranslation('page_team')
  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden',
      }}
    >
      <CardContent
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexWrap: 'wrap',
          py: 1,
          '&:last-child': { pb: 1 },
        }}
      >
        <Chip size="small" label={tier} />
        {team.members.map((key) => (
          <MemberAvatar key={key} characterKey={key} />
        ))}
        <Box flexGrow={1} />
        {!team.rotation && (
          <Chip
            size="small"
            variant="outlined"
            label={t('account.noRotation', 'No rotation')}
          />
        )}
        {team.substitutes.length > 0 && (
          <Chip
            size="small"
            variant="outlined"
            label={t('account.substitutes', {
              defaultValue: '{{count}} substitute',
              defaultValue_other: '{{count}} substitutes',
              count: team.substitutes.length,
            })}
          />
        )}
        <OutcomeLabel outcome={outcome} />
      </CardContent>
      {running && <LinearProgress />}
    </Box>
  )
}

function OutcomeLabel({ outcome }: { outcome?: AccountTeamOutcome }) {
  const { t } = useTranslation('page_team')
  if (!outcome) return null
  const teamLink = (label: string) =>
    outcome.teamId ? (
      <Link component={RouterLink} to={`/teams/${outcome.teamId}/optimize`}>
        {label}
      </Link>
    ) : (
      label
    )
  if (outcome.type === 'failed')
    return (
      <Typography variant="body2" color="error">
        {teamLink(t('account.failed', 'Failed'))}: {outcome.message}
      </Typography>
    )
  if (outcome.type === 'noRotation')
    return (
      <Typography variant="body2" color="warning.main">
        {teamLink(t('account.writeRotation', 'Write its rotation'))}
      </Typography>
    )
  const { before, after } = outcome.result
  const gain = before.total > 0 ? (after.total / before.total - 1) * 100 : 0
  return (
    <Typography variant="body2">
      {teamLink(
        outcome.dps
          ? `${Math.round(outcome.dps).toLocaleString()} DPS`
          : `${Math.round(after.total).toLocaleString()}`
      )}{' '}
      <Typography component="span" variant="body2" color="text.secondary">
        ({gain >= 0 ? '+' : ''}
        {gain.toFixed(1)}%)
      </Typography>
    </Typography>
  )
}

import { ArrowLeft, Clock, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { fetchImage } from '../../api/attempts'
import { ApiError } from '../../api/client'
import { getResults, type AttemptResult, type ExamResults } from '../../api/results'
import Alert from '../../components/Alert'
import Button from '../../components/Button'
import { focusRing, linkClass } from '../../components/styles'
import { formatDateTime } from '../examiner/exams/format'
import { formatGrade, formatPoints } from '../examiner/grading/format'
import { SubjectOneItem, SubjectTwoItem } from './resultItems'

const shell = 'mx-auto grid w-full max-w-[880px] content-start gap-6 px-4 pb-12 pt-6 tablet:px-6 tablet:pb-16 tablet:pt-8'
const card = 'grid content-start gap-3 rounded-lg border border-subtle bg-surface p-4 shadow-subtle tablet:p-6'
const strong = { strong: <strong /> }

/** "01.12.2026" and "18:20" in the user's language and time zone. */
const dayTime = (iso: string, language?: string) => {
  const [date, time] = formatDateTime(iso, language).split(', ')
  return { date, time }
}

// DS-005: the Candidate's results of one Exam, only after publication (D-019): the grade and the
// scores, the cohort note, each Subject I item with the correct answer and the explanation (Q-082),
// each Subject II problem with the barem steps earned, the photos and the comment (Q-083); several
// Attempts with the counted one marked (D-012, Q-084); no class statistics (Q-085).
export default function ResultsPage() {
  const { t, i18n } = useTranslation()
  const examId = Number(useParams().id)
  const [results, setResults] = useState<ExamResults | null>(null)
  const [state, setState] = useState<'loading' | 'failed' | 'not_published' | 'ready'>('loading')
  const [reload, setReload] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    getResults(examId).then(
      (r) => {
        if (!active) return
        setResults(r)
        setSelected(r.attempts.find((a) => a.counted)?.id ?? r.attempts[0]?.id ?? null)
        setState('ready')
      },
      (error) => active && setState(error instanceof ApiError && error.code === 'results_not_published' ? 'not_published' : 'failed'),
    )
    return () => {
      active = false
    }
  }, [examId, reload])

  const back = (
    <Link to="/candidate" className={`${linkClass} inline-flex items-center gap-1 justify-self-start text-caption`}>
      <ArrowLeft className="size-icon-sm" aria-hidden="true" />
      {t('results.back')}
    </Link>
  )

  if (state === 'not_published') {
    return (
      <main className={shell}>
        <div className="grid justify-items-center gap-3 py-12 text-center">
          <Clock className="size-icon-lg text-muted" aria-hidden="true" />
          <h1 className="text-h2">{t('results.notYet')}</h1>
          <p className="max-w-prose text-secondary">{t('results.notYetText')}</p>
          <Link to="/candidate" className={`inline-flex min-h-hit items-center rounded-md border border-strong bg-surface px-4 py-2 font-medium text-primary hover:bg-surface-subtle ${focusRing}`}>
            {t('results.backToDashboard')}
          </Link>
        </div>
      </main>
    )
  }

  if (state !== 'ready' || !results) {
    return (
      <main className={shell}>
        {back}
        {state === 'failed' ? (
          <Alert variant="error" icon={X} role="alert" action={<Button onClick={() => { setState('loading'); setReload((n) => n + 1) }}>{t('errors.retry')}</Button>}>
            <Trans i18nKey="results.loadFailed" components={strong} />
          </Alert>
        ) : (
          <div aria-busy="true" aria-label={t('results.loading')} className="grid gap-4">
            {['w-3/5 h-12', 'w-1/4 h-16', 'w-4/5 h-4'].map((w) => <div key={w} className={`animate-pulse rounded-sm bg-surface-subtle motion-reduce:animate-none ${w}`} />)}
          </div>
        )}
      </main>
    )
  }

  const { exam, attempts } = results
  const attempt = attempts.find((a) => a.id === selected) ?? attempts[0]
  const published = dayTime(exam.results_published_at, i18n.resolvedLanguage)

  return (
    <main className={shell}>
      {back}
      <div className="grid gap-2">
        <h1 className="text-display [overflow-wrap:anywhere]">{exam.title}</h1>
        <span className="text-caption text-secondary">{t('results.publishedOn', published)}</span>
      </div>

      {attempts.length > 1 && (
        <div role="group" aria-label={t('results.attempts')} className="flex flex-wrap gap-2">
          {attempts.map((a) => (
            <button key={a.id} type="button" aria-pressed={a.id === attempt.id} onClick={() => setSelected(a.id)}
              className={`inline-flex min-h-hit items-center rounded-md border px-4 py-2 font-medium ${a.id === attempt.id ? 'border-focus bg-primary-subtle' : 'border-strong bg-surface hover:bg-surface-subtle'} ${focusRing}`}>
              {t('results.attempt', { number: a.attempt_number, grade: formatGrade(a.grade) })}
              {a.counted && t('results.counts')}
            </button>
          ))}
        </div>
      )}

      {attempt && <GradeCard attempt={attempt} several={attempts.length > 1} policy={exam.score_policy} />}

      {exam.cohort_note && (
        <section className={card} aria-labelledby="note-h">
          <h2 id="note-h" className="text-h3">{t('results.cohortNote')}</h2>
          <p className="whitespace-pre-line [overflow-wrap:anywhere]">{exam.cohort_note}</p>
        </section>
      )}

      {attempt && (['subject_1', 'subject_2'] as const).map((section) => {
        const items = attempt.items.filter((i) => i.section === section)
        if (items.length === 0) return null
        return (
          <section key={section} className="grid gap-4" aria-labelledby={`${section}-h`}>
            <h2 id={`${section}-h`} className="text-h2">{t(`results.${section}`)}</h2>
            {items.map((item) => item.section === 'subject_1'
              ? <SubjectOneItem key={item.position} item={item} />
              : <SubjectTwoItem key={item.position} item={item} attemptId={attempt.id} loadPhoto={fetchImage} />)}
          </section>
        )
      })}
    </main>
  )
}

function GradeCard({ attempt, several, policy }: { attempt: AttemptResult; several: boolean; policy: 'highest' | 'latest' }) {
  const { t, i18n } = useTranslation()
  const rows: [string, string][] = [
    [t('results.subject_1'), `${formatPoints(attempt.subject_1_score)} / 30`],
    [t('results.subject_2'), `${formatPoints(attempt.subject_2_score)} / 60`],
    [t('results.baseline'), '10'],
  ]
  return (
    <section className="flex flex-wrap items-center justify-between gap-6 rounded-lg border border-subtle bg-surface p-4 shadow-subtle tablet:p-6" aria-labelledby="grade-h">
      <div className="grid gap-2">
        <h2 id="grade-h" className="text-h3 text-secondary">{t('results.yourGrade')}</h2>
        <span data-testid="grade" className="font-mono text-[48px] font-bold leading-[56px] text-accent">{formatGrade(attempt.grade)}</span>
        <span className="text-caption text-secondary">
          {several ? t(`results.policy.${policy}`) : attempt.submitted_at && t('results.submittedOn', dayTime(attempt.submitted_at, i18n.resolvedLanguage))}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="text-right font-mono">{value}</dd>
          </div>
        ))}
        <dt className="border-t border-subtle pt-1 font-semibold">{t('results.total')}</dt>
        <dd className="border-t border-subtle pt-1 text-right font-mono font-semibold">{formatPoints(attempt.total_score)} / 100</dd>
      </dl>
    </section>
  )
}

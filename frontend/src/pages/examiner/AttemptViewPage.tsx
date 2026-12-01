import { ArrowLeft, Clock, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { fetchPhoto, getAttempt, type AttemptView } from '../../api/grading'
import Alert from '../../components/Alert'
import Button from '../../components/Button'
import { focusRing, linkClass } from '../../components/styles'
import { SubjectOneItem, SubjectTwoItem } from '../candidate/resultItems'
import { formatDateTime } from './exams/format'
import { formatPoints } from './grading/format'

const shell = 'mx-auto grid w-full max-w-[880px] content-start gap-6 px-4 pb-12 pt-6 tablet:px-6 tablet:pb-16 tablet:pt-8'
const strong = { strong: <strong /> }

/** What grading hands over and gets back, so it reopens on the same answer and view. */
interface GradingState {
  hideNames?: boolean
  answerId?: number
}

/** The Examiner loads photos through grading (C-007), whatever the Attempt. */
const loadPhoto = (_attemptId: number, imageId: number) => fetchPhoto(imageId)

// DS-019: a Candidate's whole handed-in Attempt, read-only, for the exam's Examiner (C-007): every
// Subject I item with the answer, the correct one and the points; every Subject II problem with the
// steps, the photos and the grade if given. Subject I is fixed by correcting the key (D-046, Q-102).
export default function AttemptViewPage() {
  const { t, i18n } = useTranslation()
  const params = useParams()
  const examId = Number(params.id)
  const attemptId = Number(params.attemptId)
  const from = (useLocation().state ?? {}) as GradingState
  const [view, setView] = useState<AttemptView | null>(null)
  const [state, setState] = useState<'loading' | 'failed' | 'open' | 'ready'>('loading')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    getAttempt(examId, attemptId).then(
      (v) => {
        if (!active) return
        setView(v)
        setState('ready')
      },
      (error) => active && setState(error instanceof ApiError && error.code === 'attempt_open' ? 'open' : 'failed'),
    )
    return () => {
      active = false
    }
  }, [examId, attemptId, reload])

  const hideNames = from.hideNames ?? false
  const grading = `/examiner/exams/${examId}/grading`
  const firstProblem = view?.attempt.items.find((i) => i.section === 'subject_2')?.attempt_item_id
  const backState = { mode: 'candidate', answerId: from.answerId ?? firstProblem, hideNames }
  const back = (
    <Link to={grading} state={backState} className={`${linkClass} inline-flex items-center gap-1 justify-self-start text-caption`}>
      <ArrowLeft className="size-icon-sm" aria-hidden="true" />
      {t('attemptView.back')}
    </Link>
  )

  if (state === 'open') {
    return (
      <main className={shell}>
        <div className="grid justify-items-center gap-3 py-12 text-center">
          <Clock className="size-icon-lg text-muted" aria-hidden="true" />
          <h1 className="text-h2">{t('attemptView.open')}</h1>
          <p className="max-w-prose text-secondary">{t('attemptView.openText')}</p>
          <Link to={grading} state={backState} className={`inline-flex min-h-hit items-center rounded-md border border-strong bg-surface px-4 py-2 font-medium text-primary hover:bg-surface-subtle ${focusRing}`}>
            {t('attemptView.back')}
          </Link>
        </div>
      </main>
    )
  }

  if (state !== 'ready' || !view) {
    return (
      <main className={shell}>
        {back}
        {state === 'failed' ? (
          <Alert variant="error" icon={X} role="alert" action={<Button onClick={() => { setState('loading'); setReload((n) => n + 1) }}>{t('errors.retry')}</Button>}>
            <Trans i18nKey="attemptView.loadFailed" components={strong} />
          </Alert>
        ) : (
          <div aria-busy="true" aria-label={t('attemptView.loading')} className="grid gap-4">
            {['w-3/5 h-12', 'w-1/4 h-16', 'w-4/5 h-4'].map((w) => <div key={w} className={`animate-pulse rounded-sm bg-surface-subtle motion-reduce:animate-none ${w}`} />)}
          </div>
        )}
      </main>
    )
  }

  const { exam, candidate, attempt } = view
  const problems = attempt.items.filter((i) => i.section === 'subject_2')
  const graded = problems.filter((i) => 'status' in i && i.status === 'graded').length
  const submitted = attempt.submitted_at ? formatDateTime(attempt.submitted_at, i18n.resolvedLanguage).split(', ') : null
  const rows: [string, string][] = [
    [t('results.subject_1'), `${formatPoints(attempt.subject_1_score)} / 30`],
    [t('results.subject_2'), `${formatPoints(attempt.subject_2_score)} / 60`],
    [t('results.baseline'), '10'],
  ]

  return (
    <main className={shell}>
      {back}
      <div className="grid gap-2">
        <h1 className="text-display [overflow-wrap:anywhere]">{hideNames ? t('grading.hidden', { number: candidate.number }) : candidate.name}</h1>
        <span className="text-secondary [overflow-wrap:anywhere]">{t('attemptView.meta', { exam: exam.title, number: attempt.attempt_number })}</span>
        {submitted && (
          <span className="text-caption text-secondary">
            {t(exam.results_published_at ? 'attemptView.publishedNote' : 'attemptView.private', { date: submitted[0], time: submitted[1] })}
          </span>
        )}
      </div>

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-lg border border-subtle bg-surface p-4 shadow-subtle tablet:p-6" aria-labelledby="score-h">
        <div className="grid gap-2">
          <h2 id="score-h" className="text-h3 text-secondary">{t(graded < problems.length ? 'attemptView.scoreSoFar' : 'attemptView.score')}</h2>
          {problems.length > 0 && <span className="text-caption text-secondary">{t('attemptView.progress', { graded, total: problems.length })}</span>}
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

      {(['subject_1', 'subject_2'] as const).map((section) => {
        const items = attempt.items.filter((i) => i.section === section)
        if (items.length === 0) return null
        return (
          <section key={section} className="grid gap-4" aria-labelledby={`${section}-h`}>
            <h2 id={`${section}-h`} className="text-h2">{t(`results.${section}`)}</h2>
            {section === 'subject_1' && <p className="text-caption text-secondary">{t('attemptView.s1Note')}</p>}
            {items.map((item) => item.section === 'subject_1'
              ? <SubjectOneItem key={item.position} item={item} who="examiner" code={item.question_code} />
              : (
                <SubjectTwoItem key={item.position} item={item} attemptId={attempt.id} loadPhoto={loadPhoto} who="examiner" code={item.question_code} status={item.status}
                  action={item.status !== 'graded' && (
                    <Link to={grading} state={{ mode: 'candidate', answerId: item.attempt_item_id, hideNames }} className={`${linkClass} justify-self-start`}>
                      {t('attemptView.gradeIt')}
                    </Link>
                  )} />
              ))}
          </section>
        )
      })}
    </main>
  )
}

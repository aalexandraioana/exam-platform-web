import { CircleCheck, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AnswerValue, AttemptImage } from '../../api/attempts'
import type { SubjectOneResult, SubjectTwoResult } from '../../api/results'
import { focusRing } from '../../components/styles'
import { formatPoints } from '../examiner/grading/format'
import MathText from './exam/MathText'

// The result cards of one Attempt: the Candidate's results (DS-005) and the Examiner's view of a
// whole Attempt (DS-019). Only the labels that name whose answer it is differ.
type Who = 'candidate' | 'examiner'
const ownKey = (who: Who) => (key: 'yours' | 'yoursCorrect' | 'yoursWrong' | 'written' | 'comment' | 'photos' | 'nothing') =>
  `${who === 'examiner' ? 'attemptView' : 'results'}.${key}`

const card = 'grid content-start gap-3 rounded-lg border border-subtle bg-surface p-4 shadow-subtle tablet:p-6'

export function Points({ awarded, points }: { awarded: number; points: number }) {
  const tone = awarded >= points ? 'text-success' : awarded === 0 ? 'text-error' : ''
  return <span className={`whitespace-nowrap font-mono font-bold ${tone}`}>{formatPoints(awarded)} / {formatPoints(points)}</span>
}

function ItemCard({ id, title, code, awarded, points, status, children }: { id: string; title: string; code?: string; awarded: number; points: number; status?: 'to_grade' | 'recheck' | 'graded'; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <article className={card} aria-labelledby={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 id={id} className="text-h3">
          {title}
          {code && <> · <span className="text-caption font-normal text-secondary">{code}</span></>}
        </h3>
        {status && status !== 'graded'
          ? <span className="text-caption text-secondary">{t(status === 'recheck' ? 'attemptView.recheck' : 'attemptView.ungraded')}</span>
          : <Points awarded={awarded} points={points} />}
      </div>
      {children}
    </article>
  )
}

/** The Candidate's own results (DS-005), or the Examiner's view of them (DS-019): the labels say whose answer it is. */
export function SubjectOneItem({ item, who = 'candidate', code }: { item: SubjectOneResult; who?: Who; code?: string }) {
  const { t } = useTranslation()
  const own = ownKey(who)
  const choice = item.type === 'single_choice' || item.type === 'multiple_choice'
  const show = (value: AnswerValue) =>
    value === null || value === '' ? <span className="text-secondary">{t('results.noAnswer')}</span>
      : typeof value === 'boolean' ? t(value ? 'room.true' : 'room.false')
        : <MathText text={String(value)} />
  const listed = (value: AnswerValue) => (Array.isArray(value) ? value : typeof value === 'number' ? [value] : [])
  const mine = listed(item.answer)
  const right = listed(item.correct)

  return (
    <ItemCard id={`item-${item.position}`} title={t('results.item', { position: item.position })} code={code} awarded={item.awarded_points} points={item.points}>
      <p className="[overflow-wrap:anywhere]"><MathText text={item.statement} /></p>
      {choice ? (
        <ul className="grid gap-2">
          {item.options.map((option, index) => {
            const shown = index + 1
            const isMine = mine.includes(shown)
            const isRight = right.includes(shown)
            const tone = isRight ? 'border-success bg-success-bg' : isMine ? 'border-error bg-error-bg' : 'border-subtle'
            return (
              <li key={shown} className={`flex items-center gap-3 rounded-md border px-3 py-2 ${tone}`}>
                {isRight && <CircleCheck className="size-icon-sm text-success" aria-hidden="true" />}
                {isMine && !isRight && <X className="size-icon-sm text-error" aria-hidden="true" />}
                <span className="font-mono">{option}</span>
                {(isMine || isRight) && (
                  <span className="ml-auto text-caption text-secondary">
                    {isMine && isRight ? t(own('yoursCorrect')) : isMine ? t(own('yoursWrong')) : t('results.correctOption')}
                  </span>
                )}
              </li>
            )
          })}
          {mine.length === 0 && <li className="text-caption text-secondary">{t(own('yours'))}: {t('results.noAnswer')}</li>}
        </ul>
      ) : (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1">
          <dt className="text-secondary">{t(own('yours'))}</dt>
          <dd className="flex items-center gap-2">
            {item.answer !== null && item.awarded_points === 0 && <X className="size-icon-sm text-error" aria-hidden="true" />}
            {show(item.answer)}
          </dd>
          <dt className="text-secondary">{t('results.correct')}</dt>
          <dd>{show(item.correct)}</dd>
        </dl>
      )}
      {item.explanation && (
        <p className="rounded-r-md border-l-[3px] border-focus bg-surface-subtle px-4 py-2 [overflow-wrap:anywhere]">
          <strong>{t('results.explanation')}</strong> <MathText text={item.explanation} />
        </p>
      )}
    </ItemCard>
  )
}

export function SubjectTwoItem({ item, attemptId, loadPhoto, who = 'candidate', code, status, action }: {
  item: SubjectTwoResult
  attemptId: number
  /** A module-level function (a stable reference), so the photos load once. */
  loadPhoto: (attemptId: number, imageId: number) => Promise<Blob>
  who?: Who
  code?: string
  /** DS-019: a problem not graded yet shows its status instead of 0 points. */
  status?: 'to_grade' | 'recheck' | 'graded'
  action?: ReactNode
}) {
  const { t } = useTranslation()
  const own = ownKey(who)
  const text = typeof item.answer === 'string' && item.answer.trim() !== '' ? item.answer : null
  const empty = !text && item.images.length === 0

  return (
    <ItemCard id={`problem-${item.position}`} title={t('results.problem', { position: item.position })} code={code} awarded={item.awarded_points} points={item.points} status={status}>
      <p className="[overflow-wrap:anywhere]"><MathText text={item.statement} /></p>
      {empty ? (
        <p className="text-secondary">{t(own('nothing'))}</p>
      ) : (
        <>
          {text && (
            <>
              <h4 className="font-medium">{t(own('written'))}</h4>
              <p className="whitespace-pre-line rounded-md bg-surface-subtle px-4 py-3 [overflow-wrap:anywhere]">{text}</p>
            </>
          )}
          {item.images.length > 0 && <Photos attemptId={attemptId} images={item.images} load={loadPhoto} label={t(own('photos'), { count: item.images.length })} />}
          {item.uses_barem ? (
            <>
              <h4 className="font-medium">{t('results.barem')}</h4>
              <ul className="grid">
                {item.barem.map((step, index) => (
                  <li key={index} className="flex justify-between gap-3 border-b border-subtle py-2">
                    <span>{index + 1} · {step.description}</span>
                    <span className="whitespace-nowrap font-mono">{formatPoints(step.earned)} / {formatPoints(step.points)}</span>
                  </li>
                ))}
                {item.adjustment !== null && item.adjustment !== 0 && (
                  <li className="flex justify-between gap-3 border-b border-subtle py-2">
                    <span className="text-secondary">{t('results.adjustment')}</span>
                    <span className="font-mono">{item.adjustment > 0 ? '+' : ''}{formatPoints(item.adjustment)}</span>
                  </li>
                )}
              </ul>
            </>
          ) : (
            status !== 'to_grade' && <p className="text-caption text-secondary">{t('results.holistic')}</p>
          )}
        </>
      )}
      {item.comment && (
        <p className="rounded-md border border-focus px-4 py-3 [overflow-wrap:anywhere]">
          <strong>{t(own('comment'))}</strong> {item.comment}
        </p>
      )}
      {action}
    </ItemCard>
  )
}

function Photos({ attemptId, images, load, label }: { attemptId: number; images: AttemptImage[]; load: (attemptId: number, imageId: number) => Promise<Blob>; label: string }) {
  const { t } = useTranslation()
  const [urls, setUrls] = useState<Record<number, string>>({})
  useEffect(() => {
    let active = true
    const made: string[] = []
    images.forEach((image) => {
      load(attemptId, image.id).then(
        (blob) => {
          if (!active) return
          const url = URL.createObjectURL(blob)
          made.push(url)
          setUrls((all) => ({ ...all, [image.id]: url }))
        },
        () => undefined,
      )
    })
    return () => {
      active = false
      made.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [attemptId, load, images])

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3" aria-label={label}>
      {images.map((image, index) => (
        <a key={image.id} href={urls[image.id]} target="_blank" rel="noreferrer" className={`overflow-hidden rounded-md border border-subtle bg-surface-subtle ${focusRing}`}>
          {urls[image.id]
            ? <img src={urls[image.id]} alt={t('results.photo', { index: index + 1, total: images.length })} className="aspect-[3/4] w-full object-contain" />
            : <div className="aspect-[3/4] w-full animate-pulse motion-reduce:animate-none" aria-hidden="true" />}
        </a>
      ))}
    </div>
  )
}

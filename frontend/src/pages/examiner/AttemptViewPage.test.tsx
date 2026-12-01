import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setToken } from '../../api/client'
import { AuthProvider } from '../../auth/AuthProvider'
import { examiner, json, mockApi } from '../../test/mockApi'
import AttemptViewPage from './AttemptViewPage'

function Grading() {
  const location = useLocation()
  return <p data-testid="grading">{JSON.stringify(location.state)}</p>
}

function renderAt(state: object | null = null) {
  setToken('1|t')
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/examiner/exams/4/attempts/101', state }]}>
      <AuthProvider>
        <Routes>
          <Route path="/examiner/exams/:id/attempts/:attemptId" element={<AttemptViewPage />} />
          <Route path="/examiner/exams/:id/grading" element={<Grading />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

const items = [
  { position: 1, section: 'subject_1', type: 'single_choice', points: 5, statement: 'Care număr este divizibil cu 9?', options: ['124', '414', '512', '730'],
    answer: 2, awarded_points: 5, correct: 2, explanation: null, question_code: 'M6-DV-003', attempt_item_id: 501 },
  { position: 4, section: 'subject_1', type: 'short_answer', points: 5, statement: 'C.m.m.m.c. al numerelor 36 și 48 este …', options: [],
    answer: '2^4·3^3', awarded_points: 0, correct: '144', explanation: null, question_code: 'M6-DV-045', attempt_item_id: 504 },
  { position: 7, section: 'subject_2', type: 'structured_problem', points: 20, statement: 'Arată că 7 divide n.', options: [], answer: 'n = 2^10 · 7',
    awarded_points: 14, images: [], adjustment: null, comment: 'Lipsește justificarea concluziei.', uses_barem: false, barem: [],
    question_code: 'M6-DV-051', attempt_item_id: 507, status: 'graded' },
  { position: 9, section: 'subject_2', type: 'structured_problem', points: 20, statement: 'Determină n.', options: [], answer: 'n + 3 | 5 …',
    awarded_points: 0, images: [], adjustment: null, comment: null, uses_barem: false, barem: [],
    question_code: 'M6-DV-058', attempt_item_id: 509, status: 'to_grade' },
]
const view = {
  exam: { id: 4, title: 'Evaluare Unitatea 3', results_published_at: null },
  candidate: { name: 'Carla Moldovan', number: 11 },
  attempt: { id: 101, attempt_number: 1, submitted_at: '2026-12-01T08:48:00Z', auto_submitted: false, subject_1_score: 5, subject_2_score: 14,
    total_score: 29, grade: 2.9, counted: false, items },
}
const base = { 'GET /user': json(200, { user: examiner }) }

beforeEach(() => {
  localStorage.clear()
  URL.createObjectURL = vi.fn(() => 'blob:photo')
  URL.revokeObjectURL = vi.fn()
})

describe('AttemptViewPage (DS-019)', () => {
  it('shows the whole Attempt read-only: the Candidate\'s answers, the correct ones and the points so far', async () => {
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(200, view) })
    renderAt()

    expect(await screen.findByRole('heading', { level: 1, name: 'Carla Moldovan' })).toBeInTheDocument()
    expect(screen.getByText('Evaluare Unitatea 3 · Încercarea 1')).toBeInTheDocument()
    expect(screen.getByText('Subiectul II: 1 din 2 probleme corectate')).toBeInTheDocument()

    const first = screen.getByRole('article', { name: /Itemul 1/ })
    expect(within(first).getByText('M6-DV-003')).toBeInTheDocument()
    expect(within(first).getByText('Răspunsul candidatului · corect')).toBeInTheDocument()
    const fourth = screen.getByRole('article', { name: /Itemul 4/ })
    expect(within(fourth).getByText('Răspunsul candidatului')).toBeInTheDocument()
    expect(within(fourth).getByText('144')).toBeInTheDocument()

    const graded = screen.getByRole('article', { name: /Problema 7/ })
    expect(within(graded).getByText('Rezolvarea candidatului')).toBeInTheDocument()
    expect(within(graded).getByText(/Lipsește justificarea concluziei/)).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('marks a problem not graded yet instead of 0 points, and opens it in grading', async () => {
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(200, view) })
    renderAt()

    const open = await screen.findByRole('article', { name: /Problema 9/ })
    expect(within(open).getByText('Necorectată')).toBeInTheDocument()
    expect(within(open).queryByText('0 / 20')).not.toBeInTheDocument()

    fireEvent.click(within(open).getByRole('link', { name: 'Corectează problema' }))
    expect(JSON.parse((await screen.findByTestId('grading')).textContent!)).toEqual({ mode: 'candidate', answerId: 509, hideNames: false })
  })

  it('keeps the name hidden when grading hides names, and goes back with the same view', async () => {
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(200, view) })
    renderAt({ hideNames: true, answerId: 507 })

    expect(await screen.findByRole('heading', { level: 1, name: 'Candidat #11' })).toBeInTheDocument()
    expect(screen.queryByText('Carla Moldovan')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Înapoi la corectare' }))
    expect(JSON.parse((await screen.findByTestId('grading')).textContent!)).toEqual({ mode: 'candidate', answerId: 507, hideNames: true })
  })

  it('says when the Candidate is still working', async () => {
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(409, { code: 'attempt_open', message: 'x' }) })
    renderAt()

    expect(await screen.findByRole('heading', { name: 'Candidatul lucrează încă' })).toBeInTheDocument()
  })

  it('offers to try again when loading fails', async () => {
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(500, { message: 'x' }) })
    renderAt()

    expect(await screen.findByRole('alert')).toHaveTextContent('Nu am putut încărca lucrarea.')
    mockApi({ ...base, 'GET /exams/4/attempts/101': json(200, view) })
    fireEvent.click(screen.getByRole('button', { name: 'Încearcă din nou' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Carla Moldovan' })).toBeInTheDocument()
  })
})

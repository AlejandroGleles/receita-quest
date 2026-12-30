import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { loadProgress, openDb, replaceAll, save, type Patch } from '../db/store'
import { bank as makeBank } from '../domain/content'
import { schedule } from '../domain/review'
import { emptyProgress, type Attempt, type Confidence, type ExamResult, type Mode, type Progress, type Question, type ReviewState } from '../domain/types'

export interface AnswerInput { question: Question; chosen: number; confidence: Confidence; ms: number; mode: Mode }
interface Api {
  progress: Progress
  bank: Question[]
  answer(a: AnswerInput): void
  reviewCard(card: { id: string; subjectId: string; lessonId: string }, remembered: boolean): void
  finishExam(exam: ExamResult, answers: AnswerInput[]): void
  update(patch: Patch): void
  replace(p: Progress): Promise<void>
}
const Ctx = createContext<Api | null>(null)
export const useApp = () => useContext(Ctx)!
export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`

const upsert = <T,>(list: T[], items: T[] | undefined, key: (x: T) => string) => {
  if (!items) return list
  const map = new Map(list.map((x) => [key(x), x]))
  for (const i of items) map.set(key(i), i)
  return [...map.values()]
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState('')
  const db = useRef<IDBDatabase | null>(null)
  const current = useRef<Progress>(emptyProgress())

  useEffect(() => {
    let alive = true
    openDb()
      .then(async (d) => {
        db.current = d
        const p = await loadProgress(d)
        if (alive) { current.current = p; setProgress(p) }
      })
      .catch((e) => setError(String(e?.message ?? e)))
    return () => { alive = false }
  }, [])

  const fail = () => setError('Não foi possível gravar seu progresso neste navegador. Exporte um backup e recarregue.')

  const update = useCallback((patch: Patch) => {
    const p = current.current
    const next: Progress = {
      attempts: upsert(p.attempts, patch.attempts, (x) => x.id),
      reviews: upsert(p.reviews, patch.reviews, (x) => x.key),
      exams: upsert(p.exams, patch.exams, (x) => x.id),
      essays: upsert(p.essays, patch.essays, (x) => x.id),
      lessonsRead: patch.lessonsRead ?? p.lessonsRead,
      settings: patch.settings ?? p.settings,
      imported: patch.imported ?? p.imported,
    }
    current.current = next
    setProgress(next)
    if (db.current) save(db.current, patch).catch(fail)
  }, [])

  const toRecords = (inputs: AnswerInput[]) => {
    const reviews = new Map(current.current.reviews.map((r) => [r.key, r]))
    const attempts: Attempt[] = []
    const touched = new Map<string, ReviewState>()
    const at = new Date()
    for (const i of inputs) {
      const q = i.question
      const correct = i.chosen === q.answer
      attempts.push({ id: uid(), questionId: q.id, subjectId: q.subjectId, lessonId: q.lessonId, chosen: i.chosen, correct, confidence: i.confidence, ms: i.ms, at: at.toISOString(), mode: i.mode, difficulty: q.difficulty })
      const next = schedule(reviews.get(q.id), { key: q.id, kind: 'question', subjectId: q.subjectId, lessonId: q.lessonId, correct, confidence: i.confidence, ms: i.ms, at })
      reviews.set(q.id, next)
      touched.set(q.id, next)
    }
    return { attempts, reviews: [...touched.values()] }
  }

  const api = useMemo<Api | null>(() => progress && {
    progress,
    bank: makeBank(progress.imported),
    answer: (a) => update(toRecords([a])),
    reviewCard: (card, remembered) => {
      const prev = current.current.reviews.find((r) => r.key === card.id)
      update({ reviews: [schedule(prev, { key: card.id, kind: 'card', subjectId: card.subjectId, lessonId: card.lessonId, correct: remembered, confidence: 'certeza', ms: 0, at: new Date() })] })
    },
    finishExam: (exam, answers) => update({ ...toRecords(answers), exams: [exam] }),
    update,
    replace: async (p) => {
      if (db.current) await replaceAll(db.current, p)
      current.current = p
      setProgress(p)
    },
  }, [progress, update])

  if (error && !api) return <p className="boot" role="alert">Falha ao abrir o armazenamento local: {error}</p>
  if (!api) return <p className="boot">Abrindo os arquivos da campanha…</p>
  return (
    <Ctx.Provider value={api}>
      {error && <p className="banner warn" role="alert">{error}</p>}
      {children}
    </Ctx.Provider>
  )
}

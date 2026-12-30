import { SUBJECTS, type Subject } from './syllabus'
import type { ExamResult, Question } from './types'

export function shuffle<T>(list: T[], rand: () => number = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const usable = (q: Question) => !q.annulled

/** Quanto falta no banco para montar a prova completa de 140 questões. */
export function deficits(bank: Question[]) {
  return SUBJECTS.map((s) => ({ subject: s, have: bank.filter((q) => q.subjectId === s.id && usable(q)).length }))
    .filter((d) => d.have < d.subject.questions)
}

export function buildExam(bank: Question[], quota: (s: Subject) => number, rand: () => number = Math.random): Question[] {
  return SUBJECTS.flatMap((s) => shuffle(bank.filter((q) => q.subjectId === s.id && usable(q)), rand).slice(0, quota(s)))
}

export interface SubjectScore { subject: Subject; total: number; correct: number; points: number; max: number }
export function scoreExam(items: ExamResult['items']) {
  const bySubject: SubjectScore[] = SUBJECTS.map((subject) => {
    const mine = items.filter((i) => i.subjectId === subject.id)
    const correct = mine.filter((i) => i.correct).length
    return { subject, total: mine.length, correct, points: correct * subject.weight, max: mine.length * subject.weight }
  }).filter((x) => x.total > 0)
  const mod = (m: Subject['module']) => {
    const list = bySubject.filter((x) => x.subject.module === m)
    return { points: list.reduce((n, x) => n + x.points, 0), max: list.reduce((n, x) => n + x.max, 0) }
  }
  const basico = mod('basico')
  const especifico = mod('especifico')
  const zeroed = bySubject.filter((x) => x.correct === 0).map((x) => x.subject)
  // Regras oficiais: ≥ 50% em cada módulo e nenhuma disciplina zerada.
  const approved = basico.points >= basico.max / 2 && especifico.points >= especifico.max / 2 && zeroed.length === 0
  return { bySubject, basico, especifico, total: basico.points + especifico.points, max: basico.max + especifico.max, zeroed, approved }
}

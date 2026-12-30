import { dayKey } from './review'
import { scoreExam } from './exam'
import { SUBJECTS } from './syllabus'
import type { Lesson, Progress, Question } from './types'
import { lessonMastery } from './review'

/**
 * XP é sempre DERIVADO do histórico: não há contador que possa ser inflado por cliques.
 * - 1º acerto sem chute de uma questão: 10 × dificuldade
 * - acerto sem chute em um novo dia (retenção), a partir de 3 dias após o anterior: 5
 * - aula dominada: 60
 */
export function computeXp(p: Progress, lessons: Lesson[], bank: Question[], now: Date) {
  let xp = 0
  const last = new Map<string, string>()
  for (const a of [...p.attempts].sort((x, y) => x.at.localeCompare(y.at))) {
    if (!a.correct || a.confidence === 'chute') continue
    const prev = last.get(a.questionId)
    if (!prev) { xp += 10 * a.difficulty; last.set(a.questionId, a.at) }
    else if (new Date(a.at).getTime() - new Date(prev).getTime() >= 3 * 86_400_000) { xp += 5; last.set(a.questionId, a.at) }
  }
  xp += masteredLessons(p, lessons, bank, now).length * 60
  return xp
}

export function masteredLessons(p: Progress, lessons: Lesson[], bank: Question[], now: Date) {
  const reviews = new Map(p.reviews.map((r) => [r.key, r]))
  return lessons.filter((l) => {
    const ids = bank.filter((q) => q.lessonId === l.id).map((q) => q.id)
    if (!ids.length) return false
    const states = ids.map((id) => reviews.get(id))
    const solid = states.filter((r) => r && r.successDays.length >= 2 && r.lastCorrect).length
    return solid >= Math.ceil(ids.length * 0.75) && lessonMastery(ids, reviews, true, dayKey(now)) !== 'reforco'
  })
}

/** Nível n exige 50·n·(n−1) XP acumulado. */
export function levelFor(xp: number) {
  let level = 1
  while (xp >= 50 * (level + 1) * level) level++
  const floor = 50 * level * (level - 1)
  const next = 50 * (level + 1) * level
  return { level, into: xp - floor, span: next - floor }
}
export const RANKS = ['Aspirante', 'Aprendiz do Fisco', 'Analista de Campo', 'Investigador', 'Fiscal de Elite', 'Guardião do Erário']
export const rankFor = (level: number) => RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 3))]

export function studyStreak(p: Progress, now: Date) {
  const days = new Set(p.attempts.map((a) => dayKey(new Date(a.at))))
  let n = 0
  const d = new Date(now)
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1)
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}

export interface Achievement { id: string; title: string; detail: string; done: boolean }
export function achievements(p: Progress, lessons: Lesson[], bank: Question[], now: Date): Achievement[] {
  const solid = p.attempts.filter((a) => a.correct && a.confidence !== 'chute')
  const subjects = new Set(solid.map((a) => a.subjectId))
  const recovered = p.reviews.filter((r) => r.misses >= 2 && r.successDays.length >= 2).length
  const streak = studyStreak(p, now)
  const mastered = masteredLessons(p, lessons, bank, now).length
  const a = (id: string, title: string, detail: string, done: boolean) => ({ id, title, detail, done })
  return [
    a('primeiro', 'Primeiro Selo', 'Acerte uma questão com segurança.', solid.length > 0),
    a('cinquenta', 'Mão Firme', '50 acertos sem chute.', solid.length >= 50),
    a('semana', 'Vigília de Sete Dias', 'Estude 7 dias seguidos.', streak >= 7),
    a('basicos', 'Viajante das Oito Terras', 'Acerte em todas as disciplinas básicas.', SUBJECTS.filter((s) => s.module === 'basico').every((s) => subjects.has(s.id))),
    a('todas', 'Cartógrafo do Edital', 'Acerte nas 15 disciplinas.', subjects.size === SUBJECTS.length),
    a('virada', 'A Virada', 'Recupere uma questão errada duas ou mais vezes.', recovered > 0),
    a('dominio', 'Primeiro Domínio', 'Domine uma aula (acertos em dias distintos).', mastered > 0),
    a('mestre', 'Mestre de Região', 'Domine 10 aulas.', mastered >= 10),
    a('prova', 'Sobrevivente da Prova', 'Seja aprovado em um simulado completo.', p.exams.some((e) => e.kind === 'completo' && scoreExam(e.items).approved)),
    a('pena', 'Pena Afiada', 'Escreva uma discursiva de 20 a 30 linhas.', p.essays.some((e) => e.lines >= 20 && e.lines <= 30)),
  ]
}

/** Aula liberada quando a anterior da disciplina teve ao menos 3 questões tentadas. */
export function isUnlocked(lessonsInOrder: Lesson[], lessonId: string, p: Progress) {
  if (p.settings.freeMode) return true
  const i = lessonsInOrder.findIndex((l) => l.id === lessonId)
  if (i <= 0) return true
  const prev = lessonsInOrder[i - 1].id
  return new Set(p.attempts.filter((a) => a.lessonId === prev).map((a) => a.questionId)).size >= 3
}

/** Chefe: liberado com ≥ 70% das questões da região acertadas (último resultado). */
export function bossReady(subjectId: string, p: Progress, bank: Question[]) {
  const ids = bank.filter((q) => q.subjectId === subjectId).map((q) => q.id)
  const ok = p.reviews.filter((r) => r.lastCorrect && ids.includes(r.key)).length
  return { have: ok, need: Math.ceil(ids.length * 0.7), ready: ids.length > 0 && (p.settings.freeMode || ok >= Math.ceil(ids.length * 0.7)) }
}

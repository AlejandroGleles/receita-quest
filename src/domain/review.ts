import type { Attempt, Confidence, ReviewState } from './types'

/** Questões cuja última resposta foi errada. */
export function openErrors(attempts: { questionId: string; correct: boolean; at: string }[]) {
  const last = new Map<string, boolean>()
  for (const a of [...attempts].sort((x, y) => x.at.localeCompare(y.at))) last.set(a.questionId, a.correct)
  return new Set([...last].filter(([, ok]) => !ok).map(([id]) => id))
}

export const INTERVALS = [1, 3, 7, 14, 30, 60]
export const SLOW_MS = 4 * 60_000

/** Dia local no formato AAAA-MM-DD. */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

export interface Outcome { key: string; kind: ReviewState['kind']; subjectId: string; lessonId: string; correct: boolean; confidence: Confidence; ms: number; at: Date }

export function schedule(prev: ReviewState | undefined, o: Outcome): ReviewState {
  const today = dayKey(o.at)
  const base: ReviewState = prev ?? {
    key: o.key, kind: o.kind, subjectId: o.subjectId, lessonId: o.lessonId,
    box: 0, due: today, hits: 0, misses: 0, successDays: [], lastCorrect: false,
  }
  if (!o.correct)
    return { ...base, box: 0, due: addDays(today, 1), misses: base.misses + 1, successDays: [], lastCorrect: false }
  // Chute não comprova domínio: não avança e volta amanhã.
  if (o.confidence === 'chute') return { ...base, due: addDays(today, 1), hits: base.hits + 1, lastCorrect: true }
  const successDays = base.successDays.includes(today) ? base.successDays : [...base.successDays, today]
  const due = !prev || base.due <= today
  const shaky = o.confidence === 'duvida' || o.ms > SLOW_MS
  // Só sobe de caixa quando a revisão estava vencida (repetir no mesmo dia não conta).
  const box = prev && due && !shaky ? Math.min(base.box + 1, INTERVALS.length - 1) : base.box
  return {
    ...base, box, successDays, hits: base.hits + 1, lastCorrect: true,
    due: due ? addDays(today, INTERVALS[box]) : base.due,
  }
}

/** Vencidas, com prioridade para erros recorrentes e itens frágeis. */
export function dueQueue(reviews: ReviewState[], now: Date): ReviewState[] {
  const today = dayKey(now)
  return reviews
    .filter((r) => r.due <= today)
    .sort((a, b) => Number(a.lastCorrect) - Number(b.lastCorrect) || b.misses - a.misses || a.due.localeCompare(b.due))
}

export type Mastery = 'nao-iniciado' | 'aprendendo' | 'praticando' | 'revisao' | 'dominado' | 'reforco'
export const MASTERY_LABEL: Record<Mastery, string> = {
  'nao-iniciado': 'Não iniciado', aprendendo: 'Aprendendo', praticando: 'Praticando',
  revisao: 'Em revisão', dominado: 'Dominado', reforco: 'Reforço',
}
/** Domínio exige acerto sem chute em dias distintos em quase todas as questões da aula. */
export function lessonMastery(questionIds: string[], reviews: Map<string, ReviewState>, read: boolean, today: string): Mastery {
  const states = questionIds.map((id) => reviews.get(id)).filter((r): r is ReviewState => !!r)
  if (!states.length) return read ? 'aprendendo' : 'nao-iniciado'
  if (states.filter((r) => !r.lastCorrect).length >= 2) return 'reforco'
  if (states.length < questionIds.length) return 'praticando'
  const solid = states.filter((r) => r.successDays.length >= 2 && r.lastCorrect).length
  if (solid >= Math.ceil(questionIds.length * 0.75)) return states.some((r) => r.due <= today) ? 'revisao' : 'dominado'
  return states.some((r) => r.due <= today) ? 'revisao' : 'praticando'
}

export function accuracy(attempts: Attempt[]) {
  return attempts.length ? attempts.filter((a) => a.correct).length / attempts.length : 0
}

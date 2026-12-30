export type Origin = 'original_ai' | 'adapted' | 'official_fgv'
export interface Source { id: string; title: string; url: string; type: string }
export interface Lesson {
  id: string; subjectId: string; topicCode: string
  /** Itens do edital efetivamente ensinados (padrão: só o topicCode). */
  covers?: string[]; title: string; objectives: string[]
  sections: { heading: string; body: string }[]; example: { title: string; body: string }
  pitfalls: string[]; summary: string[]; sourceIds: string[]; reviewedAt: string
  verification: 'conferida' | 'parcial' | 'memoria'
  /** O que foi efetivamente conferido em fontes externas (aulas 'parcial'). */
  checked?: string
}
export interface Card { id: string; lessonId: string; subjectId: string; front: string; back: string }
export interface Question {
  id: string; subjectId: string; lessonId: string; origin: Origin; difficulty: 1 | 2 | 3
  stem: string; options: string[]; answer: number; explanation: string; optionNotes: string[]; trap: string
  /** Somente questões importadas (oficiais/adaptadas). */
  exam?: { banca: string; orgao: string; cargo: string; ano: number; numero?: string; url: string; gabaritoUrl?: string }
  annulled?: boolean
}
export type Confidence = 'chute' | 'duvida' | 'certeza'
export type Mode = 'batalha' | 'revisao' | 'simulado' | 'diagnostico'
export interface Attempt {
  id: string; questionId: string; subjectId: string; lessonId: string; chosen: number; correct: boolean
  confidence: Confidence; ms: number; at: string; mode: Mode; difficulty: number
}
export interface ReviewState {
  key: string; kind: 'question' | 'card'; subjectId: string; lessonId: string
  box: number; due: string; hits: number; misses: number; successDays: string[]; lastCorrect: boolean
}
export interface ExamResult {
  id: string; kind: 'completo' | 'diagnostico' | 'disciplina' | 'modulo'; title: string; at: string; seconds: number
  items: { questionId: string; subjectId: string; chosen: number | null; correct: boolean }[]
}
export interface EssayAttempt {
  id: string; promptId: string; text: string; lines: number; seconds: number; at: string
  checked: string[]; estimate: number
}
export interface Settings { freeMode: boolean; fontScale: number; reducedMotion: boolean; examDate: string }
export interface Progress {
  attempts: Attempt[]; reviews: ReviewState[]; exams: ExamResult[]; essays: EssayAttempt[]
  lessonsRead: string[]; settings: Settings; imported: Question[]
}
export const DEFAULT_SETTINGS: Settings = { freeMode: false, fontScale: 1, reducedMotion: false, examDate: '2027-03-21' }
export const emptyProgress = (): Progress => ({
  attempts: [], reviews: [], exams: [], essays: [], lessonsRead: [], settings: { ...DEFAULT_SETTINGS }, imported: [],
})

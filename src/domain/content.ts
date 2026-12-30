import type { Card, Lesson, Question, Source } from './types'

interface Pack { subjectId: string; sources: Source[]; lessons: Lesson[]; cards: Card[]; questions: Question[] }
const files = import.meta.glob<Pack>('../content/*.json', { eager: true, import: 'default' })
const packs = Object.values(files)

export const LESSONS: Lesson[] = packs.flatMap((p) => p.lessons.map((l) => ({ ...l, subjectId: p.subjectId })))
export const CARDS: Card[] = packs.flatMap((p) => p.cards.map((c) => ({ ...c, subjectId: p.subjectId })))
export const QUESTIONS: Question[] = packs.flatMap((p) => p.questions.map((q) => ({ ...q, subjectId: p.subjectId })))
export const SOURCES: (Source & { subjectId: string })[] = packs.flatMap((p) => p.sources.map((s) => ({ ...s, subjectId: p.subjectId })))
export const lessonsOf = (subjectId: string) => LESSONS.filter((l) => l.subjectId === subjectId)
export const lessonById = (id: string) => LESSONS.find((l) => l.id === id)
export const bank = (imported: Question[]) => [...QUESTIONS, ...imported]
export const coversOf = (l: Lesson) => l.covers ?? [l.topicCode]
export const lessonForTopic = (subjectId: string, code: string) => LESSONS.find((l) => l.subjectId === subjectId && coversOf(l).includes(code))
export const questionsOfLesson = (lessonId: string) => QUESTIONS.filter((q) => q.lessonId === lessonId)

import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { loadProgress, openDb, replaceAll, save } from '../src/db/store'
import { ESSAY_PROMPTS } from '../src/data/essays'
import { parseBackup, parseQuestions, serialize } from '../src/domain/backup'
import { CARDS, LESSONS, QUESTIONS, SOURCES } from '../src/domain/content'
import { countLines, estimateEssay } from '../src/domain/essay'
import { buildExam, deficits, scoreExam } from '../src/domain/exam'
import { computeXp, levelFor } from '../src/domain/game'
import { addDays, schedule, type Outcome } from '../src/domain/review'
import { SUBJECTS, TOPICS } from '../src/domain/syllabus'
import { emptyProgress, type ExamResult, type Question } from '../src/domain/types'

const fakeBank = (): Question[] => SUBJECTS.flatMap((s) => Array.from({ length: 15 }, (_, i) => ({
  id: `${s.id}${i}`, subjectId: s.id, lessonId: 'x', origin: 'original_ai', difficulty: 1, stem: 's', options: ['a', 'b', 'c', 'd', 'e'], answer: 0, explanation: '', optionNotes: [], trap: '',
}) as Question))
const items = (right: (subject: string, i: number) => boolean): ExamResult['items'] =>
  buildExam(fakeBank(), (s) => s.questions).map((q, i) => ({ questionId: q.id, subjectId: q.subjectId, chosen: 0, correct: right(q.subjectId, i) }))

describe('edital', () => {
  it('tem a distribuição oficial: 140 questões, 60 + 80, 220 pontos', () => {
    const sum = (m: string) => SUBJECTS.filter((s) => s.module === m).reduce((n, s) => n + s.questions, 0)
    expect([SUBJECTS.length, sum('basico'), sum('especifico')]).toEqual([15, 60, 80])
    expect(SUBJECTS.reduce((n, s) => n + s.questions * s.weight, 0)).toBe(220)
  })
  it('não tem item órfão nem código repetido', () => {
    for (const t of TOPICS) {
      expect(TOPICS.filter((x) => x.subjectId === t.subjectId && x.code === t.code)).toHaveLength(1)
      if (t.parent) expect(TOPICS.some((x) => x.subjectId === t.subjectId && x.code === t.parent), `${t.subjectId} ${t.code}`).toBe(true)
    }
    expect(TOPICS.length).toBe(912)
  })
})

describe('prova', () => {
  it('monta 140 questões sem repetir e aponta déficits', () => {
    const exam = buildExam(fakeBank(), (s) => s.questions)
    expect(new Set(exam.map((q) => q.id)).size).toBe(140)
    expect(deficits(fakeBank())).toHaveLength(0)
    expect(deficits([])).toHaveLength(15)
  })
  it('ignora questões anuladas', () => {
    const b = fakeBank().map((q) => ({ ...q, annulled: q.subjectId === 'port' }))
    expect(buildExam(b, (s) => s.questions)).toHaveLength(130)
  })
  it('aprova com tudo certo (220) e reprova disciplina zerada', () => {
    expect(scoreExam(items(() => true))).toMatchObject({ total: 220, approved: true })
    const r = scoreExam(items((s) => s !== 'ing'))
    expect(r.zeroed.map((s) => s.id)).toEqual(['ing'])
    expect(r.approved).toBe(false)
  })
  it('exige 50% em cada módulo', () => {
    const seen: Record<string, number> = {}
    // metade de cada disciplina básica, um acerto por específica
    const r = scoreExam(items((s) => {
      seen[s] = (seen[s] ?? 0) + 1
      const sub = SUBJECTS.find((x) => x.id === s)!
      return sub.module === 'basico' ? seen[s] <= sub.questions / 2 : seen[s] === 1
    }))
    expect([r.basico.points, r.especifico.points, r.approved]).toEqual([30, 14, false])
  })
})

const o = (day: string, extra: Partial<Outcome> = {}): Outcome =>
  ({ key: 'q', kind: 'question', subjectId: 'port', lessonId: 'l', correct: true, confidence: 'certeza', ms: 1000, at: new Date(`${day}T12:00:00`), ...extra })

describe('revisão espaçada e XP', () => {
  it('avança 1 → 3 → 7 só quando vencida', () => {
    let r = schedule(undefined, o('2027-01-01'))
    expect(r.due).toBe('2027-01-02')
    r = schedule(r, o('2027-01-01'))
    expect([r.box, r.due]).toEqual([0, '2027-01-02'])
    r = schedule(r, o('2027-01-02'))
    expect(r.due).toBe(addDays('2027-01-02', 3))
    r = schedule(r, o('2027-01-05'))
    expect(r.due).toBe(addDays('2027-01-05', 7))
  })
  it('erro zera; chute não conta como domínio', () => {
    const r = schedule(schedule(undefined, o('2027-01-01')), o('2027-01-02', { correct: false }))
    expect([r.box, r.successDays.length, r.due]).toEqual([0, 0, '2027-01-03'])
    expect(schedule(undefined, o('2027-01-01', { confidence: 'chute' })).successDays).toHaveLength(0)
  })
  it('XP não cresce repetindo a mesma questão nem chutando', () => {
    const a = { id: '1', questionId: 'q', subjectId: 'port', lessonId: 'l', chosen: 0, correct: true, confidence: 'certeza' as const, ms: 1, at: '2027-01-01T10:00:00Z', mode: 'batalha' as const, difficulty: 2 }
    const xp = (attempts: typeof a[]) => computeXp({ ...emptyProgress(), attempts }, [], [], new Date())
    expect(xp([a])).toBe(20)
    expect(xp([a, { ...a, id: '2' }, { ...a, id: '3' }])).toBe(20)
    expect(computeXp({ ...emptyProgress(), attempts: [{ ...a, confidence: 'chute' }] }, [], [], new Date())).toBe(0)
    expect([levelFor(0).level, levelFor(99).level, levelFor(100).level]).toEqual([1, 1, 2])
  })
})

describe('persistência e backup', () => {
  it('grava, relê e substitui no IndexedDB', async () => {
    const db = await openDb()
    await save(db, { lessonsRead: ['a'], reviews: [schedule(undefined, o('2027-01-01'))] })
    db.close()
    const again = await openDb()
    const p = await loadProgress(again)
    expect([p.lessonsRead, p.reviews.length]).toEqual([['a'], 1])
    await replaceAll(again, emptyProgress())
    expect((await loadProgress(again)).reviews).toHaveLength(0)
  })
  it('backup vai e volta; arquivo ruim é recusado', () => {
    const p = { ...emptyProgress(), lessonsRead: ['a'], reviews: [schedule(undefined, o('2027-01-01'))] }
    expect(parseBackup(serialize(p))).toEqual(p)
    expect(() => parseBackup('{')).toThrow()
    expect(() => parseBackup('{"app":"x"}')).toThrow()
    expect(() => parseBackup(serialize(p).replace('"due"', '"dux"'))).toThrow(/reviews/)
  })
  it('importação oficial exige origem rastreável', () => {
    const q = { id: 'f1', subjectId: 'aud', origin: 'official_fgv', stem: 's', options: ['a', 'b', 'c', 'd', 'e'], answer: 1, exam: { banca: 'FGV', orgao: 'X', cargo: 'Y', ano: 2025, url: 'https://x' } }
    expect(parseQuestions([q])).toHaveLength(1)
    expect(() => parseQuestions([{ ...q, exam: undefined }])).toThrow(/exam/)
    expect(() => parseQuestions([{ ...q, exam: { ...q.exam, banca: 'Outra' } }])).toThrow(/FGV/)
  })
})

describe('discursiva e conteúdo', () => {
  it('conta linhas e estima nota', () => {
    expect(countLines('')).toBe(0)
    expect(countLines('a\n\nb')).toBe(3)
    expect(countLines('palavra '.repeat(30))).toBe(4)
    const p = ESSAY_PROMPTS[0]
    expect(estimateEssay(p, p.criteria.map((c) => c.id), 25)).toBe(30)
    expect(estimateEssay(p, p.criteria.map((c) => c.id), 10)).toBe(24)
  })
  it('propostas somam 30 pontos e modelos cabem no limite', () => {
    for (const p of ESSAY_PROMPTS) {
      expect(p.criteria.reduce((n, c) => n + c.points, 0), p.id).toBe(30)
      const lines = countLines(p.model.replace(/\n\n/g, '\n'))
      expect(lines, p.id).toBeGreaterThanOrEqual(20)
      expect(lines, p.id).toBeLessThanOrEqual(30)
    }
  })
  it('toda aula tem questões, cartões e fontes', () => {
    for (const l of LESSONS) {
      expect(QUESTIONS.filter((q) => q.lessonId === l.id).length, l.id).toBeGreaterThanOrEqual(3)
      expect(CARDS.some((c) => c.lessonId === l.id), l.id).toBe(true)
      for (const s of l.sourceIds) expect(SOURCES.some((x) => x.id === s && x.subjectId === l.subjectId), `${l.id} ${s}`).toBe(true)
    }
  })
})

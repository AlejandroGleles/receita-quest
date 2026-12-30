import { DEFAULT_SETTINGS, emptyProgress, type Progress, type Question } from './types'
import { SUBJECTS } from './syllabus'

export const BACKUP_VERSION = 1
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024

export const serialize = (p: Progress, now = new Date()) =>
  JSON.stringify({ app: 'receita-quest', version: BACKUP_VERSION, exportedAt: now.toISOString(), data: p }, null, 1)

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const str = (x: unknown) => typeof x === 'string' && x.length > 0

function checkList(data: Record<string, unknown>, key: string, ok: (x: Record<string, unknown>) => boolean) {
  const list = data[key]
  if (!Array.isArray(list) || !list.every((x) => isObj(x) && ok(x))) throw new Error(`Backup inválido: "${key}" está corrompido.`)
}

export function parseBackup(text: string): Progress {
  if (text.length > MAX_IMPORT_BYTES) throw new Error('Arquivo grande demais (máximo 10 MB).')
  let json: unknown
  try { json = JSON.parse(text) } catch { throw new Error('O arquivo não é um JSON válido.') }
  if (!isObj(json) || json.app !== 'receita-quest' || !isObj(json.data)) throw new Error('Este arquivo não é um backup do Receita Quest.')
  if (json.version !== BACKUP_VERSION) throw new Error(`Versão de backup não suportada: ${String(json.version)}.`)
  const d = json.data
  checkList(d, 'attempts', (a) => str(a.id) && str(a.questionId) && str(a.at) && typeof a.correct === 'boolean')
  checkList(d, 'reviews', (r) => str(r.key) && str(r.due) && typeof r.box === 'number' && Array.isArray(r.successDays))
  checkList(d, 'exams', (e) => str(e.id) && Array.isArray(e.items))
  checkList(d, 'essays', (e) => str(e.id) && typeof e.text === 'string')
  if (!Array.isArray(d.lessonsRead)) throw new Error('Backup inválido: "lessonsRead".')
  const imported = Array.isArray(d.imported) && d.imported.length ? parseQuestions(d.imported) : []
  return { ...emptyProgress(), ...(d as unknown as Progress), imported, settings: { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? d.settings : {}) } }
}

/** Valida questões oficiais/adaptadas importadas pelo usuário. Exige rastreabilidade. */
export function parseQuestions(input: unknown): Question[] {
  if (!Array.isArray(input) || !input.length) throw new Error('Esperada uma lista de questões.')
  return input.map((q: unknown, i) => {
    const fail = (m: string): never => { throw new Error(`Questão ${i + 1}: ${m}`) }
    if (!isObj(q)) return fail('formato inválido.')
    if (!str(q.id) || !str(q.stem)) fail('faltam "id" ou "stem".')
    if (!SUBJECTS.some((s) => s.id === q.subjectId)) fail('"subjectId" desconhecido.')
    if (q.origin !== 'official_fgv' && q.origin !== 'adapted') fail('"origin" deve ser official_fgv ou adapted.')
    const o = q.options
    if (!Array.isArray(o) || o.length !== 5 || !o.every(str)) fail('precisa de 5 alternativas.')
    if (!Number.isInteger(q.answer) || (q.answer as number) < 0 || (q.answer as number) > 4) fail('"answer" deve ser de 0 a 4.')
    const e = q.exam
    if (!isObj(e) || !str(e.banca) || !str(e.orgao) || !str(e.cargo) || typeof e.ano !== 'number' || !str(e.url) || !String(e.url).startsWith('https://'))
      fail('"exam" precisa de banca, orgao, cargo, ano e url (https).')
    if (q.origin === 'official_fgv' && (e as Record<string, unknown>).banca !== 'FGV') fail('origem official_fgv exige banca FGV.')
    return {
      lessonId: '', difficulty: 2, explanation: '', trap: '', optionNotes: ['', '', '', '', ''], ...q,
    } as unknown as Question
  })
}

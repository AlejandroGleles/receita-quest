import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const raw = readFileSync(join(root, 'src/data/syllabus.raw.ts'), 'utf8')
const codes = {}
for (const m of raw.matchAll(/^(\w+): `([\s\S]*?)`,$/gm)) codes[m[1]] = new Set(m[2].split('\n').map((l) => l.split(' ')[0]))
const dir = join(root, 'src/content')
const errors = []
const ids = new Set()
let L = 0, Q = 0, C = 0
const only = process.argv.slice(2)
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && (!only.length || only.includes(f.replace('.json', ''))))) {
  const e = (msg) => errors.push(`${f}: ${msg}`)
  let d
  try { d = JSON.parse(readFileSync(join(dir, f), 'utf8')) } catch (x) { e(x.message); continue }
  if (d.subjectId + '.json' !== f || !codes[d.subjectId]) e('subjectId inválido')
  const src = new Set((d.sources ?? []).map((s) => s.id))
  const lessons = new Set()
  const uniq = (id) => { if (!id || ids.has(id)) e(`id ausente/duplicado ${id}`); ids.add(id) }
  for (const l of d.lessons ?? []) {
    L++; uniq(l.id); lessons.add(l.id)
    if (!codes[d.subjectId]?.has(l.topicCode)) e(`${l.id}: topicCode ${l.topicCode} inexistente`)
    for (const k of ['title', 'objectives', 'sections', 'example', 'pitfalls', 'summary', 'sourceIds', 'reviewedAt']) if (!l[k]?.length && !l[k]?.title) e(`${l.id}: falta ${k}`)
    for (const s of l.sourceIds ?? []) if (!src.has(s)) e(`${l.id}: fonte ${s} inexistente`)
    if (!['conferida', 'parcial', 'memoria'].includes(l.verification)) e(`${l.id}: verification`)
    if (l.verification === 'parcial' && !l.checked) e(`${l.id}: 'parcial' exige o campo checked`)
    if ((d.questions ?? []).filter((q) => q.lessonId === l.id).length < 3) e(`${l.id}: menos de 3 questões`)
  }
  for (const c of d.cards ?? []) { C++; uniq(c.id); if (!lessons.has(c.lessonId) || !c.front || !c.back) e(`${c.id}: cartão inválido`) }
  for (const q of d.questions ?? []) {
    Q++; uniq(q.id)
    if (!lessons.has(q.lessonId)) e(`${q.id}: lessonId`)
    if (q.origin !== 'original_ai') e(`${q.id}: origin`)
    if (q.options?.length !== 5 || new Set(q.options).size !== 5) e(`${q.id}: precisa de 5 alternativas distintas`)
    if (q.optionNotes?.length !== 5) e(`${q.id}: precisa de 5 optionNotes`)
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4) e(`${q.id}: answer`)
    if (![1, 2, 3].includes(q.difficulty) || !q.stem || !q.explanation || !q.trap) e(`${q.id}: campos`)
  }
}
console.log(`aulas ${L} · cartões ${C} · questões ${Q} · erros ${errors.length}`)
if (errors.length) { console.log(errors.slice(0, 40).join('\n')); process.exit(1) }

import { useState } from 'react'
import { parseQuestions } from '../domain/backup'
import { parseAnswerKey, parseExamText } from '../domain/official'
import { SUBJECTS } from '../domain/syllabus'
import { useApp } from '../ui/state'

/** Importa questões de um caderno oficial colado pelo usuário, com origem rastreável. */
export function ImportExam() {
  const { progress: p, update } = useApp()
  const [meta, setMeta] = useState({ orgao: 'Receita Federal do Brasil', cargo: 'Auditor-Fiscal', ano: '2023', url: '', gabaritoUrl: '' })
  const [subjectId, setSubject] = useState('port')
  const [range, setRange] = useState({ from: '1', to: '10' })
  const [text, setText] = useState('')
  const [key, setKey] = useState('')
  const [message, setMessage] = useState('')

  const parsed = parseExamText(text)
  const answers = parseAnswerKey(key)
  const inRange = parsed.questions.filter((q) => q.number >= Number(range.from) && q.number <= Number(range.to))
  const ready = inRange.filter((q) => answers.has(q.number))

  const run = () => {
    try {
      const list = parseQuestions(ready.map((q) => {
        const a = answers.get(q.number)!
        return {
          id: `fgv-${meta.ano}-${meta.orgao}-${meta.cargo}-${q.number}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          subjectId, origin: 'official_fgv', stem: q.stem, options: q.options,
          answer: a === 'anulada' ? 0 : a, annulled: a === 'anulada',
          exam: { banca: 'FGV', orgao: meta.orgao, cargo: meta.cargo, ano: Number(meta.ano), numero: String(q.number), url: meta.url.trim(), gabaritoUrl: meta.gabaritoUrl.trim() || undefined },
        }
      }))
      update({ imported: [...new Map([...p.imported, ...list].map((q) => [q.id, q])).values()] })
      setMessage(`${list.length} questão(ões) importada(s).`)
      setText(''); setKey('')
    } catch (e) { setMessage((e as Error).message) }
  }
  const field = (label: string, name: keyof typeof meta, type = 'text') => (
    <label>{label}<input type={type} value={meta[name]} onChange={(e) => setMeta({ ...meta, [name]: e.target.value })} /></label>
  )

  return (
    <section className="panel">
      <h2>Importar prova oficial da FGV</h2>
      <p>Baixe o caderno e o gabarito definitivo no site da FGV (veja a Biblioteca), copie o texto e cole abaixo. Importe uma disciplina por vez e confira algumas questões contra o PDF: a cópia de PDFs em duas colunas pode embaralhar linhas.</p>
      {field('Órgão', 'orgao')}{field('Cargo', 'cargo')}{field('Ano', 'ano', 'number')}
      {field('Endereço (https) da prova', 'url', 'url')}{field('Endereço do gabarito definitivo (opcional)', 'gabaritoUrl', 'url')}
      <label>Disciplina<select value={subjectId} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <div className="row">
        <label>Da questão<input type="number" min={1} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
        <label>até a questão<input type="number" min={1} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
      </div>
      <label>Texto do caderno de prova<textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <label>Gabarito definitivo (ex.: “1 A, 2 C” ou a tabela copiada)<textarea rows={4} value={key} onChange={(e) => setKey(e.target.value)} /></label>
      {text && (
        <p role="status">Reconhecidas {parsed.questions.length} questões no texto; {inRange.length} no intervalo; {ready.length} com gabarito.
          {parsed.skipped.length > 0 && ` Não lidas (confira): ${parsed.skipped.join(', ')}.`}</p>
      )}
      {ready[0] && <blockquote className="pre"><b>Prévia da questão {ready[0].number}:</b>{'\n'}{ready[0].stem}{'\n'}{ready[0].options.map((o, i) => `(${'ABCDE'[i]}) ${o}`).join('\n')}{'\n'}Gabarito: {answers.get(ready[0].number) === 'anulada' ? 'anulada' : 'ABCDE'[answers.get(ready[0].number) as number]}</blockquote>}
      <button className="btn" disabled={!ready.length || !meta.url.startsWith('https://')} onClick={run}>Importar {ready.length} questão(ões)</button>
      {message && <p className="banner" role="status">{message}</p>}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { ESSAY_PROMPTS } from '../data/essays'
import { countLines, estimateEssay } from '../domain/essay'
import { clock, Page, Prose } from '../ui/common'
import { uid, useApp } from '../ui/state'

export function EssaysScreen({ id }: { id?: string }) {
  const prompt = ESSAY_PROMPTS.find((x) => x.id === id)
  const { progress } = useApp()
  if (prompt) return <Editor key={prompt.id} id={prompt.id} />
  return (
    <Page title="Discursivas" kicker="Duas questões de 30 pontos: Direito Tributário e Legislação Aduaneira">
      <div className="grid two">
        {ESSAY_PROMPTS.map((x) => (
          <a key={x.id} className="region especifico" href={`#/discursivas/${x.id}`}>
            <span className="kicker">{x.subjectId === 'dtri' ? 'Direito Tributário' : 'Legislação Aduaneira'} · proposta autoral</span>
            <h3>{x.title}</h3>
            <p className="small">{progress.essays.filter((e) => e.promptId === x.id).length} resposta(s) salva(s)</p>
          </a>
        ))}
      </div>
    </Page>
  )
}

function Editor({ id }: { id: string }) {
  const prompt = ESSAY_PROMPTS.find((x) => x.id === id)!
  const { progress, update } = useApp()
  const history = progress.essays.filter((e) => e.promptId === id).sort((a, b) => b.at.localeCompare(a.at))
  const [text, setText] = useState(() => { try { return localStorage.getItem('rq-draft-' + id) ?? '' } catch { return '' } })
  const [timing, setTiming] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [saved, setSaved] = useState<string | null>(null)
  const lines = countLines(text)
  const attempt = history.find((e) => e.id === saved)

  useEffect(() => { try { localStorage.setItem('rq-draft-' + id, text) } catch { /* rascunho é só conveniência */ } }, [text, id])
  useEffect(() => {
    if (!timing) return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [timing])

  const submit = () => {
    const entry = { id: uid(), promptId: id, text, lines, seconds, at: new Date().toISOString(), checked: [], estimate: 0 }
    update({ essays: [entry] })
    setSaved(entry.id)
    setTiming(false)
  }
  const toggle = (cid: string) => {
    if (!attempt) return
    const checked = attempt.checked.includes(cid) ? attempt.checked.filter((x) => x !== cid) : [...attempt.checked, cid]
    update({ essays: [{ ...attempt, checked, estimate: estimateEssay(prompt, checked, attempt.lines) }] })
  }

  return (
    <Page title={prompt.title} kicker="Discursiva · proposta autoral" aside={<a className="btn ghost" href="#/discursivas">Voltar</a>}>
      <section className="parchment"><p>{prompt.statement}</p></section>
      <section className="panel">
        <label htmlFor="essay">Sua resposta</label>
        <textarea id="essay" rows={18} value={text} spellCheck onChange={(e) => { setText(e.target.value); setSaved(null) }} />
        <div className="row spread">
          <span className={lines >= 20 && lines <= 30 ? 'ok-text' : 'bad-text'}>{lines} linha(s) estimada(s) — meta: 20 a 30 (75 caracteres por linha)</span>
          <span>{clock(seconds)} <button className="btn ghost" onClick={() => setTiming(!timing)}>{timing ? 'Pausar' : 'Cronometrar'}</button></span>
          <button className="btn" disabled={!text.trim() || !!saved} onClick={submit}>{saved ? 'Resposta salva ✓' : 'Salvar e avaliar'}</button>
        </div>
      </section>
      {attempt && (
        <section className="panel">
          <h2>Autoavaliação guiada</h2>
          <p className="small">Compare com a resposta-modelo e marque o que você realmente fez. É uma estimativa pedagógica, nunca nota oficial.</p>
          {prompt.criteria.map((c) => (
            <label key={c.id} className="check"><input type="checkbox" checked={attempt.checked.includes(c.id)} onChange={() => toggle(c.id)} /> {c.text} <b>{c.points} pts</b></label>
          ))}
          <h3>Estimativa: {attempt.estimate} / 30</h3>
          {(attempt.lines < 20 || attempt.lines > 30) && <p className="bad-text">Fora do limite de linhas: estimativa reduzida em 20%.</p>}
          <h2>Resposta-modelo</h2>
          <div className="parchment"><Prose text={prompt.model} /><p className="small">Modelo autoral; confira os dispositivos citados na legislação vigente.</p></div>
        </section>
      )}
      {history.length > 0 && (
        <section className="panel">
          <h2>Histórico</h2>
          {history.map((e) => <details key={e.id}><summary>{new Date(e.at).toLocaleString('pt-BR')} · {e.lines} linhas · estimativa {e.estimate}/30</summary><p className="pre">{e.text}</p><button className="btn ghost" onClick={() => { setText(e.text); setSaved(e.id) }}>Reabrir avaliação</button></details>)}
        </section>
      )}
    </Page>
  )
}

import { useEffect, useRef, useState } from 'react'
import { buildExam, deficits, scoreExam, shuffle, usable } from '../domain/exam'
import { SUBJECTS, subjectById, type Subject } from '../domain/syllabus'
import type { ExamResult, Question } from '../domain/types'
import { clock, Page } from '../ui/common'
import { OriginBadge } from '../ui/QuestionView'
import { uid, useApp } from '../ui/state'

interface Run { kind: ExamResult['kind']; title: string; questions: Question[]; limit: number }

export function ExamsScreen() {
  const { progress, bank } = useApp()
  const [run, setRun] = useState<Run | null>(null)
  const [report, setReport] = useState<ExamResult | null>(null)
  const missing = deficits(bank)

  if (run) return <Running run={run} onDone={(r) => { setRun(null); setReport(r) }} onQuit={() => setRun(null)} />
  if (report) return <Report exam={report} onClose={() => setReport(null)} />

  const start = (kind: Run['kind'], title: string, quota: (s: Subject) => number, minutesPerQuestion = 3) => {
    const questions = buildExam(bank, quota)
    if (questions.length) setRun({ kind, title, questions, limit: Math.round(questions.length * minutesPerQuestion * 60) })
  }
  const available = (id: string) => bank.filter((q) => q.subjectId === id && usable(q)).length

  return (
    <Page title="Salão das Provas" kicker="Simulados originais — não são provas oficiais">
      <div className="grid two">
        <section className="panel">
          <p className="kicker">Recomendado para começar</p>
          <h2>Diagnóstico inicial</h2>
          <p>Duas questões de cada disciplina disponível. Mostra lacunas e risco de eliminação. Responda o que souber: deixar em branco é válido.</p>
          <button className="btn" onClick={() => start('diagnostico', 'Diagnóstico inicial', () => 2)}>Iniciar diagnóstico</button>
        </section>
        <section className="panel">
          <p className="kicker">Modo prova</p>
          <h2>Simulado completo</h2>
          <p>140 questões: 60 básicas (peso 1) e 80 específicas (peso 2). Mínimo de 50% por módulo e nenhuma disciplina zerada. Cronômetro de 9 horas (tempo de treino, ajustável pela entrega antecipada).</p>
          {missing.length ? (
            <p className="banner">Ainda não há questões suficientes em: {missing.map((d) => `${d.subject.name} (${d.have}/${d.subject.questions})`).join(', ')}.</p>
          ) : (
            <button className="btn" onClick={() => start('completo', 'Simulado completo (inédito)', (s) => s.questions, 540 / 140)}>Iniciar simulado</button>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Por módulo</h2>
        <div className="row">
          <button className="btn ghost" onClick={() => start('modulo', 'Módulo básico', (s) => (s.module === 'basico' ? s.questions : 0))}>Conhecimentos básicos</button>
          <button className="btn ghost" onClick={() => start('modulo', 'Módulo específico', (s) => (s.module === 'especifico' ? s.questions : 0))}>Conhecimentos específicos</button>
        </div>
        <h2>Por disciplina</h2>
        <div className="chips">
          {SUBJECTS.map((s) => (
            <button key={s.id} className="chip" disabled={!available(s.id)} onClick={() => start('disciplina', s.name, (x) => (x.id === s.id ? available(s.id) : 0))}>{s.name} ({available(s.id)})</button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Histórico</h2>
        {!progress.exams.length && <p>Nenhuma prova realizada ainda.</p>}
        <ul className="list">
          {[...progress.exams].sort((a, b) => b.at.localeCompare(a.at)).map((e) => {
            const r = scoreExam(e.items)
            return <li key={e.id}><button className="link" onClick={() => setReport(e)}>{e.title} · {new Date(e.at).toLocaleDateString('pt-BR')}</button><b>{r.total}/{r.max}</b></li>
          })}
        </ul>
      </section>
    </Page>
  )
}

function Running({ run, onDone, onQuit }: { run: Run; onDone: (r: ExamResult) => void; onQuit: () => void }) {
  const { finishExam } = useApp()
  const [i, setI] = useState(0)
  // Alternativas embaralhadas uma vez por prova.
  const [orders] = useState(() => run.questions.map(() => shuffle([0, 1, 2, 3, 4])))
  const [answers, setAnswers] = useState<(number | null)[]>(() => run.questions.map(() => null))
  const [marked, setMarked] = useState<Set<number>>(new Set())
  const [elapsed, setElapsed] = useState(0)
  const [confirm, setConfirm] = useState<'entregar' | 'sair' | null>(null)
  const started = useRef(Date.now())
  const sent = useRef(false)

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started.current) / 1000)), 500)
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => { clearInterval(t); removeEventListener('beforeunload', warn) }
  }, [])

  const submit = () => {
    if (sent.current) return
    sent.current = true
    const exam: ExamResult = {
      id: uid(), kind: run.kind, title: run.title, at: new Date().toISOString(), seconds: Math.min(elapsed, run.limit),
      items: run.questions.map((q, n) => ({ questionId: q.id, subjectId: q.subjectId, chosen: answers[n], correct: answers[n] === q.answer })),
    }
    // Só respostas dadas alimentam a revisão. Em prova não se declara certeza: entra como "dúvida".
    finishExam(exam, run.questions.flatMap((q, n) => answers[n] === null ? [] : [{ question: q, chosen: answers[n]!, confidence: 'duvida' as const, ms: 0, mode: run.kind === 'diagnostico' ? 'diagnostico' as const : 'simulado' as const }]))
    onDone(exam)
  }
  useEffect(() => { if (elapsed >= run.limit) submit() }, [elapsed])

  const q = run.questions[i]
  const blank = answers.filter((a) => a === null).length
  return (
    <Page title={run.title} kicker={subjectById(q.subjectId)?.name} aside={<div className="timer" role="timer">{clock(Math.max(0, run.limit - elapsed))}</div>}>
      <article className="question">
        <OriginBadge q={q} />
        <p className="small">Questão {i + 1} de {run.questions.length}</p>
        <p className="stem pre">{q.stem}</p>
        <div className="options" role="radiogroup" aria-label="Alternativas">
          {orders[i].map((n, pos) => (
            <button key={n} type="button" role="radio" aria-checked={answers[i] === n} className={`option ${answers[i] === n ? 'sel' : ''}`}
              onClick={() => setAnswers(answers.map((a, k) => (k === i ? (a === n ? null : n) : a)))}>
              <b>{'ABCDE'[pos]}</b><span>{q.options[n]}</span>
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Anterior</button>
          <button className="btn ghost" aria-pressed={marked.has(i)} onClick={() => { const m = new Set(marked); if (!m.delete(i)) m.add(i); setMarked(m) }}>{marked.has(i) ? 'Desmarcar' : 'Marcar para revisar'}</button>
          <button className="btn" disabled={i === run.questions.length - 1} onClick={() => setI(i + 1)}>Próxima</button>
        </div>
      </article>
      <section className="panel">
        <h2>Cartão-resposta</h2>
        <div className="sheet">
          {run.questions.map((_, n) => (
            <button key={n} className={`${answers[n] !== null ? 'done' : ''} ${marked.has(n) ? 'mark' : ''} ${n === i ? 'cur' : ''}`} onClick={() => setI(n)} aria-label={`Questão ${n + 1}${answers[n] !== null ? ', respondida' : ', em branco'}${marked.has(n) ? ', marcada' : ''}`}>{n + 1}</button>
          ))}
        </div>
        {confirm ? (
          <div className="banner warn">
            <p>{confirm === 'entregar' ? `Entregar a prova? ${blank} questão(ões) em branco.` : 'Abandonar? Nada será salvo.'}</p>
            <div className="row"><button className="btn" onClick={confirm === 'entregar' ? submit : onQuit}>Confirmar</button><button className="btn ghost" onClick={() => setConfirm(null)}>Continuar a prova</button></div>
          </div>
        ) : (
          <div className="row end"><button className="btn ghost" onClick={() => setConfirm('sair')}>Abandonar</button><button className="btn" onClick={() => setConfirm('entregar')}>Entregar prova</button></div>
        )}
      </section>
    </Page>
  )
}

function Report({ exam, onClose }: { exam: ExamResult; onClose: () => void }) {
  const { bank } = useApp()
  const r = scoreExam(exam.items)
  const complete = exam.kind === 'completo'
  const risky = r.bySubject.filter((s) => s.correct / s.total < 0.5)
  return (
    <Page title={exam.title} kicker={`Relatório · ${clock(exam.seconds)} de prova`}>
      <section className="panel center">
        <h2>{r.total} de {r.max} pontos</h2>
        <p>Básicos: {r.basico.points}/{r.basico.max} · Específicos: {r.especifico.points}/{r.especifico.max}</p>
        {complete && <p className={`verdict ${r.approved ? 'ok' : 'bad'}`}>{r.approved ? 'Acima dos mínimos eliminatórios' : 'Eliminado pelos critérios da prova objetiva'}</p>}
        {!complete && <p className="small">Prova parcial: serve para diagnóstico; os mínimos oficiais se aplicam à prova de 140 questões.</p>}
        <button className="btn" onClick={onClose}>Fechar relatório</button>
      </section>
      <section className="panel">
        <h2>Por disciplina</h2>
        <table>
          <thead><tr><th>Disciplina</th><th>Acertos</th><th>Pontos</th><th>Situação</th></tr></thead>
          <tbody>{r.bySubject.map((s) => (
            <tr key={s.subject.id}><td>{s.subject.name}</td><td>{s.correct}/{s.total}</td><td>{s.points}/{s.max}</td>
              <td>{s.correct === 0 ? <span className="bad-text">Zerada (elimina)</span> : s.correct / s.total < 0.5 ? 'Atenção' : 'Ok'}</td></tr>
          ))}</tbody>
        </table>
        {risky.length > 0 && <><h3>Plano de revisão</h3><ol>{risky.sort((a, b) => b.subject.weight - a.subject.weight || a.correct / a.total - b.correct / b.total).map((s) => <li key={s.subject.id}><a href={`#/disciplina/${s.subject.id}`}>{s.subject.name}</a> — estudar as aulas e refazer as batalhas</li>)}</ol></>}
      </section>
      <section className="panel">
        <h2>Correção comentada</h2>
        {exam.items.map((item, n) => {
          const q = bank.find((x) => x.id === item.questionId)
          if (!q) return null
          return (
            <details key={item.questionId}>
              <summary>{item.correct ? '✔' : '✘'} Questão {n + 1} — {subjectById(item.subjectId)?.name}</summary>
              <p className="pre">{q.stem}</p>
              <p><strong>Sua resposta:</strong> {item.chosen === null ? 'em branco' : q.options[item.chosen]}</p>
              <p><strong>Gabarito:</strong> {q.options[q.answer]}</p>
              <p className="pre">{q.explanation}</p>
            </details>
          )
        })}
      </section>
    </Page>
  )
}

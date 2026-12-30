import { lessonForTopic } from '../domain/content'
import { accuracy, dayKey } from '../domain/review'
import { SUBJECTS, topicsOf } from '../domain/syllabus'
import { Bar, Page } from '../ui/common'
import { useApp } from '../ui/state'

export function PerformanceScreen() {
  const { progress: p } = useApp()
  const rows = SUBJECTS.map((s) => {
    const a = p.attempts.filter((x) => x.subjectId === s.id)
    const acc = accuracy(a)
    const distinct = new Set(a.map((x) => x.questionId)).size
    const risk = distinct < 5 ? 'Sem evidência' : acc < 0.35 ? 'Alto' : acc < 0.6 ? 'Médio' : 'Baixo'
    const topics = topicsOf(s.id)
    const covered = topics.filter((t) => lessonForTopic(s.id, t.code)).length
    return { s, n: a.length, distinct, acc, risk, covered, items: topics.length }
  })
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return dayKey(d) })
  const perDay = days.map((d) => p.attempts.filter((a) => dayKey(new Date(a.at)) === d).length)
  const max = Math.max(1, ...perDay)
  return (
    <Page title="Desempenho" kicker="Risco de eliminação e evolução">
      <section className="panel stats">
        <div><strong>{p.attempts.length}</strong><span>respostas</span></div>
        <div><strong>{Math.round(accuracy(p.attempts) * 100)}%</strong><span>de acerto</span></div>
        <div><strong>{p.attempts.filter((a) => a.correct && a.confidence === 'chute').length}</strong><span>acertos por chute</span></div>
        <div><strong>{p.exams.length}</strong><span>provas feitas</span></div>
      </section>
      <section className="panel">
        <h2>Últimos 14 dias</h2>
        <div className="histogram">
          {perDay.map((n, i) => <div key={days[i]} title={`${days[i]}: ${n} respostas`}><span style={{ height: `${(n / max) * 100}%` }} /><small>{days[i].slice(8)}</small></div>)}
        </div>
      </section>
      <section className="panel">
        <h2>Risco por disciplina</h2>
        <p className="small">Uma disciplina zerada elimina o candidato. “Sem evidência” = menos de 5 questões distintas respondidas.</p>
        <table>
          <thead><tr><th>Disciplina</th><th>Itens do edital com aula</th><th>Questões distintas</th><th>Acerto</th><th>Risco</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.s.id}><td><a href={`#/disciplina/${r.s.id}`}>{r.s.name}</a></td><td>{r.covered} de {r.items}</td><td>{r.distinct}</td>
              <td>{r.n ? <><Bar value={r.acc} max={1} label={`Acerto em ${r.s.name}`} />{Math.round(r.acc * 100)}%</> : '—'}</td>
              <td className={`risk ${r.risk === 'Alto' ? 'bad-text' : r.risk === 'Baixo' ? 'ok-text' : ''}`}>{r.risk}</td></tr>
          ))}</tbody>
        </table>
      </section>
    </Page>
  )
}

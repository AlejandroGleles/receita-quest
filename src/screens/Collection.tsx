import { CARDS, LESSONS, lessonsOf } from '../domain/content'
import { achievements, masteredLessons } from '../domain/game'
import { dayKey, lessonMastery, MASTERY_LABEL } from '../domain/review'
import { SUBJECTS } from '../domain/syllabus'
import { Page } from '../ui/common'
import { useApp } from '../ui/state'
import { Flip } from './Lesson'

export function CollectionScreen() {
  const { progress: p, bank } = useApp()
  const now = new Date()
  const mine = CARDS.filter((c) => p.lessonsRead.includes(c.lessonId))
  const reviews = new Map(p.reviews.map((r) => [r.key, r]))
  const gold = new Set(masteredLessons(p, LESSONS, bank, now).map((l) => l.id))
  return (
    <Page title="Inventário" kicker="Cartas, conquistas e árvore de habilidades">
      <section className="panel">
        <h2>Conquistas</h2>
        <div className="grid regions">
          {achievements(p, LESSONS, bank, now).map((a) => (
            <div key={a.id} className={`medal ${a.done ? 'done' : ''}`}><strong>{a.done ? '★' : '☆'} {a.title}</strong><span>{a.detail}</span></div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Árvore de habilidades</h2>
        <p className="small">Cada nó reflete desempenho real; dourado significa domínio comprovado em dias distintos.</p>
        {SUBJECTS.filter((s) => lessonsOf(s.id).length).map((s) => (
          <div key={s.id} className="branch">
            <h3>{s.name}</h3>
            <div className="skills">
              {lessonsOf(s.id).map((l) => {
                const state = lessonMastery(bank.filter((q) => q.lessonId === l.id).map((q) => q.id), reviews, p.lessonsRead.includes(l.id), dayKey(now))
                return <a key={l.id} href={`#/aula/${l.id}`} className={`skill ${state} ${gold.has(l.id) ? 'gold' : ''}`}><b>{l.title}</b><small>{MASTERY_LABEL[state]}</small></a>
              })}
            </div>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Cartas de conhecimento ({mine.length}/{CARDS.length})</h2>
        {!mine.length && <p>Leia uma aula para ganhar suas cartas.</p>}
        <div className="cards">{mine.map((c) => <Flip key={c.id} front={c.front} back={c.back} />)}</div>
      </section>
    </Page>
  )
}

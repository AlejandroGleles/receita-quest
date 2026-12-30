import { lessonsOf } from '../domain/content'
import { bossReady, isUnlocked } from '../domain/game'
import { dayKey, lessonMastery, MASTERY_LABEL } from '../domain/review'
import { isUnder, subjectById, topicsOf } from '../domain/syllabus'
import { Bar, Page } from '../ui/common'
import { useApp } from '../ui/state'

export function SubjectScreen({ id }: { id: string }) {
  const { progress: p, bank } = useApp()
  const s = subjectById(id)
  if (!s) return <Page title="Região não encontrada"><a href="#/mapa">Voltar ao mapa</a></Page>
  const lessons = lessonsOf(id)
  const reviews = new Map(p.reviews.map((r) => [r.key, r]))
  const boss = bossReady(id, p, bank)
  const topics = topicsOf(id)
  const covered = topics.filter((t) => lessons.some((l) => isUnder(t.code, l.topicCode))).length
  const extra = bank.filter((q) => q.subjectId === id && !q.lessonId).length

  return (
    <Page title={s.name} kicker={`${s.region} · ${s.questions} questões × peso ${s.weight}`}>
      <section className="panel">
        <h2>Missões</h2>
        {!lessons.length && <p>As aulas desta região ainda não foram escritas. Os tópicos do edital estão listados abaixo.</p>}
        <ol className="path">
          {lessons.map((l) => {
            const open = isUnlocked(lessons, l.id, p)
            const state = lessonMastery(bank.filter((q) => q.lessonId === l.id).map((q) => q.id), reviews, p.lessonsRead.includes(l.id), dayKey(new Date()))
            return (
              <li key={l.id} className={`node ${state} ${open ? '' : 'locked'}`}>
                <div className="grow"><strong>{l.title}</strong><span>Item {l.topicCode} do edital · {open ? MASTERY_LABEL[state] : 'Selada: pratique a aula anterior'}</span></div>
                {open && <><a className="btn ghost" href={`#/aula/${l.id}`}>Estudar</a><a className="btn" href={`#/batalha/aula/${l.id}`}>Batalhar</a></>}
              </li>
            )
          })}
        </ol>
      </section>
      {lessons.length > 0 && (
        <section className="panel boss">
          <p className="kicker">Desafio de elite</p>
          <h2>Guardião de {s.region}</h2>
          <p>Questões misturadas de toda a região. Vence quem acertar ao menos 70% antes de perder três vidas.</p>
          {boss.ready
            ? <a className="btn" href={`#/batalha/chefe/${id}`}>Enfrentar o chefe</a>
            : <><Bar value={boss.have} max={boss.need} label="Requisito do chefe" /><p className="small">Acerte {boss.need - boss.have} questão(ões) a mais nas missões para liberar.</p></>}
        </section>
      )}
      {extra > 0 && <p><a className="btn" href={`#/batalha/importadas/${id}`}>Treinar {extra} questão(ões) importada(s)</a></p>}
      <section className="panel">
        <h2>Tópicos do edital</h2>
        <p className="small">{covered} de {topics.length} itens têm aula que os aborda (ao menos em nível introdutório).</p>
        <ul className="topics">
          {topics.map((t) => {
            const lesson = lessons.find((l) => isUnder(t.code, l.topicCode))
            return (
              <li key={t.code} style={{ paddingLeft: `${t.depth * 1.2}rem` }} className={lesson ? 'covered' : ''}>
                <b>{t.label}</b> {t.title} {lesson ? <a href={`#/aula/${lesson.id}`}>aula</a> : <em>sem aula</em>}
              </li>
            )
          })}
        </ul>
      </section>
    </Page>
  )
}

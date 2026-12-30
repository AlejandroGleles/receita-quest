import { useState } from 'react'
import { CARDS, lessonById } from '../domain/content'
import { dueQueue, openErrors } from '../domain/review'
import { Page } from '../ui/common'
import { QuestionView } from '../ui/QuestionView'
import { useApp } from '../ui/state'

export function ReviewScreen() {
  const { progress, bank, answer, reviewCard } = useApp()
  const load = () => dueQueue(progress.reviews, new Date())
    .filter((r) => (r.kind === 'card' ? CARDS.some((c) => c.id === r.key) : bank.some((q) => q.id === r.key)))
  const [queue] = useState(load)
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const item = queue[i]
  const next = () => { setShown(false); setI(i + 1) }

  // Cartas novas entram no ciclo quando o aluno já leu a aula.
  const fresh = CARDS.filter((c) => progress.lessonsRead.includes(c.lessonId) && !progress.reviews.some((r) => r.key === c.id))
  const [deck, setDeck] = useState<typeof CARDS>([])
  const card = deck[0] ?? (item?.kind === 'card' ? CARDS.find((c) => c.id === item.key) : undefined)

  const cardView = card && (
    <section className="panel center flash">
      <p className="kicker">{lessonById(card.lessonId)?.title}</p>
      <h2>{card.front}</h2>
      {!shown ? <><p>Responda de cabeça antes de virar.</p><button className="btn" onClick={() => setShown(true)}>Virar a carta</button></> : (
        <>
          <p className="answer pre">{card.back}</p>
          <div className="row center">
            {[false, true].map((ok) => (
              <button key={String(ok)} className={ok ? 'btn' : 'btn ghost'} onClick={() => {
                reviewCard(card, ok)
                if (deck.length) { setDeck(deck.slice(1)); setShown(false) } else next()
              }}>{ok ? 'Lembrei' : 'Não lembrei'}</button>
            ))}
          </div>
        </>
      )}
    </section>
  )

  const wrong = openErrors(progress.attempts)
  const byLesson = new Map<string, number>()
  for (const q of bank) if (wrong.has(q.id)) byLesson.set(q.lessonId, (byLesson.get(q.lessonId) ?? 0) + 1)

  return (
    <Page title="Revisões" kicker="Intervalos de 1, 3, 7, 14, 30 e 60 dias">
      {deck.length ? cardView : item ? (
        <>
          <p>{i + 1} de {queue.length} revisões de hoje</p>
          {item.kind === 'card' ? cardView : (
            <QuestionView key={item.key} q={bank.find((q) => q.id === item.key)!} nextLabel="Continuar" onNext={next}
              onAnswer={(chosen, confidence, ms) => answer({ question: bank.find((q) => q.id === item.key)!, chosen, confidence, ms, mode: 'revisao' })} />
          )}
        </>
      ) : (
        <section className="panel center">
          <h2>{queue.length ? 'Revisões concluídas' : 'Nada vencido hoje'}</h2>
          <p>Questões respondidas reaparecem aqui na data certa.</p>
          {fresh.length > 0 && <button className="btn" onClick={() => setDeck(fresh.slice(0, 15))}>Estudar {Math.min(15, fresh.length)} carta(s) nova(s)</button>}
          <a className="btn ghost" href="#/mapa">Ir ao mapa</a>
        </section>
      )}
      {byLesson.size > 0 && !deck.length && !item && (
        <section className="panel">
          <h2>Caderno de erros</h2>
          <p className="small">Questões cuja última resposta foi errada, agrupadas pela aula que explica o assunto. Saem daqui quando você acertar.</p>
          <a className="btn" href="#/batalha/erros/todos">Refazer meus erros</a>
          <ul className="list">
            {[...byLesson].sort((a, b) => b[1] - a[1]).map(([lessonId, n]) => (
              <li key={lessonId}>
                <span>{lessonById(lessonId)?.title ?? 'Questões importadas'} — {n} erro(s)</span>
                <span className="row">
                  {lessonId && <a href={`#/aula/${lessonId}`}>Reler a aula</a>}
                  {lessonId && <a href={`#/batalha/erros/${lessonId}`}>Refazer</a>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  )
}

import { useState } from 'react'
import { lessonById } from '../domain/content'
import { shuffle, usable } from '../domain/exam'
import { bossReady } from '../domain/game'
import { openErrors } from '../domain/review'
import { subjectById } from '../domain/syllabus'
import { Bar, Page } from '../ui/common'
import { QuestionView } from '../ui/QuestionView'
import { useApp } from '../ui/state'

export function BattleScreen({ kind, id }: { kind: string; id: string }) {
  const { progress, bank, answer } = useApp()
  const errors = kind === 'erros'
  const boss = kind === 'chefe'
  const subjectId = kind === 'aula' ? lessonById(id)?.subjectId : id
  const [round, setRound] = useState(0)
  const [state, setState] = useState(() => ({ deck: pick(), i: 0, lives: 3, hits: 0, answered: 0 }))

  function pick() {
    const pool = bank.filter((q) => usable(q) && (errors ? openErrors(progress.attempts).has(q.id) && (id === 'todos' || q.lessonId === id) : kind === 'aula' ? q.lessonId === id : q.subjectId === id && (kind !== 'importadas' || !q.lessonId)))
    if (errors) return shuffle(pool).slice(0, 20)
    // Dificuldade crescente nas missões; chefe mistura tudo.
    return boss ? shuffle(pool).slice(0, 12) : shuffle(pool).sort((a, b) => a.difficulty - b.difficulty)
  }
  const back = errors ? 'revisao' : `disciplina/${subjectId}`
  if (boss && !bossReady(id, progress, bank).ready && state.answered === 0)
    return <Page title="Chefe selado"><a className="btn" href={`#/${back}`}>Cumprir as missões primeiro</a></Page>
  if (!state.deck.length) return <Page title="Sem desafios aqui"><a className="btn" href="#/mapa">Voltar ao mapa</a></Page>

  const total = state.deck.length
  const need = Math.ceil(total * 0.7)
  const over = state.i >= total
  const q = state.deck[Math.min(state.i, total - 1)]
  const title = boss ? `Guardião de ${subjectById(id)?.region}` : errors ? 'Caderno de erros' : lessonById(id)?.title ?? 'Treino'

  if (over) {
    const won = state.hits >= need && (!boss || state.lives > 0)
    return (
      <Page title={won ? 'Vitória' : 'Recuo estratégico'} kicker={title}>
        <section className="panel center">
          <div className="seal" aria-hidden="true">{won ? '✔' : '↺'}</div>
          <h2>{state.hits} de {state.answered} acertos</h2>
          <p>{won ? 'Domínio se confirma com o tempo: as questões voltam na revisão espaçada.' : 'Os erros já estão agendados para revisão. Releia a aula e volte mais forte.'}</p>
          <div className="row center">
            <button className="btn ghost" onClick={() => { setState({ deck: pick(), i: 0, lives: 3, hits: 0, answered: 0 }); setRound(round + 1) }}>Lutar de novo</button>
            {kind === 'aula' && <a className="btn ghost" href={`#/aula/${id}`}>Reler a aula</a>}
            <a className="btn" href={`#/${back}`}>{errors ? 'Voltar às revisões' : 'Voltar à região'}</a>
          </div>
        </section>
      </Page>
    )
  }

  return (
    <Page title={title} kicker={boss ? 'Combate de elite' : 'Batalha de cartas'} aside={boss ? <div className="lives" aria-label={`${state.lives} vidas`}>{'♥'.repeat(state.lives)}<i>{'♡'.repeat(3 - state.lives)}</i></div> : undefined}>
      <div className="hud">
        <span>Desafio {state.i + 1}/{total}</span>
        <Bar value={state.hits} max={need} label="Integridade do desafio rompida" />
        <span>{state.hits}/{need} para vencer</span>
      </div>
      <QuestionView
        key={`${round}-${q.id}`}
        q={q}
        nextLabel={state.i + 1 >= total || (boss && state.lives <= 0) ? 'Ver resultado' : 'Próxima carta'}
        onAnswer={(chosen, confidence, ms) => {
          answer({ question: q, chosen, confidence, ms, mode: 'batalha' })
          const ok = chosen === q.answer
          setState((s) => ({ ...s, answered: s.answered + 1, hits: s.hits + (ok ? 1 : 0), lives: s.lives - (ok ? 0 : 1) }))
        }}
        onNext={() => setState((s) => ({ ...s, i: boss && s.lives <= 0 ? s.deck.length : s.i + 1 }))}
      />
    </Page>
  )
}

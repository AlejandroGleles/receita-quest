import { useMemo, useRef, useState } from 'react'
import { shuffle } from '../domain/exam'
import type { Confidence, Question } from '../domain/types'

export const OriginBadge = ({ q }: { q: Question }) =>
  q.origin === 'original_ai'
    ? <span className="badge">Questão inédita (autoral, não é da FGV)</span>
    : <span className="badge gold">{q.origin === 'official_fgv' ? 'Oficial FGV' : 'Adaptada'} · {q.exam?.orgao} {q.exam?.ano} · <a href={q.exam?.url} target="_blank" rel="noreferrer">fonte</a></span>

/** Questão com confiança obrigatória, feedback e explicação de cada alternativa. */
export function QuestionView({ q, onAnswer, onNext, nextLabel }: {
  q: Question
  onAnswer: (chosen: number, confidence: Confidence, ms: number) => void
  onNext: () => void
  nextLabel: string
}) {
  const order = useMemo(() => shuffle([0, 1, 2, 3, 4]), [q.id])
  const start = useRef(Date.now())
  const [chosen, setChosen] = useState<number | null>(null)
  const [result, setResult] = useState(false)

  const confirm = (confidence: Confidence) => {
    if (chosen === null || result) return
    setResult(true)
    onAnswer(chosen, confidence, Date.now() - start.current)
  }
  const correct = chosen === q.answer

  return (
    <article className="question">
      <OriginBadge q={q} />
      <p className="stem pre">{q.stem}</p>
      <div role="radiogroup" aria-label="Alternativas" className="options">
        {order.map((idx, pos) => {
          const state = !result ? (chosen === idx ? 'sel' : '') : idx === q.answer ? 'right' : chosen === idx ? 'wrong' : ''
          return (
            <div key={idx}>
              <button type="button" role="radio" aria-checked={chosen === idx} disabled={result} className={`option ${state}`} onClick={() => setChosen(idx)}>
                <b>{'ABCDE'[pos]}</b><span>{q.options[idx]}</span>
              </button>
              {result && q.optionNotes[idx] && <p className="note">{idx === q.answer ? '✔ ' : '✘ '}{q.optionNotes[idx]}</p>}
            </div>
          )
        })}
      </div>
      {!result ? (
        <div className="confirm">
          <p>{chosen === null ? 'Escolha uma alternativa.' : 'Quão seguro você está? (a resposta é enviada ao escolher)'}</p>
          <div className="row">
            <button className="btn ghost" disabled={chosen === null} onClick={() => confirm('chute')}>Foi chute</button>
            <button className="btn ghost" disabled={chosen === null} onClick={() => confirm('duvida')}>Com dúvida</button>
            <button className="btn" disabled={chosen === null} onClick={() => confirm('certeza')}>Tenho certeza</button>
          </div>
        </div>
      ) : (
        <div className={`feedback ${correct ? 'ok' : 'bad'}`} role="status">
          <h3>{correct ? 'Golpe certeiro!' : 'O desafio resistiu.'}</h3>
          {q.explanation ? <p className="pre">{q.explanation}</p> : <p>Questão importada sem comentário: confira o gabarito na fonte.</p>}
          {q.trap && <p><strong>Armadilha:</strong> {q.trap}</p>}
          <button className="btn" autoFocus onClick={onNext}>{nextLabel}</button>
        </div>
      )}
    </article>
  )
}

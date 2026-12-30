import { useState } from 'react'
import { CARDS, lessonById, lessonsOf, SOURCES } from '../domain/content'
import { isUnlocked } from '../domain/game'
import { subjectById } from '../domain/syllabus'
import { Page, Prose } from '../ui/common'
import { useApp } from '../ui/state'

export function Flip({ front, back }: { front: string; back: string }) {
  const [open, setOpen] = useState(false)
  return (
    <button type="button" className={`card ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-pressed={open}>
      <span>{open ? back : front}</span><small>{open ? 'ver pergunta' : 'virar'}</small>
    </button>
  )
}

export function LessonScreen({ id }: { id: string }) {
  const { progress: p, update } = useApp()
  const l = lessonById(id)
  if (!l) return <Page title="Aula não encontrada"><a href="#/mapa">Voltar ao mapa</a></Page>
  if (!isUnlocked(lessonsOf(l.subjectId), l.id, p))
    return <Page title="Aula selada"><p>Pratique ao menos 3 questões da aula anterior, ou ative o modo livre nos Ajustes.</p><a className="btn" href={`#/disciplina/${l.subjectId}`}>Voltar</a></Page>
  const read = p.lessonsRead.includes(l.id)
  return (
    <Page title={l.title} kicker={`${subjectById(l.subjectId)?.name} · item ${l.topicCode} do edital`}>
      <article className="parchment">
        {l.verification === 'memoria' && <p className="banner">Conteúdo ainda não conferido em fonte oficial. Confirme normas e números nas referências ao final.</p>}
        {l.verification === 'parcial' && <p className="banner">Conferida apenas em parte: {l.checked}. O restante não foi conferido em fonte oficial.</p>}
        <h2>Objetivos</h2>
        <ul>{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
        {l.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2><Prose text={s.body} /></section>)}
        <section className="example"><h2>{l.example.title}</h2><Prose text={l.example.body} /></section>
        <h2>Armadilhas de prova</h2>
        <ul>{l.pitfalls.map((o) => <li key={o}>{o}</li>)}</ul>
        <h2>Resumo</h2>
        <ul>{l.summary.map((o) => <li key={o}>{o}</li>)}</ul>
        <h2>Cartas de conhecimento</h2>
        <div className="cards">{CARDS.filter((c) => c.lessonId === l.id).map((c) => <Flip key={c.id} front={c.front} back={c.back} />)}</div>
        <h2>Fontes</h2>
        <ul>{l.sourceIds.map((sid) => SOURCES.find((s) => s.id === sid && s.subjectId === l.subjectId)).filter(Boolean).map((s) => <li key={s!.id}><a href={s!.url} target="_blank" rel="noreferrer">{s!.title}</a></li>)}</ul>
        <p className="small">Revisão do texto em {l.reviewedAt.split('-').reverse().join('/')}. Material autoral produzido com IA.</p>
      </article>
      <div className="row end">
        <button className="btn ghost" disabled={read} onClick={() => update({ lessonsRead: [...p.lessonsRead, l.id] })}>{read ? 'Aula marcada como lida ✓' : 'Marcar como lida'}</button>
        <a className="btn" href={`#/batalha/aula/${l.id}`} onClick={() => { if (!read) update({ lessonsRead: [...p.lessonsRead, l.id] }) }}>Partir para a batalha ⚔</a>
      </div>
    </Page>
  )
}

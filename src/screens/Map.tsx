import { lessonsOf } from '../domain/content'
import { bossReady } from '../domain/game'
import { dayKey, lessonMastery } from '../domain/review'
import { SUBJECTS } from '../domain/syllabus'
import { Bar, Page } from '../ui/common'
import { useApp } from '../ui/state'

export function CampaignMap() {
  const { progress: p, bank } = useApp()
  const reviews = new Map(p.reviews.map((r) => [r.key, r]))
  const today = dayKey(new Date())
  return (
    <Page title="Mapa de Campanha" kicker="15 regiões, uma por disciplina do edital">
      {(['basico', 'especifico'] as const).map((m) => (
        <section key={m}>
          <h2 className="divider">{m === 'basico' ? 'Terras Básicas · peso 1' : 'Terras Específicas · peso 2'}</h2>
          <div className="grid regions">
            {SUBJECTS.filter((s) => s.module === m).map((s) => {
              const lessons = lessonsOf(s.id)
              const mastered = lessons.filter((l) => ['dominado', 'revisao'].includes(lessonMastery(bank.filter((q) => q.lessonId === l.id).map((q) => q.id), reviews, p.lessonsRead.includes(l.id), today))).length
              const ok = bossReady(s.id, p, bank)
              return (
                <a key={s.id} className={`region ${s.module}`} href={`#/disciplina/${s.id}`}>
                  <span className="kicker">{s.region}</span>
                  <h3>{s.name}</h3>
                  <p>{s.questions} questões na prova · {lessons.length} aulas</p>
                  <Bar value={ok.have} max={ok.need} label={`Força na região ${s.region}`} />
                  <p className="small">{mastered} aula(s) consolidada(s){ok.ready && lessons.length ? ' · Chefe disponível ⚔' : ''}</p>
                </a>
              )
            })}
          </div>
        </section>
      ))}
    </Page>
  )
}

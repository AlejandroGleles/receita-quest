import { LESSONS, lessonsOf } from '../domain/content'
import { computeXp, isUnlocked, levelFor, rankFor, studyStreak } from '../domain/game'
import { dueQueue } from '../domain/review'
import { SUBJECTS } from '../domain/syllabus'
import { Bar, Page } from '../ui/common'
import { useApp } from '../ui/state'

export function Home() {
  const { progress: p, bank } = useApp()
  const now = new Date()
  const xp = computeXp(p, LESSONS, bank, now)
  const lv = levelFor(xp)
  const due = dueQueue(p.reviews, now).length
  const [y, m, d] = p.settings.examDate.split('-').map(Number)
  const days = Math.ceil((new Date(y, m - 1, d).getTime() - now.getTime()) / 86_400_000)

  // Próximo passo: aula liberada ainda não praticada, na disciplina menos trabalhada (peso primeiro).
  const tried = new Set(p.attempts.map((a) => a.questionId))
  const next = SUBJECTS.map((s) => {
    const list = lessonsOf(s.id)
    const lesson = list.find((l) => isUnlocked(list, l.id, p) && bank.some((q) => q.lessonId === l.id && !tried.has(q.id)))
    const work = p.attempts.filter((a) => a.subjectId === s.id).length / (s.questions * s.weight)
    return { s, lesson, work }
  }).filter((x) => x.lesson).sort((a, b) => a.work - b.work)[0]

  return (
    <Page title="Quartel-General" kicker="Campanha do aspirante a Auditor-Fiscal">
      <section className="hero panel">
        <div className="seal" aria-hidden="true">{lv.level}</div>
        <div className="grow">
          <h2>{rankFor(lv.level)}</h2>
          <p>Nível {lv.level} · {xp} XP · {studyStreak(p, now)} dia(s) seguidos</p>
          <Bar value={lv.into} max={lv.span} label="Progresso para o próximo nível" />
        </div>
        <div className="countdown"><strong>{Math.max(0, days)}</strong><span>dias até a prova ({`${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`})</span></div>
      </section>
      <div className="grid two">
        <section className="panel quest">
          <p className="kicker">Missão principal</p>
          {next?.lesson ? (
            <>
              <h2>{next.lesson.title}</h2>
              <p>{next.s.name} · {next.s.region}</p>
              <a className="btn" href={`#/aula/${next.lesson.id}`}>Continuar campanha</a>
            </>
          ) : (
            <><h2>Todas as aulas disponíveis foram praticadas</h2><p>Mantenha a retenção com revisões e simulados.</p><a className="btn" href="#/revisao">Revisar</a></>
          )}
        </section>
        <section className="panel">
          <p className="kicker">Missões secundárias</p>
          <ul className="list">
            <li><a href="#/revisao">Revisões vencidas</a><b>{due}</b></li>
            {!p.exams.some((e) => e.kind === 'diagnostico') && <li><a href="#/simulados">Fazer o diagnóstico inicial</a><b>!</b></li>}
            <li><a href="#/mapa">Explorar o mapa das 15 regiões</a><b>›</b></li>
            <li><a href="#/discursivas">Treinar discursiva</a><b>{p.essays.length}</b></li>
          </ul>
        </section>
      </div>
    </Page>
  )
}

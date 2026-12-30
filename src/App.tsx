import { useEffect } from 'react'
import { dueQueue } from './domain/review'
import { BattleScreen } from './screens/Battle'
import { CollectionScreen } from './screens/Collection'
import { EssaysScreen } from './screens/Essays'
import { ExamsScreen } from './screens/Exams'
import { Home } from './screens/Home'
import { LessonScreen } from './screens/Lesson'
import { LibraryScreen } from './screens/Library'
import { CampaignMap } from './screens/Map'
import { PerformanceScreen } from './screens/Performance'
import { ReviewScreen } from './screens/Review'
import { SettingsScreen } from './screens/Settings'
import { SubjectScreen } from './screens/Subject'
import { useRoute } from './ui/common'
import { ProgressProvider, useApp } from './ui/state'

const NAV = [
  ['', 'Início'], ['mapa', 'Mapa'], ['revisao', 'Revisões'], ['simulados', 'Provas'], ['discursivas', 'Discursivas'],
  ['inventario', 'Inventário'], ['desempenho', 'Desempenho'], ['biblioteca', 'Biblioteca'], ['ajustes', 'Ajustes'],
]

function Shell() {
  const [page = '', a = '', b = ''] = useRoute()
  const { progress } = useApp()
  const due = dueQueue(progress.reviews, new Date()).length
  useEffect(() => {
    document.documentElement.style.fontSize = `${progress.settings.fontScale * 100}%`
    document.documentElement.classList.toggle('calm', progress.settings.reducedMotion)
  }, [progress.settings])

  const screen = () => {
    switch (page) {
      case 'mapa': return <CampaignMap />
      case 'disciplina': return <SubjectScreen id={a} />
      case 'aula': return <LessonScreen key={a} id={a} />
      case 'batalha': return <BattleScreen key={`${a}-${b}`} kind={a} id={b} />
      case 'revisao': return <ReviewScreen />
      case 'simulados': return <ExamsScreen />
      case 'discursivas': return <EssaysScreen id={a} />
      case 'inventario': return <CollectionScreen />
      case 'desempenho': return <PerformanceScreen />
      case 'biblioteca': return <LibraryScreen />
      case 'ajustes': return <SettingsScreen />
      default: return <Home />
    }
  }
  return (
    <div className="shell">
      <nav aria-label="Principal">
        <a className="brand" href="#/">Receita<span>Quest</span></a>
        {NAV.map(([path, label]) => (
          <a key={path} href={`#/${path}`} aria-current={page === path ? 'page' : undefined}>
            {label}{path === 'revisao' && due > 0 && <b>{due}</b>}
          </a>
        ))}
      </nav>
      {screen()}
    </div>
  )
}

export default function App() {
  return <ProgressProvider><Shell /></ProgressProvider>
}

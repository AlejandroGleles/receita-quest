import { SOURCES } from '../domain/content'
import { subjectById } from '../domain/syllabus'
import { FGV_CORPUS, OFFICIAL } from '../data/fgv'
import { Page } from '../ui/common'

export function LibraryScreen() {
  const link = (url: string, title: string) => <a href={url} target="_blank" rel="noreferrer">{title}</a>
  return (
    <Page title="Biblioteca" kicker="Fontes, normas e provas">
      {!navigator.onLine && <p className="banner">Você está offline: os links externos precisam de conexão.</p>}
      <section className="panel">
        <h2>Concurso</h2>
        <ul>{OFFICIAL.map((s) => <li key={s.url}>{link(s.url, s.title)}</li>)}</ul>
      </section>
      <section className="panel">
        <h2>Provas FGV para pesquisa</h2>
        <p className="small">Catálogo de páginas oficiais. As questões dessas provas ainda não estão importadas no banco; importe-as em Ajustes quando tiver o caderno e o gabarito definitivo.</p>
        <table>
          <thead><tr><th>Concurso</th><th>Aproveitamento</th><th>Situação</th></tr></thead>
          <tbody>{FGV_CORPUS.map((s) => <tr key={s.url}><td>{link(s.url, s.title)}</td><td>{s.use}</td><td>Catalogada, não importada</td></tr>)}</tbody>
        </table>
      </section>
      <section className="panel">
        <h2>Normas e referências das aulas</h2>
        <ul>{SOURCES.map((s) => <li key={s.subjectId + s.id}>{link(s.url, s.title)} <small>— {subjectById(s.subjectId)?.name}</small></li>)}</ul>
      </section>
    </Page>
  )
}

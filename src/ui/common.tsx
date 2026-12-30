import { useEffect, useState, type ReactNode } from 'react'

export const useRoute = () => {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => { setHash(location.hash); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
}
export const go = (path: string) => { location.hash = '/' + path }

export const Bar = ({ value, max, label }: { value: number; max: number; label: string }) => (
  <div className="bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <span style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
  </div>
)
export const Page = ({ title, kicker, children, aside }: { title: string; kicker?: string; children: ReactNode; aside?: ReactNode }) => (
  <main className="page" id="conteudo">
    <header className="page-head">
      <div>
        {kicker && <p className="kicker">{kicker}</p>}
        <h1>{title}</h1>
      </div>
      {aside}
    </header>
    {children}
  </main>
)
/** Texto com parágrafos e listas "- ". */
export const Prose = ({ text }: { text: string }) => (
  <>
    {text.split(/\n\s*\n/).map((block, i) => {
      const lines = block.split('\n')
      if (lines.every((l) => l.startsWith('- '))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>
      return <p key={i} className="pre">{block}</p>
    })}
  </>
)
export const clock = (s: number) =>
  `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

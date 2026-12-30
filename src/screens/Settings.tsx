import { useState, type ChangeEvent } from 'react'
import { MAX_IMPORT_BYTES, parseBackup, parseQuestions, serialize } from '../domain/backup'
import { emptyProgress, type Progress } from '../domain/types'
import { Page } from '../ui/common'
import { useApp } from '../ui/state'
import { ImportExam } from './ImportExam'

export function SettingsScreen() {
  const { progress: p, update, replace } = useApp()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<{ label: string; data: Progress } | null>(null)
  const set = (patch: Partial<Progress['settings']>) => update({ settings: { ...p.settings, ...patch } })

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([serialize(p)], { type: 'application/json' }))
    a.download = `receita-quest-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setMessage('Backup exportado.')
  }
  const read = (handle: (text: string) => void) => async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    try {
      if (file.size > MAX_IMPORT_BYTES) throw new Error('Arquivo grande demais (máximo 10 MB).')
      handle(await file.text())
    } catch (err) { setMessage((err as Error).message) }
    input.value = ''
  }

  return (
    <Page title="Ajustes" kicker="Preferências, backup e dados">
      {message && <p className="banner" role="status">{message}</p>}
      <section className="panel">
        <h2>Jogo e leitura</h2>
        <label className="check"><input type="checkbox" checked={p.settings.freeMode} onChange={(e) => set({ freeMode: e.target.checked })} /> Modo livre (libera todas as aulas e chefes)</label>
        <label className="check"><input type="checkbox" checked={p.settings.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.checked })} /> Reduzir movimento</label>
        <label>Tamanho do texto: {Math.round(p.settings.fontScale * 100)}%
          <input type="range" min={0.9} max={1.4} step={0.05} value={p.settings.fontScale} onChange={(e) => set({ fontScale: Number(e.target.value) })} /></label>
        <label>Data da prova (atualize se houver retificação)
          <input type="date" value={p.settings.examDate} onChange={(e) => e.target.value && set({ examDate: e.target.value })} /></label>
      </section>
      <section className="panel">
        <h2>Backup</h2>
        <p>O progresso fica apenas neste navegador. Exporte com frequência.</p>
        <button className="btn" onClick={download}>Exportar backup (JSON)</button>
        <label>Restaurar backup<input type="file" accept=".json,application/json" onChange={read((t) => { setMessage(''); setPending({ label: 'Substituir todo o progresso atual pelo backup?', data: parseBackup(t) }) })} /></label>
        <button className="btn ghost" onClick={() => setPending({ label: 'Apagar todo o progresso deste navegador?', data: emptyProgress() })}>Zerar progresso</button>
        {pending && (
          <div className="banner warn">
            <p>{pending.label}</p>
            <div className="row">
              <button className="btn" onClick={() => replace(pending.data).then(() => { setPending(null); setMessage('Feito.') }).catch(() => setMessage('Falhou: nada foi alterado.'))}>Confirmar</button>
              <button className="btn ghost" onClick={() => setPending(null)}>Cancelar</button>
            </div>
          </div>
        )}
      </section>
      <ImportExam />
      <section className="panel">
        <h2>Importar questões por arquivo JSON</h2>
        <p>Lista JSON com <code>id, subjectId, origin ("official_fgv" ou "adapted"), stem, options (5), answer (0–4), exam {'{'}banca, orgao, cargo, ano, url{'}'}</code>. Use o gabarito definitivo; marque <code>annulled: true</code> nas anuladas. Opcional: <code>explanation</code>, <code>lessonId</code>, <code>difficulty</code>.</p>
        <label>Arquivo de questões<input type="file" accept=".json,application/json" onChange={read((t) => {
          const list = parseQuestions(JSON.parse(t))
          const map = new Map([...p.imported, ...list].map((q) => [q.id, q]))
          update({ imported: [...map.values()] })
          setMessage(`${list.length} questão(ões) importada(s).`)
        })} /></label>
        <p className="small">{p.imported.length} questão(ões) importada(s) neste dispositivo.</p>
      </section>
    </Page>
  )
}

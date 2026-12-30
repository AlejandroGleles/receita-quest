import { DEFAULT_SETTINGS, emptyProgress, type Attempt, type EssayAttempt, type ExamResult, type Progress, type ReviewState } from '../domain/types'

export const DB_NAME = 'receita-quest'
/** Migrações só ACRESCENTAM; nunca apagar stores com progresso. */
const MIGRATIONS: ((db: IDBDatabase) => void)[] = [
  (db) => {
    db.createObjectStore('attempts', { keyPath: 'id' })
    db.createObjectStore('reviews', { keyPath: 'key' })
    db.createObjectStore('exams', { keyPath: 'id' })
    db.createObjectStore('essays', { keyPath: 'id' })
    db.createObjectStore('kv')
  },
]
const LISTS = ['attempts', 'reviews', 'exams', 'essays'] as const
const ALL = [...LISTS, 'kv']

export function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, MIGRATIONS.length)
    req.onupgradeneeded = (e) => MIGRATIONS.slice(e.oldVersion).forEach((m) => m(req.result))
    req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); resolve(req.result) }
    req.onerror = () => reject(req.error)
  })
}
const done = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
const get = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error) })

export async function loadProgress(db: IDBDatabase): Promise<Progress> {
  const tx = db.transaction(ALL)
  const [attempts, reviews, exams, essays, lessonsRead, settings, imported] = await Promise.all([
    get<Attempt[]>(tx.objectStore('attempts').getAll()),
    get<ReviewState[]>(tx.objectStore('reviews').getAll()),
    get<ExamResult[]>(tx.objectStore('exams').getAll()),
    get<EssayAttempt[]>(tx.objectStore('essays').getAll()),
    get(tx.objectStore('kv').get('lessonsRead')),
    get(tx.objectStore('kv').get('settings')),
    get(tx.objectStore('kv').get('imported')),
  ])
  const base = emptyProgress()
  return { attempts, reviews, exams, essays, lessonsRead: lessonsRead ?? [], settings: { ...DEFAULT_SETTINGS, ...settings }, imported: imported ?? base.imported }
}

export interface Patch {
  attempts?: Attempt[]; reviews?: ReviewState[]; exams?: ExamResult[]; essays?: EssayAttempt[]
  lessonsRead?: string[]; settings?: Progress['settings']; imported?: Progress['imported']
}
/** Grava o lote inteiro em uma única transação. */
export async function save(db: IDBDatabase, patch: Patch) {
  const tx = db.transaction(ALL, 'readwrite')
  for (const name of LISTS) for (const item of patch[name] ?? []) tx.objectStore(name).put(item)
  for (const key of ['lessonsRead', 'settings', 'imported'] as const) if (patch[key] !== undefined) tx.objectStore('kv').put(patch[key], key)
  await done(tx)
}
/** Substitui todo o progresso (restauração/zeramento) de forma atômica. */
export async function replaceAll(db: IDBDatabase, p: Progress) {
  const tx = db.transaction(ALL, 'readwrite')
  for (const name of ALL) tx.objectStore(name).clear()
  for (const name of LISTS) for (const item of p[name]) tx.objectStore(name).put(item)
  for (const key of ['lessonsRead', 'settings', 'imported'] as const) tx.objectStore('kv').put(p[key], key)
  await done(tx)
}

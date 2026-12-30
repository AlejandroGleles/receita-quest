/** Leitura do texto copiado de um caderno de prova FGV e do respectivo gabarito. */
export interface ParsedQuestion { number: number; stem: string; options: string[] }
export interface ParseResult { questions: ParsedQuestion[]; skipped: number[] }

const START = /^\s*(?:quest[ãa]o\s+)?(\d{1,3})\s*[.)]?\s*$/i
const OPTION = /^\s*\(([A-E])\)\s*(.*)$/

const clean = (lines: string[]) =>
  lines.join('\n').replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2').replace(/([^\n.:;?!])\n(?!\s*(?:[IVX]+[.)\-–]|[-•(]))/g, '$1 ').replace(/[ \t]+/g, ' ').trim()

export function parseExamText(text: string): ParseResult {
  const questions: ParsedQuestion[] = []
  const skipped: number[] = []
  let number = 0
  let stem: string[] = []
  let options: string[][] = []
  const flush = () => {
    if (!number) return
    const opts = options.map(clean)
    const body = clean(stem)
    if (body && opts.length === 5 && opts.every(Boolean)) questions.push({ number, stem: body, options: opts })
    else skipped.push(number)
  }
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const start = START.exec(line)
    const n = start ? Number(start[1]) : 0
    // Um número isolado só abre questão se continuar a sequência (números de página ficam de fora).
    if (n && (number === 0 || n === number + 1)) {
      flush(); number = n; stem = []; options = []
      continue
    }
    if (!number) continue
    // Número solto depois de uma alternativa já preenchida é rodapé de página.
    if (start && options.length && options[options.length - 1].join('').trim()) continue
    const opt = OPTION.exec(line)
    if (opt && opt[1] === 'ABCDE'[options.length]) options.push([opt[2]])
    else if (options.length) options[options.length - 1].push(line)
    else stem.push(line)
  }
  flush()
  return { questions, skipped }
}

export type Key = number | 'anulada'
const toKey = (s: string): Key => (/^[A-E]$/i.test(s) ? 'ABCDE'.indexOf(s.toUpperCase()) : 'anulada')

/** Aceita "1 A", "1-A", "01. A" ou a tabela da FGV (uma linha de números seguida de uma linha de letras). */
export function parseAnswerKey(text: string): Map<number, Key> {
  const map = new Map<number, Key>()
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean)
  const used = new Set<number>()
  lines.forEach((line, i) => {
    const numbers = line.split(/\s+/)
    const letters = lines[i + 1]?.split(/\s+/) ?? []
    if (numbers.length > 1 && numbers.every((x) => /^\d{1,3}$/.test(x)) && letters.length === numbers.length && letters.every((x) => /^([A-E]|\*|X|anulada)$/i.test(x))) {
      numbers.forEach((n, j) => map.set(Number(n), toKey(letters[j])))
      used.add(i).add(i + 1)
    }
  })
  lines.forEach((line, i) => {
    if (used.has(i)) return
    for (const m of line.matchAll(/(?<![\d\p{L}])(\d{1,3})\s*[-–.:)]?\s*(anulada|[A-E]|\*|X)(?![\p{L}\d])/giu)) map.set(Number(m[1]), toKey(m[2]))
  })
  return map
}

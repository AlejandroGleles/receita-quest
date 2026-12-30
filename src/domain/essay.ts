export const CHARS_PER_LINE = 75
/** Estima linhas manuscritas: quebra por palavra em 75 caracteres. */
export function countLines(text: string) {
  if (!text.trim()) return 0
  return text.trimEnd().split('\n').reduce((total, paragraph) => {
    let lines = 1
    let width = 0
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = width ? width + 1 + word.length : word.length
      if (next > CHARS_PER_LINE && width) { lines++; width = word.length } else width = next
    }
    return total + lines
  }, 0)
}
export interface EssayPrompt {
  id: string; subjectId: 'dtri' | 'adua'; title: string; statement: string
  criteria: { id: string; text: string; points: number }[]; model: string
}
/** Estimativa pedagógica: soma dos critérios marcados; fora de 20–30 linhas perde 20%. */
export function estimateEssay(prompt: EssayPrompt, checked: string[], lines: number) {
  const raw = prompt.criteria.filter((c) => checked.includes(c.id)).reduce((n, c) => n + c.points, 0)
  if (!lines) return 0
  return Math.round(lines >= 20 && lines <= 30 ? raw : raw * 0.8)
}

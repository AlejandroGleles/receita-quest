import { describe, expect, it } from 'vitest'
import { parseAnswerKey, parseExamText } from '../src/domain/official'

// Texto fictício, apenas para testar o formato.
const TEXT = `CADERNO DE TESTE
1
Primeiro enunciado fictício que conti-
nua na linha seguinte.
(A) um
(B) dois
(C) três
(D) quatro
(E) cinco
7
2
Segundo enunciado fictício.
(A) a
(B) b
(C) c
(D) d
(E) e
3
Questão quebrada.
(A) só uma`

describe('importador de prova', () => {
  it('separa questões, junta hifenização e ignora número de página', () => {
    const r = parseExamText(TEXT)
    expect(r.questions.map((q) => q.number)).toEqual([1, 2])
    expect(r.questions[0].stem).toBe('Primeiro enunciado fictício que continua na linha seguinte.')
    expect(r.questions[0].options[4]).toBe('cinco')
    expect(r.skipped).toEqual([3])
  })
  it('lê gabarito em pares', () => {
    const k = parseAnswerKey('1 - A\n2. e 3) * 4 Anulada')
    expect([k.get(1), k.get(2), k.get(3), k.get(4)]).toEqual([0, 4, 'anulada', 'anulada'])
  })
  it('lê gabarito em tabela', () => {
    const k = parseAnswerKey('1 2 3\nB * D')
    expect([...k]).toEqual([[1, 1], [2, 'anulada'], [3, 3]])
  })
})

import { RAW } from '../data/syllabus.raw'

export interface Subject { id: string; name: string; module: 'basico' | 'especifico'; questions: number; weight: 1 | 2; region: string }
const s = (id: string, name: string, module: Subject['module'], questions: number, region: string): Subject =>
  ({ id, name, module, questions, weight: module === 'basico' ? 1 : 2, region })

export const SUBJECTS: Subject[] = [
  s('port', 'Língua Portuguesa', 'basico', 10, 'Bosque das Palavras'),
  s('ing', 'Língua Inglesa', 'basico', 6, 'Porto Estrangeiro'),
  s('rlm', 'Raciocínio Lógico-Matemático e Estatística', 'basico', 6, 'Labirinto dos Números'),
  s('dcon', 'Direito Constitucional', 'basico', 8, 'Torre da Carta Magna'),
  s('dadm', 'Direito Administrativo', 'basico', 8, 'Palácio dos Atos'),
  s('eco', 'Economia e Finanças Públicas', 'basico', 6, 'Mercado das Trocas'),
  s('adm', 'Administração Geral e Pública', 'basico', 6, 'Cidadela da Gestão'),
  s('dados', 'Fluência em Dados', 'basico', 10, 'Observatório dos Dados'),
  s('cont', 'Contabilidade Geral e Avançada', 'especifico', 12, 'Cofres do Patrimônio'),
  s('aud', 'Auditoria', 'especifico', 10, 'Arquivo das Evidências'),
  s('dtri', 'Direito Tributário', 'especifico', 12, 'Fortaleza do Crédito'),
  s('prev', 'Direito Previdenciário', 'especifico', 10, 'Santuário da Seguridade'),
  s('leg', 'Legislação Tributária', 'especifico', 12, 'Fornalha dos Impostos'),
  s('comex', 'Comércio Internacional', 'especifico', 12, 'Rota dos Continentes'),
  s('adua', 'Legislação Aduaneira', 'especifico', 12, 'Muralha da Fronteira'),
]
export const subjectById = (id: string) => SUBJECTS.find((x) => x.id === id)

export interface Topic { subjectId: string; code: string; label: string; title: string; parent: string | null; depth: number }
export const TOPICS: Topic[] = SUBJECTS.flatMap(({ id }) =>
  RAW[id].split('\n').map((line) => {
    const i = line.indexOf(' ')
    const code = line.slice(0, i)
    const label = code.replace(/~\d+$/, '')
    const parts = label.split('.')
    return {
      subjectId: id, code, label, title: line.slice(i + 1), depth: parts.length - 1,
      parent: parts.length > 1 ? parts.slice(0, -1).join('.') : null,
    }
  }),
)
export const topicsOf = (subjectId: string) => TOPICS.filter((t) => t.subjectId === subjectId)
/** Um tópico é coberto por uma aula quando é o da aula ou um descendente dele. */
export const isUnder = (code: string, ancestor: string) => code === ancestor || code.startsWith(ancestor + '.')

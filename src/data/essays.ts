import type { EssayPrompt } from '../domain/essay'

const c = (id: string, text: string, points: number) => ({ id, text, points })
const form = [c('estrutura', 'Delimitei o problema na abertura e encerrei com conclusão direta.', 4), c('clareza', 'Texto claro, coeso, sem repetição e com norma-padrão.', 4)]

/** Propostas autorais (não são da FGV). Critérios somam 30 pontos. */
export const ESSAY_PROMPTS: EssayPrompt[] = [
  {
    id: 'dtri-lancamento', subjectId: 'dtri', title: 'Lançamento e constituição do crédito',
    statement: 'Uma empresa declarou um tributo sujeito a lançamento por homologação e pagou parte do valor. Explique, em 20 a 30 linhas: (a) como se constitui o crédito nessa modalidade; (b) a diferença para o lançamento de ofício; (c) o que o Fisco pode fazer quanto à diferença apurada.',
    criteria: [
      c('conceito', 'Conceituei lançamento como procedimento administrativo privativo da autoridade (art. 142 do CTN).', 6),
      c('homolog', 'Expliquei o lançamento por homologação (art. 150): pagamento antecipado sem prévio exame.', 6),
      c('declaracao', 'Indiquei que a declaração do débito constitui o crédito quanto ao valor declarado (Súmula 436 do STJ).', 5),
      c('oficio', 'Distingui o lançamento de ofício (art. 149) e sua aplicação à diferença não declarada, observada a decadência.', 5),
      ...form,
    ],
    model: 'O lançamento é o procedimento administrativo, privativo da autoridade fiscal, que verifica o fato gerador, determina a matéria tributável, calcula o tributo, identifica o sujeito passivo e, se for o caso, propõe a penalidade (art. 142 do CTN).\n\nNos tributos sujeitos a lançamento por homologação, a lei atribui ao sujeito passivo o dever de antecipar o pagamento sem prévio exame da autoridade, que depois o homologa, expressa ou tacitamente (art. 150 do CTN). Segundo a Súmula 436 do STJ, a entrega de declaração reconhecendo o débito constitui o crédito, dispensada outra providência do Fisco. Assim, o valor declarado e não pago pode ser diretamente inscrito em dívida ativa e cobrado.\n\nJá a diferença não declarada precisa ser constituída por lançamento de ofício (art. 149), em que a própria autoridade apura o tributo e notifica o sujeito passivo, assegurada a impugnação. O Fisco deve respeitar o prazo decadencial: em regra, cinco anos contados do fato gerador quando há pagamento parcial (art. 150, § 4º), ou do primeiro dia do exercício seguinte quando não há pagamento ou há dolo, fraude ou simulação (art. 173, I).\n\nPortanto, a empresa pode ter a parcela declarada cobrada de imediato, enquanto a parcela omitida depende de lançamento de ofício dentro do prazo legal.',
  },
  {
    id: 'dtri-suspensao', subjectId: 'dtri', title: 'Suspensão, extinção e exclusão do crédito',
    statement: 'Diferencie suspensão da exigibilidade, extinção e exclusão do crédito tributário, dando duas hipóteses de cada e indicando o efeito sobre a obtenção de certidão. Use de 20 a 30 linhas.',
    criteria: [
      c('susp', 'Suspensão: impede a cobrança sem extinguir; citei hipóteses do art. 151 (moratória, depósito integral, recursos, liminar, parcelamento).', 7),
      c('ext', 'Extinção: desaparece o crédito; citei hipóteses do art. 156 (pagamento, compensação, decadência, prescrição etc.).', 6),
      c('exc', 'Exclusão: isenção e anistia (art. 175), sem dispensar obrigações acessórias.', 6),
      c('cert', 'Relacionei exigibilidade suspensa à certidão positiva com efeitos de negativa (art. 206).', 3),
      ...form,
    ],
    model: 'Suspensão, extinção e exclusão são institutos distintos previstos no CTN. Na suspensão da exigibilidade, o crédito continua existindo, mas o Fisco fica impedido de cobrá-lo enquanto perdurar a causa. São exemplos, no art. 151, a moratória, o depósito do montante integral, as reclamações e recursos administrativos, a concessão de liminar e o parcelamento.\n\nNa extinção, o crédito deixa de existir. O art. 156 relaciona, entre outras hipóteses, o pagamento, a compensação, a transação, a remissão, a decadência e a prescrição.\n\nA exclusão, tratada no art. 175, impede que o crédito seja constituído ou exigido em razão de isenção ou anistia. A primeira alcança o tributo, e a segunda, as penalidades. Em nenhum caso fica dispensado o cumprimento das obrigações acessórias.\n\nQuanto à regularidade fiscal, o contribuinte com crédito de exigibilidade suspensa tem direito à certidão positiva com efeitos de negativa (art. 206). O mesmo vale para créditos não vencidos ou em execução garantida por penhora. Extinto o crédito, ele deixa de constar como pendência, ao passo que a exclusão dispensa a própria exigência da parcela isenta ou anistiada.\n\nEm síntese, a suspensão apenas paralisa a cobrança, a extinção encerra o vínculo quanto ao crédito e a exclusão afasta a exigência por força de benefício legal.',
  },
  {
    id: 'adua-despacho', subjectId: 'adua', title: 'Despacho de importação e conferência',
    statement: 'Explique, em 20 a 30 linhas, a finalidade do despacho aduaneiro de importação, suas etapas principais, o papel dos canais de conferência e o significado do desembaraço.',
    criteria: [
      c('fim', 'Defini o despacho como verificação da exatidão dos dados declarados em relação à mercadoria, documentos e legislação.', 6),
      c('etapas', 'Descrevi registro da declaração, parametrização, conferência e desembaraço.', 6),
      c('canais', 'Expliquei os canais verde, amarelo, vermelho e cinza.', 6),
      c('desemb', 'Indiquei que o desembaraço encerra a conferência sem impedir revisão posterior.', 4),
      ...form,
    ],
    model: 'O despacho aduaneiro de importação é o procedimento pelo qual se verifica a exatidão dos dados declarados pelo importador em relação à mercadoria, aos documentos apresentados e à legislação, com vistas ao desembaraço. A ele se submete, em regra, toda mercadoria procedente do exterior, haja ou não tributo a pagar.\n\nO procedimento se inicia com o registro da declaração no sistema de comércio exterior, hoje em transição para a Declaração Única de Importação no Portal Único. Em seguida, a declaração é parametrizada em canais de conferência, segundo critérios de gerenciamento de riscos.\n\nNo canal verde, a mercadoria é desembaraçada automaticamente. No amarelo, realiza-se o exame documental. No vermelho, além dos documentos, há verificação física da mercadoria. No cinza, soma-se procedimento especial para apurar indícios de fraude, inclusive quanto ao preço declarado.\n\nConcluída a conferência sem pendências, ocorre o desembaraço, ato que registra o encerramento dessa fase e autoriza a entrega da mercadoria ao importador, cumpridas as demais exigências.\n\nO desembaraço, contudo, não impede a fiscalização posterior: dentro do prazo decadencial, a administração pode realizar a revisão aduaneira e a auditoria pós-despacho, exigindo diferenças de tributos e aplicando penalidades. Assim, o sistema concilia fluidez do comércio com controle fiscal.',
  },
  {
    id: 'adua-perdimento', subjectId: 'adua', title: 'Pena de perdimento',
    statement: 'Disserte, em 20 a 30 linhas, sobre a pena de perdimento de mercadorias: natureza, fundamento na ideia de dano ao Erário, dois exemplos de hipóteses e garantias do processo.',
    criteria: [
      c('nat', 'Expliquei que é sanção que transfere o bem à União, distinta da multa e do tributo.', 6),
      c('dano', 'Relacionei as infrações ao conceito de dano ao Erário (Decreto-Lei 1.455/1976 e Decreto-Lei 37/1966).', 6),
      c('hip', 'Dei dois exemplos corretos (ex.: ocultação do real adquirente; abandono; documento falso).', 6),
      c('gar', 'Destaquei auto de infração, contraditório e ampla defesa.', 4),
      ...form,
    ],
    model: 'A pena de perdimento é a sanção aduaneira pela qual o bem, o veículo ou a moeda passa ao domínio da União em razão de infração grave. Não se confunde com o tributo, que decorre de fato lícito, nem com a multa, que impõe pagamento em dinheiro.\n\nSeu fundamento está na proteção do controle aduaneiro. O Decreto-Lei 37/1966 e o Decreto-Lei 1.455/1976 descrevem condutas consideradas dano ao Erário, para as quais a lei comina o perdimento, hipóteses consolidadas no Regulamento Aduaneiro.\n\nEntre os exemplos estão a mercadoria estrangeira cujo verdadeiro comprador ou responsável pela operação é ocultado mediante fraude ou simulação, inclusive por interposição fraudulenta de terceiros, e a mercadoria importada com documento falsificado ou adulterado necessário ao desembaraço. Também se considera dano ao Erário o abandono em certas condições. Quando a mercadoria não é localizada ou já foi consumida, a lei prevê multa equivalente ao seu valor.\n\nA aplicação da sanção exige processo administrativo, iniciado por auto de infração com a descrição dos fatos e apreensão dos bens. O interessado deve ser intimado para se defender, em respeito ao contraditório e à ampla defesa, e a decisão precisa ser motivada.\n\nPortanto, o perdimento é medida severa, legítima quando há tipificação legal, prova da infração e observância do devido processo.',
  },
]

"""Legislação Tributária: item 10.3.3."""
from lib import L, q, append

S = [("lc123", "Lei Complementar nº 123/2006", "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm", "norma")]

append("leg", S, [
L("10.3.3", "Simples: base de cálculo, anexos e alíquotas", ["Delimitar a receita bruta", "Escolher o anexo e calcular a alíquota efetiva"],
 [("A base: receita bruta do mês", "É o produto da venda de bens e serviços nas operações de conta própria, o preço dos serviços e o resultado nas operações em conta alheia. Saem as vendas canceladas e os descontos incondicionais (art. 3º, § 1º). Pode-se tributar por competência ou por caixa, opção que vale para o ano inteiro."),
  ("Dois números diferentes", "A receita do mês é a base sobre a qual se aplica o percentual. A RBT12, receita bruta acumulada nos 12 meses anteriores, serve para escolher a faixa e calcular a alíquota. No início de atividade, proporcionaliza-se: a média mensal multiplicada por 12."),
  ("Os cinco anexos", "I: comércio (começa em 4%). II: indústria (4,5%). III: serviços e locação de bens móveis (6%). IV: serviços como construção, vigilância, limpeza e advocacia (4,5%), com a contribuição patronal paga por fora. V: serviços intelectuais e técnicos (15,5%). Cada anexo tem seis faixas: até 180 mil, 360 mil, 720 mil, 1,8 milhão, 3,6 milhões e 4,8 milhões."),
  ("Fator r", "Para certas atividades, compara-se a folha de salários (com pró-labore e encargos) dos 12 meses com a receita do mesmo período. Razão igual ou superior a 28%: Anexo III. Inferior: Anexo V. Gerar folha pode reduzir a carga."),
  ("Fórmula, segregação e sublimite", "Alíquota efetiva = (RBT12 × nominal − parcela a deduzir) ÷ RBT12. Receitas com substituição tributária, tributação monofásica ou exportação são separadas, e o percentual do tributo já pago ou imune é retirado. Acima do sublimite de R$ 3,6 milhões, ICMS e ISS são apurados fora do Simples.")],
 "Serviço sujeito ao fator r, RBT12 de R$ 600.000, folha de R$ 180.000 (30%). Anexo III, 3ª faixa (13,5%, dedução R$ 17.640): (81.000 − 17.640) ÷ 600.000 = 10,56%. Se a folha fosse R$ 100.000 (16,7%), iria ao Anexo V (19,5%, dedução R$ 9.900): 17,85%.",
 ["A faixa usa a RBT12, não a receita do mês.", "Fator r ≥ 28% leva ao anexo III.", "Anexo IV não inclui a contribuição patronal."],
 ["Receita bruta menos cancelamentos e descontos incondicionais.", "Alíquota efetiva pela fórmula.", "Segregar ST, monofásicos e exportação."],
 ["lc123"],
 [("O que é RBT12?", "Receita bruta dos 12 meses anteriores ao período de apuração."),
  ("O que sai da receita bruta?", "Vendas canceladas e descontos incondicionais."),
  ("Fórmula da alíquota efetiva?", "(RBT12 × nominal − dedução) ÷ RBT12."),
  ("Corte do fator r?", "28%: igual ou acima, anexo III; abaixo, anexo V."),
  ("Qual anexo paga a contribuição patronal por fora?", "O anexo IV.")],
 [q(1, "No Simples, a faixa de tributação é definida pela receita bruta", "dos doze meses anteriores.", "Correta.",
    ["apenas do mês de apuração. :: É a base, não a faixa.", "do ano-calendário seguinte. :: Não é conhecida.", "do trimestre já encerrado. :: Não se usa trimestre.", "prevista no contrato social. :: Irrelevante."], "Art. 18, § 1º.", "Trocar base e faixa."),
  q(2, "Comércio com RBT12 de R$ 600.000, alíquota de 9,5% e dedução de R$ 13.860 tem efetiva de", "7,19% sobre a receita.", "Correta.",
    ["9,50% sobre a receita. :: É a nominal.", "2,31% sobre a receita. :: É só a dedução.", "11,81% sobre a receita. :: Somou a dedução.", "5,32% sobre a receita. :: Outra faixa."], "(57.000 − 13.860) ÷ 600.000.", "Usar a nominal."),
  q(2, "Empresa sujeita ao fator r, com folha de 25% da receita, é tributada pelo", "anexo V da lei.", "Correta.",
    ["anexo III da lei. :: Exige ao menos 28%.", "anexo IV da lei. :: Outras atividades.", "anexo II da lei. :: É de indústria.", "anexo I da lei. :: É de comércio."], "25% < 28%.", "Inverter."),
  q(3, "A receita de revenda de produto monofásico, no Simples, deve ser", "segregada das demais.", "Correta.",
    ["excluída da receita bruta. :: Continua sendo receita.", "tributada em dobro na guia. :: Evita-se a duplicidade.", "lançada no mês seguinte. :: Não há adiamento.", "somada à folha salarial. :: Sem relação."], "Retira-se a parcela de PIS/Cofins.", "Excluir tudo.")],
 verification="memoria"),
])

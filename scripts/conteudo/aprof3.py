import json, pathlib
from lib import aprofundar, P

aprofundar("cont", {
1: P(("Aplicando o conceito de ativo e passivo", "Pergunte, para ATIVO: há um recurso econômico, controlado pela entidade, resultante de evento passado? Para PASSIVO: há obrigação presente de transferir recurso, resultante de evento passado?\nContrato ainda não cumprido por ninguém (assinar um pedido) em regra não gera ativo nem passivo. Depósito de cliente recebido é ativo (caixa) E passivo, sem efeito no PL."),
     ("As três situações líquidas", "PL positivo: ativo > passivo. PL nulo: ativo = passivo. Passivo a descoberto: passivo > ativo. O ativo nunca é negativo.")),
2: P(("Método de três passos para lançar", "1) Quais contas mudam? 2) Qual o grupo de cada uma e se aumentou ou diminuiu? 3) Aplique a natureza: ativo e despesa aumentam a débito; passivo, PL e receita aumentam a crédito. Retificadoras invertem.\nEx.: pagou 1.100 de duplicata de 1.000: D Fornecedores 1.000, D Juros passivos 100, C Caixa 1.100."),
     ("Erros que o balancete não pega", "Lançamento omitido, lançado em duplicidade, conta trocada do mesmo lado ou inversão de débito e crédito mantêm os totais iguais. Retificação se faz por estorno, complementação ou transferência, nunca apagando.")),
3: P(("Três métodos de depreciação", "Linear: mesma quota por período. Soma dos dígitos (decrescente): vida de 4 anos tem soma 10; quotas 4/10, 3/10, 2/10 e 1/10. Unidades produzidas: proporcional ao uso.\nResolvido: custo 11.000, residual 1.000, 4 anos, soma dos dígitos: ano 1 = 4.000; ano 2 = 3.000."),
     ("Depois de uma perda", "A depreciação futura usa o novo valor contábil, menos o residual, pela vida útil restante. Ex.: contábil após perda 600, residual zero, restam 3 anos: 200 por ano.")),
4: P(("Teste rápido", "O PL mudou? Não: permutativo. Sim, e só o PL e um elemento patrimonial: modificativo. Sim, mas também houve troca entre ativo ou passivo: misto. Ex.: vender por 80 mercadoria de custo 50: troca de estoque por caixa (50) mais ganho (30): misto aumentativo.")),
5: P(("Compra com tributos, resolvido", "Nota de 1.000 com ICMS de 180 por dentro e IPI de 50 por fora, comprador comercial (não recupera IPI): custo = 1.000 + 50 - 180 = 870. Se fosse indústria que recupera o IPI: 1.000 - 180 = 820. PIS/Cofins recuperáveis também saem do custo quando informados."),
     ("Devoluções e abatimentos", "Devolução de compra reduz o custo e estorna o crédito; desconto comercial reduz o preço da nota; desconto FINANCEIRO (por pagar antes) é receita financeira e não altera o estoque já contabilizado, salvo ajustes a valor presente.")),
7: P(("Montando a DRE em ordem", "Receita bruta - deduções = receita líquida - CMV = lucro bruto - despesas (vendas, administrativas, outras) ± equivalência = resultado antes do financeiro ± resultado financeiro = antes dos tributos - IRPJ/CSLL - participações (debenturistas, empregados, administradores, partes beneficiárias) = lucro líquido.\nParticipações se calculam nessa ordem, cada uma sobre o que resta, deduzidos os prejuízos acumulados (art. 189 e 190 da Lei 6.404).")),
8: P(("Método indireto, resolvido", "Lucro 500; depreciação 80; aumento de clientes 120; aumento de fornecedores 70.\nCaixa operacional = 500 + 80 - 120 + 70 = 530.\nRegra de sinais: aumento de ativo operacional subtrai; aumento de passivo operacional soma; despesa sem caixa soma; ganho na venda de imobilizado subtrai (o dinheiro da venda vai ao investimento)."),
     ("Classificação", "Operacional: atividade principal. Investimento: compra e venda de ativos de longo prazo e participações. Financiamento: captações, amortizações, aportes e dividendos. Juros e dividendos admitem classificações alternativas pela norma, usadas de modo consistente.")),
9: P(("Árvore de decisão", "Há obrigação presente por evento passado? A saída é provável? Há estimativa confiável? Três sins: PROVISÃO no passivo.\nSaída apenas possível ou estimativa impossível: passivo CONTINGENTE, só nota. Remota: nada.\nAtivo contingente: nunca se reconhece; divulga-se se provável; praticamente certo deixa de ser contingente."),
     ("Medição", "Melhor estimativa: para muitos itens, valor esperado ponderado; para obrigação única, o desfecho mais provável. Efeito relevante do tempo exige valor presente. Não se provisionam perdas operacionais futuras; contrato oneroso é provisionado.")),
10: P(("Calculando e interpretando", "Dados: AC 400, estoques 150, PC 200, passivo total 500, PL 500, lucro 100, ativo total 1.000, vendas 2.000.\nLiquidez corrente 2,0; seca (400-150)/200 = 1,25; endividamento 500/1.000 = 50%; ROE 100/500 = 20%; ROA 10%; margem 5%; giro 2.\nDuPont: ROA = margem x giro = 5% x 2."),
     ("Armadilha", "Liquidez alta não significa boa gestão: pode haver caixa ocioso ou estoque encalhado. Pagar dívida de curto prazo com caixa AUMENTA a liquidez corrente se ela já era maior que 1.")),
})

aprofundar("aud", {
1: P(("Ligando teste, risco e asseguração", "Asseguração razoável (auditoria): opinião positiva. Limitada (revisão): conclusão negativa do tipo 'nada chegou ao conhecimento'. Quanto maior o risco avaliado, mais persuasiva deve ser a evidência: mais extensão, melhor natureza e época mais próxima do balanço.")),
2: P(("Escolhendo o procedimento pela afirmação", "Existência: inspeção física e confirmação. Integridade: partir de documentos externos. Direitos e obrigações: contratos e matrículas. Valorização: recálculo, preços de mercado, teste de recuperabilidade. Corte: documentos em torno da data do balanço.")),
3: P(("Resolvido no estilo de prova", "Fiscal encontra caixa escriturado positivo, mas há aporte de sócio sem prova. 1) Exclui o aporte e recompõe; 2) se surgir saldo credor, presume omissão; 3) intima a comprovar origem e entrega; 4) sem prova, lança. Cada presunção é relativa e depende de fato-base comprovado pelo fisco.")),
4: P(("Amostragem na prática", "Estatística: seleção aleatória e teoria das probabilidades; permite medir o risco amostral. Não estatística: julgamento. Seleção: aleatória, sistemática (intervalo fixo, cuidado com padrões), por unidade monetária (maiores valores têm mais chance), ao acaso e em blocos (inadequada para inferir).\nTamanho: cresce com o risco e a distorção esperada; diminui com maior distorção ou desvio tolerável."),
     cards=[("Amostragem por unidade monetária favorece?", "Itens de maior valor.")]),
5: P(("Inventário de estoques", "O auditor acompanha a contagem (quando o estoque é relevante), faz testes nos dois sentidos (lista para prateleira e prateleira para lista), verifica corte, itens obsoletos e estoque de terceiros ou em poder de terceiros (confirmação).")),
})

aprofundar("dtri", {
4: P(("Competência x capacidade ativa", "COMPETÊNCIA: poder de criar o tributo por lei; é indelegável, irrenunciável, incaducável e facultativa no exercício (com as consequências da LRF para impostos não instituídos).\nCAPACIDADE ATIVA: arrecadar e fiscalizar; pode ser delegada a outra pessoa de direito público (CTN, art. 7º)."),
     ("Classificação", "Privativa (impostos de cada ente), comum (taxas e contribuições de melhoria), residual (União: impostos novos por lei complementar, não cumulativos, sem base própria dos discriminados, art. 154, I), extraordinária (guerra, art. 154, II) e compartilhada (IBS).\nEmpréstimos compulsórios: só União, por lei complementar."),
     pitfalls=["Delegar a arrecadação não transfere a competência."], cards=[("Competência residual exige?", "Lei complementar, não cumulatividade e base de cálculo nova."), ("O que pode ser delegado?", "Arrecadar e fiscalizar (capacidade ativa).")]),
})

# LC 224/2025: acréscimo de 10% na presunção acima de R$ 5 milhões (não constava nas aulas)
aprofundar("leg", {
2: P(("Atenção: LC 224/2025 no lucro presumido", "A LC 224/2025 acrescentou 10% aos percentuais de presunção (8% passa a 8,8%; 32% a 35,2%), APENAS sobre a parcela da receita bruta que exceder R$ 5 milhões no ano-calendário, com o limite aplicado proporcionalmente aos períodos de apuração. Vale para o IRPJ desde 2026; para a CSLL, a partir de abril de 2026, pela noventena. A constitucionalidade é discutida no Judiciário.\nResolvido: comércio com receita anual de 7 milhões: base = 5 milhões x 8% + 2 milhões x 8,8% = 400 mil + 176 mil = 576 mil (antes das demais receitas)."),
     cards=[("LC 224/2025 no presumido?", "Acréscimo de 10% na presunção sobre a receita que exceder R$ 5 milhões ao ano.")]),
5: P(("CSLL presumida e LC 224/2025", "O mesmo acréscimo de 10% na presunção alcança a CSLL sobre a receita que exceder R$ 5 milhões anuais (12% passa a 13,2%), a partir de abril de 2026. A LC 224/2025 também alterou alíquotas de CSLL de setores financeiros específicos: confira a tabela vigente.")),
})
p = pathlib.Path("src/content/leg.json"); d = json.loads(p.read_text(encoding="utf8"))
for l in d["lessons"]:
    if l["id"] in ("leg-l2", "leg-l5"):
        l["verification"] = "parcial"
        l["checked"] = "Somente o acréscimo da LC 224/2025 à presunção foi conferido, em fontes secundárias (artigos e decisões que transcrevem o art. 4º), não no texto oficial. O restante é conhecimento geral."
p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf8")

# cartões repetidos dentro da mesma disciplina
for sid, cid, front, back in [("prev", "prev-c11", "Benefício estendido a novo grupo exige?", "Indicação da fonte de custeio total (art. 195, § 5º)."),
                              ("adua", "adua-c10", "Recinto alfandegado pode ficar em que zona?", "Primária ou secundária.")]:
    p = pathlib.Path("src/content", sid + ".json"); d = json.loads(p.read_text(encoding="utf8"))
    for c in d["cards"]:
        if c["id"] == cid:
            c["front"], c["back"] = front, back
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf8")

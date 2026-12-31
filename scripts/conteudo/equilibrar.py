"""Alonga um distrator nas questões em que a resposta certa se denunciava pelo tamanho. Formato: id|índice|texto."""
import json, pathlib
DADOS = """
port-q2|1|o cruzamento de dados é um recurso pouco confiável, que deve ser abandonado pela administração tributária.
port-q3|1|A autuação imediata deve ser abolida, porque a orientação prévia sempre produz resultado superior ao dela.
port-q4|0|condena a automação porque ela, ao acelerar o despacho, necessariamente enfraqueceu o controle aduaneiro.
ing-q4|0|violam a lei da mesma forma que a evasão, pois produzem idêntica redução do tributo arrecadado.
ing-q5|1|Pequenas empresas cometem muitos erros porque raramente dispõem de contadores qualificados.
ing-q8|1|Programas de regularização deveriam ser extintos, pois premiam quem deixou de cumprir suas obrigações.
ing-q16|0|O segundo sustenta que regras simples aumentam os custos de conformidade e, por isso, rejeita a ideia.
dcon-q2|0|é de eficácia contida, pois nada produz enquanto a lei regulamentadora não for editada.
dcon-q8|0|apenas a maioria simples dos ministros presentes à sessão de julgamento, sem requisito adicional.
dcon-q10|1|admissível, pois o poder de fiscalização tributária é irrestrito e dispensa consentimento do morador.
dcon-q12|0|são absolutos, porque o rol do art. 5º é taxativo e não admite ponderação com outros bens.
dadm-q5|1|nunca podem ser anulados pela própria Administração que os editou.
eco-q6|0|reduzir a receita, porque a demanda é elástica e a quantidade cai mais do que o preço sobe.
adm-q4|1|enriquecimento de cargo, com ampliação da autonomia e das responsabilidades do servidor.
adm-q11|0|executar o plano de trabalho aprovado e administrar a rotina das equipes.
adm-q12|0|cada novo modelo extinguiu totalmente o anterior, sem deixar traços na administração atual.
dados-q11|1|perda da formatação original do arquivo, com prejuízo para a leitura do resumo gerado.
dados-q12|2|integridade referencial, por falta de chaves estrangeiras entre as tabelas.
cont-q2|0|aumento do ativo e do patrimônio líquido em valores iguais.
cont-q4|0|só existe ativo quando há propriedade jurídica registrada em nome da entidade.
cont-q8|3|nenhum efeito no patrimônio até que o cliente efetue o pagamento da duplicata.
cont-q12|0|é integralmente pago ao fornecedor, com a quitação de todas as parcelas.
cont-q24|0|registro no ativo circulante, por representar direito realizável no curto prazo.
cont-q30|1|são despesa operacional e reduzem o resultado do exercício.
cont-q32|2|a depreciação dos bens do imobilizado reconhecida no período.
cont-q40|1|reconhecer desde já o ativo e a receita correspondente no resultado.
cont-q48|1|Valor justo com todas as variações reconhecidas por meio do resultado.
cont-q59|1|Reconhecer passivo pelo total do patrimônio líquido negativo, ainda que sem obrigação assumida.
cont-q70|1|É amortizado em no máximo dez anos e testado apenas quando houver indício de perda.
cont-q73|0|Apenas a despesa de aluguel, reconhecida mensalmente conforme os pagamentos.
cont-q74|1|Arrendamento de caminhão por quatro anos, sem opção de compra ao final.
cont-q79|0|Obriga o arrendador a reconhecer ativo de direito de uso e passivo de arrendamento.
cont-q81|2|Ocupa mais espaço nas notas explicativas que as demais informações.
cont-q83|1|É sempre a controladora, considerada isoladamente das controladas.
cont-q85|1|Passa a ser infiel, pois a data de divulgação altera o que ela representa.
cont-q86|0|A soma do ativo total com todos os passivos da entidade na data do balanço.
cont-q88|2|Uma provisão no passivo pelo valor total previsto no contrato.
cont-q89|3|Marca adquirida de terceiros para uso nas atividades da empresa.
cont-q90|1|R$ 90.000 integralmente no circulante, pois o contrato é um só.
cont-q91|0|Exige propriedade legal registrada em nome da entidade que o reconhece.
cont-q93|0|Aumenta o patrimônio líquido no valor total das novas ações emitidas.
cont-q98|0|20% do lucro líquido do exercício, até o limite de 5% do capital social.
cont-q109|0|Dispensa a empresa de manter escrituração contábil regular em livros próprios.
cont-q113|1|O valor em uso, calculado com as premissas específicas da própria entidade.
cont-q119|0|Contrato de compra e venda já assinado com o comprador definitivo.
cont-q120|1|Somado às receitas de vendas, junto com as operações continuadas.
cont-q125|1|Representam uma fração do capital social e conferem direito de voto.
cont-q127|0|Variação cambial ativa (receita), pelo aumento do saldo em reais.
cont-q131|0|Despesa tributária da própria empresa, somada aos encargos sociais.
cont-q132|0|São despesa de janeiro, mês em que ocorre o desembolso do dinheiro.
cont-q135|1|Como despesa no resultado de 2026, ano em que o erro foi descoberto.
cont-q136|0|Vai direto à reserva de capital, sem transitar pelo resultado do período.
cont-q138|0|Insumos adquiridos de terceiros, deduzidos para achar o valor adicionado.
cont-q139|0|Aumenta o patrimônio líquido no valor destinado à nova reserva.
aud-q2|0|partir do razão de receitas e localizar o documento que sustenta cada lançamento.
aud-q3|0|aumentar o risco de detecção aceitável, reduzindo a extensão dos testes.
aud-q4|0|do auditor independente, que responde pela elaboração do que examinou.
aud-q11|0|receita já tributada no sócio, dispensando qualquer comprovação adicional.
aud-q15|1|pertence à entidade auditada, que decide o que nela deve ser registrado.
aud-q17|3|apenas se concordar com a informação apresentada na carta.
aud-q20|1|Aumentar o risco de detecção aceitável, concentrando os testes no fim.
aud-q22|0|Emite opinião aos investidores sobre as demonstrações contábeis.
aud-q25|1|Do razão de receitas para as notas fiscais que sustentam cada registro.
aud-q28|0|Dispensar os procedimentos substantivos para todos os saldos relevantes.
aud-q30|3|Cópia de documento do terceiro fornecida ao auditor pela diretoria.
aud-q33|0|Substituir a opinião com ressalva quando a administração discordar dela.
aud-q34|0|Presumir de forma absoluta a omissão, sem admitir prova do contribuinte.
aud-q38|1|Aguardar que o fisco comprove cada venda omitida, mercadoria por mercadoria.
aud-q39|0|Somente a ata da assembleia que aprovou o aumento, devidamente arquivada.
aud-q40|1|Superavaliação da receita do período, a ser estornada pela fiscalização.
aud-q41|0|Tributa-se o saldo existente na conta ao final do ano-calendário.
aud-q42|0|São todos excluídos, porque nenhum deles supera individualmente R$ 12.000.
aud-q43|0|Ganho de capital regular, já que houve entrada de dinheiro na empresa.
aud-q50|1|Subavaliação do ativo intangível e antecipação de despesas do período.
aud-q52|0|É amortizado em dez anos e testado somente se houver indício de perda.
aud-q53|1|Recalcular a depreciação acumulada e conferi-la com o saldo do razão.
aud-q54|0|Parte do razão contábil e procura fisicamente cada bem registrado.
aud-q59|3|É mero erro de classificação, sem repercussão sobre a receita.
aud-q60|1|Para aumentar legalmente o lucro e distribuir dividendos maiores aos sócios.
aud-q67|0|Somente o extrato bancário com a data da entrada dos recursos.
aud-q71|0|Dedutível, desde que exista nota fiscal emitida em nome da empresa.
aud-q73|0|Guardar a nota fiscal emitida, mesmo sem prova de pagamento.
aud-q75|1|Todo o preço de 700 deve ser adicionado ao lucro real do período.
aud-q76|0|É absoluta, não admitindo prova contrária da pessoa jurídica.
aud-q78|0|Aceitar a compensação, pois o lançamento contábil faz prova suficiente.
aud-q80|1|Tem a importação homologada após o recolhimento de multa cambial.
aud-q84|0|Sempre ordem judicial prévia, com indicação das contas examinadas.
aud-q85|1|Cada compra detalhada, com data, valor e estabelecimento favorecido.
aud-q86|0|Ceder os dados a anunciantes para o envio de ofertas personalizadas.
aud-q88|3|Fica desobrigado do sigilo, pois os dados passaram a ser do Estado.
dtri-q6|1|só pode ser aplicada no segundo exercício seguinte ao da publicação.
dtri-q7|0|apenas no exercício seguinte, independentemente do prazo de noventa dias.
dtri-q10|1|remissão, que extingue o crédito relativo ao tributo principal.
dtri-q12|2|fica suspensa automaticamente, porque há ação judicial em andamento.
dtri-q15|1|delegação da própria competência para instituir o tributo.
dtri-q16|0|apenas lei ordinária, admitida qualquer base de cálculo já existente.
dtri-q17|0|pode, por competência supletiva, enquanto durar a omissão do titular.
dtri-q19|0|qualquer tributo, inclusive taxas e contribuições cobradas entre si.
dtri-q21|0|a renda da editora obtida com a venda dos livros que publica.
dtri-q24|0|Sim, porque a lei posterior mais benéfica sempre retroage no lançamento.
dtri-q30|2|extingue a obrigação tributária que antes cabia ao vendedor do bem.
dtri-q35|1|obtém o parcelamento do débito depois de lavrado o auto de infração.
dtri-q36|0|passam integralmente ao arrematante, junto com a propriedade do bem.
dtri-q39|0|extinção do crédito tributário já regularmente constituído.
dtri-q47|0|é contumaz, pois basta o débito ultrapassar R$ 15 milhões.
dtri-q53|1|É uma quarta modalidade de lançamento, ao lado das três do CTN.
dtri-q55|1|Apenas comprovar que o pagamento indevido foi efetivamente realizado.
dtri-q61|1|Da citação do devedor na ação de execução fiscal proposta.
dtri-q63|0|Apenas a inscrição do débito em dívida ativa, sem outras providências.
dtri-q64|0|A União continua preferindo a Estados e Municípios, como prevê o CTN.
dtri-q65|2|Protestar em cartório a certidão de dívida ativa para cobrar o crédito.
dtri-q69|0|É crédito quirografário, pago depois dos créditos tributários.
dtri-q71|1|300 salários mínimos por credor, sem distinção de natureza.
dtri-q73|0|Absoluta, não podendo ser afastada depois da inscrição do débito.
dtri-q74|0|A qualquer tempo, inclusive para substituir o sujeito passivo da cobrança.
dtri-q75|1|O exame dos livros depende sempre de prévia ordem judicial.
dtri-q77|0|O ato é nulo, por não ter sido apresentada a certidão de quitação.
dtri-q79|1|A autoridade for de qualquer órgão e alegar interesse funcional no dado.
dtri-q81|0|Depende de autorização judicial em todos os casos, sem exceção alguma.
dtri-q86|0|Interrompe os prazos e reinicia a contagem por inteiro após o recesso.
dtri-q87|0|Suspende o prazo de decadência enquanto durar a ação fiscal.
dtri-q94|1|Suspende a punibilidade, do mesmo modo que o parcelamento do débito.
dtri-q95|1|Aplica-se normalmente a todos os devedores, sem qualquer exceção.
dtri-q96|0|Sonegação de contribuição previdenciária, do art. 337-A do CP.
dtri-q98|0|A expropriação imediata dos bens do devedor para quitar o crédito.
dtri-q99|1|50% do faturamento anual declarado pelo devedor no exercício.
dtri-q101|0|30 dias contados da intimação da liminar concedida na cautelar.
dtri-q105|1|Que apenas resultem em menor carga de tributos para o contribuinte.
dtri-q106|1|A norma proíbe qualquer forma de elisão ou planejamento tributário.
dtri-q108|0|Elisão legítima, pois o contribuinte pode escolher a forma do negócio.
dtri-q109|1|Defina os efeitos tributários próprios dos institutos de direito privado.
prev-q5|4|segurado facultativo, pois não há vínculo de emprego.
prev-q13|3|preexistência da fonte de custeio em relação ao benefício.
prev-q15|2|a todos, indistintamente, ainda que tenham meios de se manter.
leg-q1|2|emissão de nota fiscal ou de outro documento que registre a operação.
leg-q4|0|não podem ser tributados, pois o Estado não pode tirar proveito do ilícito.
leg-q8|2|adições e exclusões ao lucro líquido apurado na contabilidade.
leg-q12|3|incidir sobre todas as operações com bens e serviços, com alíquota única.
leg-q16|2|somados de todas as empresas, qualquer que seja o valor pago no mês.
leg-q17|0|substitui a tabela progressiva mensal para todos os contribuintes.
leg-q31|4|é única em cada Município, que a fixa conforme o uso do solo.
leg-q34|3|considerados de luxo, independentemente do efeito que causem.
leg-q35|1|plurifásica, com aproveitamento de créditos em cada etapa.
leg-q39|0|pela receita do mês multiplicada diretamente pela alíquota nominal.
comex-q4|3|a redução negociada da tarifa externa aplicada pelo bloco.
comex-q7|3|extinguir o controle aduaneiro nas fronteiras entre os membros.
comex-q8|1|tarifa externa comum aplicada às importações de terceiros países.
comex-q15|4|a taxa acompanha rigidamente a variação de outra moeda escolhida.
adua-q2|4|depósitos privados de uso exclusivo, que dispensam alfandegamento.
adua-q4|0|está fora da jurisdição aduaneira, salvo nos portos secos ali instalados.
adua-q9|3|do embarque da mercadoria no porto de origem, no exterior.
adua-q12|0|a conversão automática da suspensão em isenção definitiva.
adua-q14|0|age como simples mandatária, usando dinheiro antecipado pelo cliente.
adua-q22|3|um cadastro obrigatório para todo importador que pretenda operar.
"""
docs = {}
for line in DADOS.strip().split("\n"):
    qid, i, text = line.split("|", 2)
    sid = qid.split("-")[0]
    d = docs.setdefault(sid, json.loads(pathlib.Path("src/content", sid + ".json").read_text(encoding="utf8")))
    q = next(x for x in d["questions"] if x["id"] == qid)
    i = int(i)
    assert i != q["answer"], qid
    q["options"][i] = text
for sid, d in docs.items():
    pathlib.Path("src/content", sid + ".json").write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
print(len(DADOS.strip().split("\n")), "questões ajustadas")

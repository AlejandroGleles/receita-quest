"""Aduaneira: item 6.8."""
from lib import L, q, append

S = [("ra742", "Decreto nº 6.759/2009, arts. 742 e 743", "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6759.htm", "norma"),
     ("dl1455", "Decreto-Lei nº 1.455/1976, art. 34", "https://www.planalto.gov.br/ccivil_03/decreto-lei/del1455.htm", "norma")]

append("adua", S, [
L("6.8", "Infrações praticadas pelos órgãos da Administração Pública", ["Identificar a falta grave do chefe de órgão público", "Saber o que acontece com o despacho e quem disciplina o procedimento"],
 [("Por que há regra própria", "Órgãos e entidades públicas também importam (equipamentos hospitalares, material de pesquisa, aeronaves). O Estado não está acima do controle aduaneiro. Mas não faz sentido tratar o órgão como um particular em tudo, pois a multa sairia do próprio orçamento público e o responsável pela irregularidade é uma pessoa. A lei então mira o dirigente."),
  ("A conduta: falta grave", "Constitui falta grave, praticada pelos chefes de órgãos da administração pública direta ou indireta, promover importação ao desamparo de licença de importação ou documento de efeito equivalente, quando exigível (DL 1.455/1976, art. 34; RA, art. 742). Repare em quatro elementos: o sujeito (chefe de órgão), o alcance (direta e indireta), a conduta (promover a importação) e a condição (a licença ser exigível)."),
  ("Apuração por inquérito", "A irregularidade é apurada por inquérito determinado pela autoridade competente (art. 742, § 1º). É um procedimento de responsabilização funcional: busca saber quem fez, como e por quê, com direito de defesa."),
  ("Efeito sobre o despacho", "O prosseguimento do despacho aduaneiro dos bens importados nessas condições fica condicionado à conclusão do inquérito (art. 742, § 2º). Ou seja, a mercadoria não é liberada enquanto a apuração não termina."),
  ("Procedimentos fiscais", "O Ministro da Fazenda disciplina os procedimentos que as unidades aduaneiras devem adotar quando infrações na importação envolverem órgãos da administração pública (art. 743). Para a prova: falta grave, inquérito, despacho condicionado e disciplina pelo Ministro.")],
 "Uma autarquia federal importa um equipamento que exigia licença e não a obteve. A conduta é falta grave do dirigente. A autoridade competente instaura inquérito, e o despacho do equipamento só prossegue depois da conclusão.",
 ["A falta grave é atribuída ao chefe do órgão, não a qualquer servidor nem ao órgão em si.", "Alcança a administração direta e a indireta.", "O despacho não é cancelado: fica condicionado à conclusão do inquérito."],
 ["Importar sem licença exigível é falta grave do chefe do órgão.", "Há inquérito e o despacho aguarda sua conclusão.", "Procedimentos fiscais são disciplinados pelo Ministro da Fazenda."],
 ["ra742", "dl1455"],
 [("Quem comete a falta grave do art. 742 do RA?", "O chefe de órgão da administração pública direta ou indireta."),
  ("Qual é a conduta?", "Promover importação sem licença de importação (ou documento equivalente) quando exigível."),
  ("Como se apura a irregularidade?", "Por inquérito determinado pela autoridade competente."),
  ("O que ocorre com o despacho?", "Seu prosseguimento depende da conclusão do inquérito."),
  ("Quem disciplina os procedimentos fiscais nesses casos?", "O Ministro da Fazenda."),
  ("Qual a base legal da falta grave?", "Decreto-Lei 1.455/1976, art. 34.")],
 [q(1, "Promover importação sem a licença exigível, por órgão público, constitui falta grave praticada pelo", "chefe do órgão.", "Correta.",
    ["despachante contratado. :: A norma mira o dirigente.", "Auditor do despacho. :: Ele fiscaliza, não importa.", "fornecedor estrangeiro. :: Não é agente público brasileiro.", "transportador do bem. :: Não promove a importação."], "DL 1.455, art. 34.", "Atribuir ao despachante."),
  q(1, "A apuração dessa irregularidade se faz por meio de", "inquérito.", "Correta.",
    ["consulta fiscal. :: Serve para interpretar norma.", "ação penal. :: Não é o meio previsto.", "revisão aduaneira. :: Reexamina tributos.", "auditoria OEA. :: É de certificação."], "Art. 742, §1º.", "Confundir com processo penal."),
  q(2, "Enquanto não concluída a apuração, o despacho dos bens", "fica condicionado ao seu término.", "Correta.",
    ["prossegue no canal verde. :: Há condição legal.", "é cancelado em definitivo. :: Não há cancelamento.", "segue mediante fiança privada. :: Não é o previsto.", "converte-se em perdimento. :: A regra não diz isso."], "Art. 742, §2º.", "Supor cancelamento ou perdimento."),
  q(2, "A regra da falta grave alcança órgãos da administração", "direta e também indireta.", "Correta.",
    ["direta, e não as autarquias. :: Autarquias são indiretas e incluídas.", "indireta, e não os ministérios. :: A direta também.", "federal somente, sem outras. :: A norma fala em direta ou indireta.", "militar, por regime próprio. :: Não há esse recorte."], "Abrangência ampla.", "Restringir à direta."),
  q(3, "Os procedimentos fiscais para infrações de importação envolvendo órgãos públicos são disciplinados pelo", "Ministro da Fazenda.", "Correta: art. 743.",
    ["Tribunal de Contas da União. :: Controle externo, não disciplina o rito aduaneiro.", "Secretário de Comércio Exterior. :: Cuida de licenças e política.", "chefe do órgão importador. :: Não disciplina o próprio controle.", "Comitê Gestor do IBS. :: Trata de IBS."], "DL 1.455, art. 34, §3º.", "Atribuir à Secex por envolver licença.")],
 verification="parcial", checked="arts. 742 e 743 do RA em reprodução do cosif.com.br e art. 34 do DL 1.455/1976 em compilações; não li o texto no Planalto"),
])

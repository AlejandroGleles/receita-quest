"""Revisão LC 236/2026: reescreve trechos antigos no lugar (execução única, idempotente)."""
import json, pathlib
p = pathlib.Path("src/content/dtri.json"); d = json.loads(p.read_text(encoding="utf8"))
L = {l["id"]: l for l in d["lessons"]}; C = {c["id"]: c for c in d["cards"]}; Q = {q["id"]: q for q in d["questions"]}
def sec(lid, head): return next(s for s in L[lid]["sections"] if s["heading"].startswith(head))
def drop(lid): L[lid]["sections"] = [s for s in L[lid]["sections"] if not s["heading"].startswith("Atualização")]
def add(lid, head, body):
    if not any(s["heading"] == head for s in L[lid]["sections"]): L[lid]["sections"].append(dict(heading=head, body=body))
def src(lid):
    if "dtri-lc236" not in L[lid]["sourceIds"]: L[lid]["sourceIds"].append("dtri-lc236")
def opt(qid, old, new, note):
    q = Q[qid]
    if old in q["options"]:
        i = q["options"].index(old); q["options"][i] = new; q["optionNotes"][i] = note

# aula 9
drop("dtri-l9")
sec("dtri-l9", "Suspensão")["body"] = "Art. 151, redação da LC 236/2026. Suspendem a exigibilidade:\nI - moratória;\nII - depósito do montante integral;\nIII - impugnações, recursos e manifestação de inconformidade;\nIV - liminar em mandado de segurança;\nV - liminar ou tutela provisória em outras ações;\nVI - parcelamento;\nVII - arbitragem especial tributária e aduaneira;\nVIII - proposta de transação aceita pela administração;\nIX - acordo de mediação, até eventual dissolução;\nX - aceitação de seguro garantia ou carta de fiança bancária em execução fiscal.\nNão dispensa as obrigações acessórias. É vedado exigir caução ou depósito para impugnar ou recorrer. Havendo execução fiscal em curso, a suspensão pela arbitragem depende de suspensão prévia na execução ou de garantia integral.\nLigado ao tema: ação judicial com liminar ou tutela provisória interrompe a multa de mora, da concessão até 30 dias depois da decisão que considerar o tributo devido (art. 161, § 3º)."
sec("dtri-l9", "Extinção")["body"] = "Art. 156: pagamento; compensação; transação; remissão; prescrição e decadência; conversão de depósito em renda; pagamento antecipado com homologação; consignação em pagamento; decisão administrativa irreformável; decisão judicial transitada em julgado; dação em pagamento em imóveis, na forma da lei; e, desde a LC 236/2026, sentença arbitral favorável ao sujeito passivo transitada em julgado (XII) e cumprimento do acordo de mediação (XIII)."
sec("dtri-l9", "Prazos")["body"] = "Decadência: 5 anos para lançar, em regra do 1º dia do exercício seguinte (art. 173, I); no lançamento por homologação com pagamento antecipado, ainda que parcial, do fato gerador (art. 150, §§ 4º e 6º); com dolo, fraude ou simulação, volta a regra do art. 173, I (§ 5º).\nPrescrição: 5 anos para cobrar, da constituição definitiva (art. 174). Interrompem-na, entre outras causas: o despacho que ordena a citação; o protesto (judicial ou da certidão de dívida ativa); atos que constituam o devedor em mora; o reconhecimento do débito; e, desde a LC 236/2026, causas ligadas a mediação, arbitragem, não localização do devedor ou de bens, informação do crédito em falência ou liquidação e execução extrajudicial. Interrompido, o prazo recomeça do ato interruptivo ou do último ato do processo."
L["dtri-l9"]["pitfalls"] = ["Depósito parcial não suspende a exigibilidade.", "Seguro garantia e fiança só suspendem quando ACEITOS em execução fiscal (inciso X); a simples oferta não basta.", "Remissão extingue crédito; anistia exclui penalidade."]
L["dtri-l9"]["summary"] = ["Suspende: moratória, depósito integral, impugnações e recursos, liminares, parcelamento, arbitragem, transação aceita, mediação e garantia aceita em execução.", "Extingue: art. 156, incisos I a XIII.", "Exclui: isenção e anistia."]
opt("dtri-q40", "substituível por fiança bancária, com o mesmo efeito.", "substituível por simples oferta de fiança, ainda não aceita pelo credor.", "A garantia só suspende quando aceita em execução fiscal (art. 151, X); a oferta não basta.")
Q["dtri-q40"]["explanation"] = "Art. 151, II: o depósito suspende se for do montante integral e em dinheiro (Súmula 112 do STJ)."
C["dtri-c27"]["back"] = "5 anos da constituição definitiva; há causas de interrupção."

# aula 3
drop("dtri-l3")
sec("dtri-l3", "Destinos")["body"] = "- Suspendem (art. 151): moratória, depósito integral, impugnações e recursos, liminares e tutelas, parcelamento, arbitragem especial, transação aceita, acordo de mediação e garantia aceita em execução fiscal.\n- Extinguem (art. 156): pagamento, compensação, transação, remissão, prescrição, decadência, sentença arbitral favorável e cumprimento de acordo de mediação, entre outros.\n- Excluem (art. 175): isenção e anistia.\n\nDecadência é a perda do direito de lançar; prescrição é a perda do direito de cobrar, ambas, em regra, de cinco anos."

# aula 8
drop("dtri-l8")
sec("dtri-l8", "Infrações")["body"] = "A responsabilidade por infração independe de intenção, salvo lei em contrário (art. 136). A denúncia espontânea (art. 138, redação da LC 236/2026) exclui a responsabilidade, inclusive quanto à multa de mora, se vier acompanhada do pagamento do tributo e dos juros de mora (ou do depósito do valor arbitrado, quando depender de apuração) antes de qualquer procedimento fiscal relacionado à infração. Não se aplica a tributo sujeito a homologação regularmente declarado e pago com atraso (Súmula 360 do STJ)."
L["dtri-l8"]["summary"] = [s if not s.startswith("138") else "138: paga tributo e juros antes da fiscalização; afasta também a multa de mora." for s in L["dtri-l8"]["summary"]]
C["dtri-c24"]["back"] = "Pagamento do tributo e juros antes de procedimento fiscal; afasta inclusive a multa de mora."
Q["dtri-q35"]["explanation"] = "Art. 138: confissão com pagamento antes da fiscalização; desde a LC 236/2026 afasta expressamente também a multa de mora."

# demais aulas tocadas pela LC 236
add("dtri-l6", "Consulta e precedentes (LC 236/2026)", "Art. 107, §§ 1º a 3º: dúvidas sobre a legislação tributária e aduaneira resolvem-se por solução de consulta ou parecer jurídico, que vinculam o órgão emissor; a solução de consulta produz efeitos para o consulente.\nArt. 194-A: decisões definitivas do STF e do STJ com efeito vinculante obrigam também a administração tributária, e a Fazenda tem 90 dias úteis para dar publicidade a isso.")
add("dtri-l7", "Intimação eletrônica (LC 236/2026)", "O art. 127-A passou a admitir intimações pelo Domicílio Tributário Eletrônico, inclusive dirigidas a procurador. Não confunda com o domicílio tributário do art. 127, que define o lugar de referência do sujeito passivo.")
for lid in ("dtri-l6", "dtri-l7", "dtri-l3", "dtri-l8", "dtri-l9"): src(lid)
for lid in ("dtri-l6", "dtri-l7"):
    L[lid]["verification"] = "parcial"
    L[lid]["checked"] = "Trechos sobre a LC 236/2026 conferidos em 30/12/2026 por resumo do texto oficial (Planalto). O restante da aula ainda não foi conferido."
p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf8")

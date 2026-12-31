# Estado do projeto (30/12/2026)

## Concluído
- Aplicação: mapa, aulas, batalhas, chefes, revisão espaçada, caderno de erros, simulados, discursivas, desempenho, biblioteca, backup, importador de prova oficial, PWA offline.
- Conteúdo: tabela abaixo.

| Disciplina | Itens do edital com aula | Aulas | Cartões | Questões |
|---|---|---|---|---|
| port | 4 de 40 | 4 | 20 | 16 |
| ing | 4 de 5 | 4 | 20 | 16 |
| rlm | 3 de 75 | 3 | 9 | 12 |
| dcon | 3 de 56 | 3 | 9 | 12 |
| dadm | 3 de 92 | 3 | 9 | 12 |
| eco | 4 de 32 | 4 | 20 | 16 |
| adm | 3 de 62 | 3 | 9 | 12 |
| dados | 3 de 72 | 3 | 9 | 12 |
| cont | 12 de 40 | 10 | 30 | 46 |
| aud | 9 de 49 | 5 | 15 | 18 |
| dtri | 33 de 53 | 10 | 31 | 47 |
| prev | 6 de 47 | 5 | 15 | 18 |
| leg | 32 de 116 | 10 | 30 | 39 |
| comex | 9 de 56 | 5 | 15 | 18 |
| adua | 14 de 117 | 7 | 21 | 24 |
| **Total** | **142 de 912** | | | |

## Confiabilidade do conteúdo
- "Conferida em parte": só os pontos listados em cada aula foram checados em fontes externas.
- As demais aulas foram escritas de memória pela IA e exigem revisão nas fontes. Passar no validador não significa estar correta.
- Nenhuma questão oficial da FGV está incluída.

## Testes desta sessão
18 unitários, build, e2e (inclui abrir todas as aulas), validador de conteúdo. O lint mostra avisos, sem erros.

## Pendências
- Cobrir os demais itens do edital; aprofundar as aulas (várias são curtas).
- Revisar em fonte oficial as aulas marcadas como não conferidas, começando pelas de legislação.
- Importar provas anteriores (depende de o usuário baixar os PDFs).
- Faltam docs/edital-matriz.md, fontes-questoes.md, arquitetura.md e metodologia-pedagogica.md.
- O pacote JavaScript passou do tamanho recomendado pelo Vite (dividir por disciplina).

## Próximo passo exato
Criar scripts/conteudo/cont3.py com os itens de Contabilidade ainda sem aula (instrumentos financeiros, participações societárias, recuperabilidade, intangível, arrendamento), depois dtri 14 a 17 e 19. Antes da aula de processo fiscal, conferir as mudanças da LC 227/2026 no Decreto 70.235.

## Publicação (31/12/2026)
- GitHub Pages via `.github/workflows/deploy.yml`; `base` do Vite = `/receita-quest/`.
- Conferido localmente: build limpo, service worker e manifest no subcaminho, instalabilidade no Chromium (Android emulado), uso offline e backup computador → celular.
- Não conferido: site já publicado e instalação em um aparelho Android real.
- Interrompido pelo limite de uso: revisão independente das questões e da profundidade das aulas (roteiro a refazer). A tabela de cobertura acima está desatualizada: associação atual 388/912, o que não significa conteúdo dominado.

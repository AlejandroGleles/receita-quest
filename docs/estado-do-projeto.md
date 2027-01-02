# Estado do projeto (02/01/2027)

## Concluído
- Aplicação: mapa, aulas, batalhas, chefes, revisão espaçada, caderno de erros, simulados, discursivas, desempenho, biblioteca, backup, importador de prova oficial, PWA offline.
- Conteúdo: todas as subdivisões do edital têm ao menos uma aula associada.

| Disciplina | Itens cobertos | Aulas | Cartões | Questões | Aulas de memória | Conferidas em parte | Conferidas |
|---|---|---|---|---|---|---|---|
| Língua Portuguesa | 40/40 | 10 | 56 | 46 | 10 | 0 | 0 |
| Inglês | 5/5 | 5 | 25 | 20 | 5 | 0 | 0 |
| Raciocínio Lógico e Estatística | 75/75 | 22 | 114 | 93 | 22 | 0 | 0 |
| Direito Constitucional | 56/56 | 19 | 105 | 92 | 19 | 0 | 0 |
| Direito Administrativo | 92/92 | 26 | 134 | 110 | 26 | 0 | 0 |
| Economia | 32/32 | 9 | 50 | 41 | 9 | 0 | 0 |
| Administração | 62/62 | 12 | 69 | 57 | 12 | 0 | 0 |
| Fluência em Dados | 72/72 | 26 | 133 | 107 | 25 | 1 | 0 |
| Contabilidade | 40/40 | 25 | 120 | 139 | 20 | 5 | 0 |
| Auditoria | 49/49 | 19 | 100 | 88 | 13 | 6 | 0 |
| Direito Tributário | 53/53 | 20 | 93 | 109 | 8 | 12 | 0 |
| Direito Previdenciário | 47/47 | 13 | 72 | 58 | 13 | 0 | 0 |
| Legislação Tributária | 116/116 | 35 | 192 | 163 | 19 | 16 | 0 |
| Comércio Internacional | 56/56 | 15 | 83 | 68 | 15 | 0 | 0 |
| Legislação Aduaneira | 117/117 | 32 | 176 | 149 | 20 | 12 | 0 |
| **Total** | **912/912** | **288** | **1522** | **1340** | | | |

## O que a cobertura significa
- "Coberto" é associação item → aula. Muitas aulas agrupam vários itens, algumas em poucas linhas por item; isso não garante a profundidade exigida pela prova nem domínio do aluno.
- "Memória": escrita pela IA sem conferência externa. "Parcial": só os pontos listados na aula foram checados.
- Parte das mudanças de 2025-2027 veio de fontes jornalísticas ou de transcrição por terceiros (ex.: Lei 15.588/2026, PEC 26/2026, Portaria RFB 647/2026). Conferir no texto oficial.
- Os gabaritos não passaram por revisão independente.
- Nenhuma questão oficial da FGV está incluída.

## Testes (02/01/2027)
Validador de conteúdo (0 erros), 18 testes unitários, build e e2e (abre todas as aulas, instalação e backup) passaram. Em 15 questões a alternativa correta ainda é bem mais longa que as demais.

## Pendências
- Revisão independente de gabaritos e de profundidade das aulas.
- Conferir em fonte oficial as aulas "de memória", começando por legislação.
- Importar provas anteriores (o usuário precisa baixar os PDFs).
- Faltam docs/edital-matriz.md, fontes-questoes.md, arquitetura.md e metodologia-pedagogica.md.
- O pacote JavaScript passa do tamanho recomendado pelo Vite (dividir por disciplina).

## Próximo passo exato
Revisar, disciplina por disciplina, gabaritos e aulas mais curtas, começando por Legislação Tributária.

## Publicação (31/12/2026)
- GitHub Pages via `.github/workflows/deploy.yml`; `base` do Vite = `/receita-quest/`.
- Conferido localmente: build limpo, service worker e manifest no subcaminho, instalabilidade no Chromium (Android emulado), uso offline e backup computador → celular.
- Não conferido: site já publicado e instalação em um aparelho Android real.

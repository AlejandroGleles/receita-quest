# Receita Quest

RPG de estudos para o concurso de Auditor-Fiscal da Receita Federal (edital 2026, FGV). Roda no navegador, sem servidor, com o progresso salvo no próprio aparelho (IndexedDB) e uso offline (PWA).

## Como rodar

```bash
npm install
npm run dev               # desenvolvimento
npm run build && npm run preview
npm test                  # testes unitários
npm run validate:content  # estrutura do conteúdo (não atesta correção jurídica)
npm run e2e               # ponta a ponta (exige Python e Playwright; rode o build antes)
```

As questões autorais do jogo foram geradas por IA e não são da FGV. Questões oficiais só entram pelo importador em Ajustes, a partir do caderno e do gabarito que você baixar.

Situação e próximos passos: [docs/estado-do-projeto.md](docs/estado-do-projeto.md). Formato do conteúdo: [docs/formato-conteudo.md](docs/formato-conteudo.md).

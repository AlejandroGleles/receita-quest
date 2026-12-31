# Receita Quest

RPG de estudos para o concurso de Auditor-Fiscal da Receita Federal (edital 2026, FGV). Roda no navegador, sem servidor, com o progresso salvo no próprio aparelho (IndexedDB) e uso offline (PWA).

## Acesso pelo navegador

Endereço: https://alejandrogleles.github.io/receita-quest/

Cada push na `main` valida o conteúdo, roda os testes, gera o build e publica (`.github/workflows/deploy.yml`). Na primeira vez é preciso ativar em **Settings → Pages → Build and deployment → Source: GitHub Actions**.

**Android (Chrome):** abra o endereço, toque em ⋮ → **Instalar app** (ou **Adicionar à tela inicial**). Depois do primeiro carregamento completo funciona sem internet. Uma versão nova entra em uso depois de fechar o app e abrir de novo.

## Levar o progresso entre aparelhos

O progresso fica só no navegador de cada aparelho: não há sincronização. O que foi estudado em `localhost` também não aparece no site publicado.

1. No aparelho de origem: **Ajustes → Exportar backup (JSON)**.
2. Envie o arquivo para o outro aparelho (cabo, e-mail para você mesmo ou sua nuvem pessoal). Não o coloque neste repositório, que é público.
3. No destino: **Ajustes → Restaurar backup**, escolha o arquivo e **Confirmar**.

A restauração **substitui** todo o progresso do destino, não mescla. Estude em um aparelho por vez: antes de trocar, exporte; ao chegar no outro, restaure. Limpar os dados do site no navegador apaga o progresso, então guarde backups.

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

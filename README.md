# IDE PELO MUNDO - Financeiro

Controle financeiro em HTML + JavaScript (módulos ES), com Firebase Authentication e Firestore.

## Rodar no computador

Os módulos não funcionam abrindo o arquivo com duplo clique. Suba um servidor local:

    python3 -m http.server 8000

Depois acesse http://localhost:8000

## Estilos (Tailwind)

O `css/tailwind.css` é gerado e vai junto para o repositório. Depois de usar uma classe nova no HTML ou no JavaScript, gere de novo:

    npm install
    npm run css

## Estrutura

    index.html          telas e modais
    css/                base, impressão e modo escuro
    js/
      main.js           ponto de entrada e funções usadas nos onclick
      config/           Firebase e constantes
      state/            estado em memória
      services/         login, sincronização, auditoria e caminhos do Firestore
      features/
        dashboard/      resumo, metas, gráficos e filtro de mês
        transactions/   lista, formulário e exclusão
        settings/       configurações
        export/         Excel e backup JSON
      ui/               toast, ícones, tema e opções dos selects
      utils/            formatação e permissões

## Layout e PWA

- `css/desktop.css`: duas colunas, só em computador (1024px ou mais, com mouse).
- `css/app.css`, `js/ui/app-mode.js`, `sw.js` e `manifest.webmanifest`: comportamento de app instalado.
- O service worker exige HTTPS (ou localhost). Ao mudar a estratégia de cache, suba a versão em `CACHE`.

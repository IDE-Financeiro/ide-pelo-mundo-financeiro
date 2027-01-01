# IDE PELO MUNDO - Financeiro

Controle financeiro em HTML + JavaScript (módulos ES), com Firebase Authentication e Firestore.

## Rodar no computador

Os módulos não funcionam abrindo o arquivo com duplo clique. Suba um servidor local:

    python3 -m http.server 8000

Depois acesse http://localhost:8000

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
        export/         Excel, CSV e backup JSON
      ui/               toast, ícones, tema e opções dos selects
      utils/            formatação e permissões

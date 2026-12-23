---
title: "CLI do Jira, somente leitura: issues e comentários (co jira) | ConnectOnion"
description: "Uma CLI somente leitura para o Jira Cloud. Liste projetos, leia issues com seus comentários e veja o que mudou desde uma data. Na versão prévia 1.9.9."
heading: "CLI do Jira (`co jira`)"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

Com o `co jira`, leia as issues do Jira Cloud em que você está envolvido, um projeto inteiro ou uma issue com seus comentários. Todos os comandos são somente leitura e não gravam cópias da fonte nem pontos de controle locais.

## Conecte uma conta de teste

Use uma conta autorizada a ler o projeto do Jira Cloud que você escolheu. Comece com `co jira verify --help`. Defina a raiz do site e o e-mail e depois digite o token de forma oculta no Bash ou no Git Bash (nunca cole o valor literal em um comando, uma captura de tela, um chat ou um arquivo de código):

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

Use o e-mail associado ao seu token da Atlassian e um token compatível com acesso de leitura. A verificação confere essa conta, não o acesso a todos os projetos. Para usar outra configuração selecionada, mantenha `co --env-file PATH` em todos os comandos. Um erro de autenticação indica o passo seguro para se recuperar.

## Leia o que mudou

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

Sem `--project`, `changes` lê as issues em que você está envolvido (como responsável, relator ou observador) em todos os projetos que seu token consegue ler, do mesmo jeito que `co asana changes` lê as tarefas atribuídas a você. `--project` lê, em vez disso, todas as issues desse projeto; repita `--issues` para restringir a issues específicas. Um comentário novo altera a issue, então ela também é listada. `show` lê uma issue com todos os comentários; o `--project` opcional rejeita uma chave de outro projeto antes de ler. Todas as páginas de busca e de comentários são obtidas antes que o comando indique sucesso. Itens excluídos ou inacessíveis não são prova de uma leitura vazia bem-sucedida.

## JSON e citações ao vivo

Sem `--json`, os dois comandos imprimem linhas para pessoas. `changes --json` devolve `{since, until, scope, items}`. Cada item tem `id`, `version`, `time`, `title`, `project`, `status` e `link`. Passe `until` como o próximo `--since`; como os limites são inclusivos, um item pode se repetir, então elimine duplicatas por id/version. Quem chama gerencia o cursor; o comando não grava nenhum.

`show --json` devolve `id`, `title`, `text`, `author`, `author_id`, `time`, `link`, `source`, `version`, `project`, `status`, `resolved_at`, `assignee`, `assignee_id`, `assigned_to_you`, `due` e `comments`. `text` é a descrição convertida do ADF, seguida de todos os comentários, do mais antigo para o mais recente, com autor e horário e com `(you)` depois dos seus. Cada comentário traz `author_id` e `you`, porque duas pessoas podem ter o mesmo nome. Anexos e o histórico de alterações não são lidos. `version` acompanha o horário de atualização do próprio Jira, que avança a cada edição e comentário, então `changes` e `show` concordam sobre ele; não é uma cópia salva.

Cite `jira:ALPHA-1` e leia com `co jira show ALPHA-1 --json`. O conteúdo pode ter mudado desde a citação. Uma issue ausente ou inacessível é informada como falha; nenhum snapshot antigo é usado no lugar. A seleção e a aprovação das fontes cabem ao REM; um token do Jira que funciona não implica consentimento para lê-lo.

Com `--json`, stdout traz só dados; as mensagens de erro e de próximo passo vão para o stderr. As leituras bem-sucedidas, inclusive uma lista de mudanças vazia, saem com 0. As falhas da fonte saem com 1, sem uma lista parcial de sucesso; os erros de uso da CLI saem com 2. Siga o comando de recuperação impresso antes de tentar de novo.

## Limites e verificação

Não há criação, atualização, exclusão, sincronização, exportação nem armazenamento local de snapshots. Use `co jira <command> --help` para ver exemplos e o próximo comando. Verifique uma issue de teste sem dados sensíveis, uma janela sem mudanças, a rejeição entre projetos e o processamento do JSON antes de usar a fonte em um fluxo automatizado. Validar a CLI da fonte, sozinho, não prova que a etapa noturna genérica do REM ou o Reader a aceitam.

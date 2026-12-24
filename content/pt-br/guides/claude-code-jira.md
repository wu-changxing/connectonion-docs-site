---
title: "Conectar o Claude Code ou o Codex ao Jira | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler issues, comentários e mudanças recentes do Jira Cloud pelo terminal. Somente leitura, com um token de API que você mesmo cria."
heading: "Como conectar o Claude Code ou o Codex ao Jira"
lead: "Deixe o Claude Code ou o Codex ler issues, comentários e mudanças recentes do Jira Cloud pelo terminal. Somente leitura, com um token de API que você mesmo cria."
source: "5acd87f5dcbd"
anchors: ["install-the-preview","save-your-site-and-token","check-the-connection","read-what-changed","ask-your-agent","faq","can-it-create-or-update-jira-issues","does-it-work-with-jira-server-or-data-center","why-is-an-issue-missing","does-it-read-attachments","how-is-this-different-from-jira39s-mcp-server","is-there-a-skill-for-jira","related"]
---

Crie um token de API da Atlassian, salve o endereço do seu site, o e-mail e o token com `co env set` e execute `co jira verify`. Depois disso, o Claude Code ou o Codex pode ler issues, seus comentários e tudo o que mudou desde uma data. O `co jira` é somente leitura: não consegue criar, editar nem mover uma issue. Ele está na versão prévia 1.9.9, ainda não na versão estável.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale a versão prévia

`--pre` permite que o pip instale uma versão prévia.

```bash
pip install --pre connectonion
co init
co skills link
```

## 2. Salve seu site e seu token

Crie o token nas configurações de segurança da sua conta Atlassian. No bash, estas linhas pedem o token sem exibi-lo nem salvá-lo no histórico do shell. Use apenas o endereço do site, sem `/browse/…`.

```bash
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
```

## 3. Verifique a conexão

`verify` mostra a conta e o site. `projects` mostra quais projetos essa conta pode ler.

```bash
co jira verify
co jira projects
```

![co jira --help lista changes, show, verify, projects e issues, todos somente leitura](/guides-img/jira.png)

## 4. Leia o que mudou

Sem `--project`, você recebe as issues em que é responsável, relator ou observador. Um comentário novo conta como mudança.

```bash
co jira changes --since 2026-12-21T00:00:00Z
co jira show ALPHA-1
```

## 5. Peça ao seu agente

Por exemplo: "Use o co jira para ler o que mudou no projeto ALPHA desde segunda-feira. Agrupe por pessoa e liste tudo o que está bloqueado."

## Perguntas frequentes

### Ele pode criar ou atualizar issues do Jira?

Não. Se você precisa disso, use a ferramenta de linha de comando ou o servidor MCP da própria Atlassian.

### Funciona com o Jira Server ou o Data Center?

Ele foi feito para o Jira Cloud, em que o endereço termina em `atlassian.net`.

### Por que uma issue não aparece?

O token vê o que a sua conta vê. Issues excluídas e issues que você não pode abrir não são listadas.

### Ele lê anexos?

Não. Ele lê os campos, a descrição e os comentários.

### Qual é a diferença em relação ao servidor MCP do Jira?

Um servidor MCP é configurado em cada cliente. O `co jira` é um único comando somente leitura que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Jira?

Sim, a `co-jira`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co jira`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Jira](/cli/jira)
- [Conectar o Claude Code ou o Codex ao Linear sem servidor MCP](/guides/claude-code-linear)
- [Conectar o Claude Code ou o Codex ao Asana](/guides/claude-code-asana)

Atualizado em 2026-12-23. Verificamos todos os comandos no texto de ajuda do ConnectOnion 1.9.9a5. Ainda não seguimos esta página com uma conta real.

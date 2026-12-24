---
title: "Notas de reunião em issues do Linear com IA | ConnectOnion"
description: "Leia uma nota de reunião do Obsidian ou do Granola, deixe o Claude Code rascunhar as issues, confira as prévias e depois crie-as no Linear. Comandos incluídos."
heading: "Como transformar notas de reunião em issues do Linear com o Claude Code"
lead: "Leia uma nota de reunião do Obsidian ou do Granola, deixe o Claude Code rascunhar as issues, confira as prévias e depois crie-as no Linear. Comandos incluídos."
source: "2d078386fb07"
anchors: ["install-co-and-connect-linear","read-the-note","let-the-agent-draft-without-creating","check-the-list-then-create","faq","can-this-run-without-me","does-it-work-with-notion-or-google-docs-notes","can-i-use-jira-or-asana","how-do-i-avoid-duplicates-next-week","related"]
---

Leia a nota com `co obsidian` ou `co granola`, peça ao Claude Code que rascunhe uma issue do Linear por ação e crie-as com `co linear create`. Todo comando de criação mostra uma prévia até incluir `--yes`, então você aprova uma lista antes que qualquer coisa chegue à sua equipe. O agente deve buscar no Linear primeiro, porque a mesma ação costuma aparecer em duas reuniões.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e conecte o Linear

O Obsidian não precisa de login. Para o Granola, salve também a `GRANOLA_API_KEY`; veja [o guia dele](/guides/claude-code-granola).

```bash
pip install connectonion
co init
co skills link
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 2. Leia a nota

Use o app em que estão as suas notas.

```bash
co obsidian read "2026-12-21 Weekly sync" --vault Studio --folder Meetings
# or
co granola show <note-id>
```

![co obsidian imprime a nota de uma reunião semanal com uma demo atrasada, uma promessa de preço e uma pergunta em aberto](/guides-img/meeting-notes.png)

## 3. Deixe o agente rascunhar, sem criar

Cole isto no Claude Code ou no Codex.

```text
Read the note "2026-12-21 Weekly sync" with co obsidian (vault Studio, folder Meetings).
For each action someone agreed to, search Linear for an existing issue first.
Then run co linear create for the new ones, team ENG, without --yes.
Show me the previews in one list, with the sentence from the note that each one comes from.
Leave out ideas and open questions.
```

## 4. Confira a lista e depois crie

Compare cada issue com a frase correspondente da nota. Os modelos tendem a transformar um talvez em tarefa e a adivinhar um responsável. Depois, diga ao agente quais criar ou execute o comando você mesmo.

```bash
co linear create "Send pricing to the team" --team ENG --assignee sam@example.com --yes
```

## Perguntas frequentes

### Isto pode rodar sem mim?

Você pode agendar os rascunhos. Deixe a criação para você, porque uma issue notifica pessoas e dá trabalho para limpar.

### Funciona com notas do Notion ou do Google Docs?

Sim. Troque o passo de leitura por `co notion page` ou `co gdrive get`.

### Posso usar o Jira ou o Asana?

Não para isto. O `co jira` apenas lê, e o `co asana` atualiza tarefas, mas não as cria.

### Como evito duplicatas na semana que vem?

Peça ao agente que acrescente os nomes das novas issues ao fim da nota com `co obsidian append`. Assim ele consegue ver o que já foi registrado.

## Veja também

- [Conectar o Claude Code ou o Codex ao Linear sem servidor MCP](/guides/claude-code-linear)
- [Conectar o Claude Code ou o Codex ao Granola](/guides/claude-code-granola)
- [Conectar o Claude Code ou o Codex ao Obsidian](/guides/claude-code-obsidian)

Atualizado em 2026-12-23. Executamos o passo do Obsidian e a verificação de conexão do Linear com o ConnectOnion 1.9.9a5. Não criamos nenhuma issue; esse comando foi verificado no texto de ajuda dele.

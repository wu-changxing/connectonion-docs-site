---
title: "Conectar o Claude Code ou o Codex ao Granola | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler pelo terminal os resumos das suas reuniões no Granola. Somente leitura, só pastas pessoais, sem transcrições nem e-mails de participantes."
heading: "Como conectar o Claude Code ou o Codex ao Granola"
lead: "Deixe o Claude Code ou o Codex ler pelo terminal os resumos das suas reuniões no Granola. Somente leitura, só pastas pessoais, sem transcrições nem e-mails de participantes."
source: "1daa4ea4d58e"
anchors: ["install-co","save-your-api-key","find-a-folder-and-its-notes","read-one-summary","ask-your-agent","faq","can-it-read-the-full-transcript","why-is-a-folder-missing","can-it-get-only-new-notes","can-it-write-back-to-granola","do-i-need-a-granola-mcp-server","is-there-a-skill-for-granola","related"]
---

Crie uma chave de API pessoal nas configurações do Granola e salve-a com `co env set GRANOLA_API_KEY`. Depois disso, o Claude Code ou o Codex pode usar o `co granola` para listar suas pastas pessoais e ler resumos de reuniões. O acesso é somente leitura. Ele nunca retorna transcrições, anotações privadas, e-mails de participantes nem pastas de espaços compartilhados.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

As notas vêm do serviço do Granola, então o app não precisa estar aberto.

```bash
pip install connectonion
co init
co skills link
```

## 2. Salve sua chave de API

`--secret` guarda a chave criptografada.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

## 3. Encontre uma pasta e suas notas

Copie o ID da pasta da primeira lista para o segundo comando.

```bash
co granola folders
co granola notes <folder-id> --limit 10
```

![co granola --help informa que transcrições, e-mails de participantes e pastas de espaços compartilhados nunca são lidos nem retornados](/guides-img/granola.png)

## 4. Leia um resumo

Use o ID da nota que aparece na lista.

```bash
co granola show <note-id>
```

## 5. Peça ao seu agente

Por exemplo: "Leia as notas desta semana na minha pasta Clientes e liste todas as promessas que fizemos, com a reunião de onde cada uma veio."

## Perguntas frequentes

### Ele pode ler a transcrição completa?

Não. Ele lê o resumo da reunião.

### Por que uma pasta não aparece?

Pastas em espaços compartilhados são ignoradas. Mova ou copie as notas para uma pasta pessoal.

### Ele pode pegar só as notas novas?

Sim. `co granola changes --since 2026-12-21T00:00:00Z --folder <folder-id>` lista o que foi atualizado depois desse horário.

### Ele pode gravar de volta no Granola?

Não. Envie o resultado para outro lugar, como o [Linear](/guides/meeting-notes-to-linear-issues) ou o [Obsidian](/guides/claude-code-obsidian).

### Preciso de um servidor MCP do Granola?

Não. O `co granola` é um comando comum. `co granola --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Granola?

Sim, a `co-granola`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co granola`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Referência do co granola](/cli/granola)
- [Transformar notas de reunião em issues do Linear](/guides/meeting-notes-to-linear-issues)
- [Conectar o Claude Code ou o Codex ao Notion sem servidor MCP](/guides/claude-code-notion)

Atualizado em 2026-12-23. Verificamos todos os comandos no texto de ajuda do ConnectOnion 1.9.8 e 1.9.9a5. Ainda não seguimos esta página com uma conta real.

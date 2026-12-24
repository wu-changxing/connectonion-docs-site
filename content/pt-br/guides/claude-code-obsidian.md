---
title: "Conectar o Claude Code ou o Codex ao Obsidian | ConnectOnion"
description: "Deixe o Claude Code ou o Codex buscar, ler e complementar suas notas do Obsidian pela linha de comando. Sem plugin, funciona offline e só nas pastas que você indicar."
heading: "Como conectar o Claude Code ou o Codex ao Obsidian"
lead: "Deixe o Claude Code ou o Codex buscar, ler e complementar suas notas do Obsidian pela linha de comando. Sem plugin, funciona offline e só nas pastas que você indicar."
source: "25cac606a6ef"
anchors: ["install-co","find-your-vault","search-the-folders-you-choose","preview-a-change-then-save-it","ask-your-agent","faq","claude-code-can-already-read-files-why-use-co-obsidian","does-it-work-with-icloud-or-obsidian-sync","can-it-edit-or-delete-existing-text","are-my-notes-uploaded","do-i-need-a-obsidian-mcp-server","is-there-a-skill-for-obsidian","related"]
---

Instale o ConnectOnion e execute `co obsidian`. Ele encontra os cofres que o Obsidian conhece, então não há plugin, chave de API nem login. Depois disso, o Claude Code ou o Codex pode listar notas, buscar em títulos, texto, tags e links e ler uma nota. Acrescentar algo a uma nota leva dois passos: uma prévia e, em seguida, um segundo comando com o código dessa prévia.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

O Obsidian não precisa estar aberto.

```bash
pip install connectonion
co init
co skills link
```

## 2. Encontre seu cofre

O primeiro comando lista seus cofres. O segundo lista as pastas de um deles. O caminho de uma pasta serve no lugar do nome do cofre.

```bash
co obsidian
co obsidian ls --vault Studio
```

## 3. Busque nas pastas que você escolher

`--folder` é obrigatório, então uma busca nunca cobre mais do que você pediu. Use `--folder .` para o cofre inteiro.

```bash
co obsidian search "launch" --vault Studio --folder Projects
co obsidian read 1
```

![co obsidian search encontra duas notas que mencionam launch, e read imprime uma nota com suas caixas de seleção em aberto](/guides-img/obsidian.png)

## 4. Veja a prévia de uma alteração e depois salve

A prévia imprime o comando exato que a salva, com um código `--expect`. Se a nota mudar nesse meio-tempo, o código deixa de funcionar e você gera a prévia de novo.

```bash
co obsidian append "Projects/Lantern launch.md" --vault Studio --folder Projects --content "- [ ] Move the demo to 14 January"
```

## 5. Peça ao seu agente

Isto permite que o Claude Code liste, busque e leia, mas não grave. No nosso cofre de teste, ele encontrou as duas tarefas abertas e disse em qual nota elas estavam.

```bash
claude -p "Use co obsidian with the vault Studio to find every open checkbox in the Projects folder. One line per task." --allowedTools "Bash(co obsidian ls *)" "Bash(co obsidian search *)" "Bash(co obsidian read *)"
```

## Perguntas frequentes

### O Claude Code já consegue ler arquivos. Por que usar o co obsidian?

Para um cofre dentro da pasta do seu projeto, isso pode ser tudo de que você precisa. O `co obsidian` acrescenta busca em tags, propriedades e links, limita cada busca às pastas que você indicar e mostra uma prévia antes de gravar.

### Funciona com o iCloud ou o Obsidian Sync?

Ele lê os arquivos que estão no seu computador. Ao salvar uma alteração, pause por um momento a sincronização ou outros editores, porque dois programas gravando na mesma nota podem perder uma alteração.

### Ele pode editar ou excluir texto existente?

Não. Ele pode criar uma nota nova ou acrescentar texto ao fim de uma.

### Minhas notas são enviadas para algum lugar?

O `co obsidian` funciona offline. O texto que seu agente lê vai para o modelo de IA que esse agente usa.

### Preciso de um servidor MCP do Obsidian?

Não. O `co obsidian` é um comando comum. `co obsidian --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Obsidian?

Sim, a `co-obsidian`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co obsidian`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Referência do co obsidian](/cli/obsidian)
- [Conectar o Claude Code ou o Codex ao Notion sem servidor MCP](/guides/claude-code-notion)
- [Transformar notas de reunião em issues do Linear](/guides/meeting-notes-to-linear-issues)

Atualizado em 2026-12-23. Executamos a listagem, a busca, a leitura, a prévia do append e o pedido ao Claude Code em um cofre de teste com o ConnectOnion 1.9.9a5.

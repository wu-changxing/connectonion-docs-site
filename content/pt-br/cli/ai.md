---
title: "co ai: agente de código na CLI e comandos avulsos | ConnectOnion"
description: "Execute o agente de código do ConnectOnion no O Chat ou como comando avulso. Veja como usar o co ai no ConnectOnion, com exemplos em Python e orientações de configuração."
heading: "co ai"
lead: "Execute o agente de código do ConnectOnion no O Chat ou como comando avulso."
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## Chat na web via OIP

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

O Host serve o OIP 0.1 na conexão autenticada `/ws`. O cliente React cuida da entrada de novos usuários, da reconexão, das aprovações, dos perfis de permissão, dos planos e dos cartões de provedor.

Uma instalação nova cria um único convite privado de dono. Os logs de inicialização nunca o imprimem; revele-o de propósito com `co keys --reveal`.

## Modo avulso

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

Use `--resume` com o ID de sessão retornado para continuar a mesma conversa do projeto.

## Adaptadores nativos de agentes de código

O Codex e o Claude Code rodam como adaptadores de provedor nativos no backend. As CLIs instaladas de cada um mantêm a própria autenticação e a própria semântica de sessão, enquanto a atividade normalizada é transmitida pela única conexão OIP com o navegador.

Pedidos explícitos para executar, usar, iniciar ou abrir o Codex chamam `codex()`. Um comando de shell ou em segundo plano não pode substituir essa rota em silêncio: tentativas de abrir o Codex diretamente são recusadas antes da aprovação e da criação do processo. Se nenhuma tarefa foi informada, o adaptador abre uma thread do provedor e uma Work Room sem inventar um turno do modelo.

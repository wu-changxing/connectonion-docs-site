---
title: "Navegador logado para agente de IA | ConnectOnion"
description: "O co browser mantém um Chrome de verdade aberto entre os comandos. Faça login uma vez, à mão, inclusive com 2FA, e todo comando seguinte ou tarefa entre aspas do co browser roda nessa sessão. Sem script do Playwright."
heading: "Como dar a um agente de IA um navegador de verdade, já logado"
lead: "O co browser mantém um Chrome de verdade aberto entre os comandos. Faça login uma vez, à mão, inclusive com 2FA, e todo comando seguinte ou tarefa entre aspas do co browser roda nessa sessão. Sem script do Playwright."
source: "e38d02f78eac"
anchors: ["open-a-page","log-in-by-hand","read-and-act","hand-over-a-whole-task","share-it-between-agents","faq","which-browser-does-it-use","does-the-login-survive-between-commands","can-claude-code-or-codex-drive-it","can-i-export-the-login","related"]
---

Use o `co browser`. Ele mantém um navegador de verdade aberto entre os comandos; por padrão, é o Chrome do seu sistema com um perfil persistente. Você faz login em um site uma vez, à mão, inclusive com 2FA, e todo comando seguinte roda nessa sessão logada: `co browser go_to`, `co browser get_text`, `co browser take_screenshot` ou `co browser "…"` para entregar uma tarefa inteira a um agente de IA. Você não escreve nenhum script do Playwright.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Abra uma página

O primeiro comando inicia o navegador. Ele fica visível por padrão; acrescente `--headless` em scripts.

```bash
pip install connectonion
co browser go_to https://example.com
```

## 2. Faça login à mão

Digite você mesmo a senha e o código de 2FA na janela. O perfil é persistente, então o login continua válido para os próximos comandos.

## 3. Leia e aja

`co browser help` lista mais de quarenta funções: clicar, digitar, extrair, capturar a tela, enviar arquivos, rede e cookies.

```bash
co browser get_text
co browser click "the Export button"
co browser take_screenshot page.png
```

## 4. Entregue uma tarefa inteira

Uma instrução entre aspas coloca o agente de navegador do ConnectOnion no mesmo navegador aberto. O uso é cobrado da sua conta OpenOnion.

```bash
co browser "export every overdue row to arrears.csv"
```

## 5. Compartilhe entre agentes

Cada agente abre a própria aba e passa `-t` em todos os comandos, então vários agentes podem usar um só navegador sem conflito.

```bash
co browser tab open research --who claude --for "pricing research"
co browser -t research go_to https://example.com
co browser tab ls
```

## Perguntas frequentes

### Qual navegador ele usa?

Por padrão, o Chrome do seu sistema, por meio do Patchright e sem custo. Há um motor pago opcional, com `--engine wtf`.

### O login continua valendo entre os comandos?

Sim. Um daemon controla o navegador e o perfil é persistente, então cookies e logins passam para os próximos comandos.

### O Claude Code ou o Codex consegue controlá-lo?

Sim. `co skills link` vincula a skill co-browser aos dois, e eles executam o `co browser` pelo próprio shell.

### Posso exportar o login?

Sim. `co browser save_state <path>` grava um JSON portátil no formato storage_state do Playwright, e `co browser cookies save` salva os cookies do site atual.

## Veja também

- [Referência do co browser](/cli/browser-command)
- [co proxy (use a sua rede)](/cli/proxy)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.

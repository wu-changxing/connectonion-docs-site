---
title: "Arquivos do Synology NAS no Claude Code ou Codex: buscar, baixar e enviar | ConnectOnion"
description: "Deixe o Claude Code ou o Codex buscar, baixar e enviar arquivos do Synology NAS por HTTPS ou QuickConnect com o co syno. É acesso aos arquivos a partir do seu computador, não a instalação do Claude Code no NAS."
heading: "Deixe o Claude Code ou o Codex buscar, baixar e enviar arquivos do Synology NAS"
lead: "Deixe o Claude Code ou o Codex buscar, baixar e enviar arquivos do Synology NAS por HTTPS ou QuickConnect com o co syno. É acesso aos arquivos a partir do seu computador, não a instalação do Claude Code no NAS."
source: "c7cd32235f6a"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","can-i-run-claude-code-on-a-synology-nas","do-i-need-a-synology-nas-mcp-server","is-there-a-skill-for-synology-nas","related"]
---

Execute `co syno login` com o endereço do seu NAS ou o QuickConnect ID e uma conta do DSM. Depois disso, o Claude Code ou o Codex pode listar pastas, buscar por nome de arquivo, baixar, enviar e criar links de compartilhamento com validade usando o `co syno`. Nada é instalado no NAS, e você não precisa de SSH. Esta página trata de acessar os arquivos do NAS pelo Claude Code ou pelo Codex no seu computador. Ela não instala nem executa o Claude Code no próprio Synology. Crie um usuário do DSM separado, que só possa abrir as pastas de que o agente precisa.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion com o extra do Synology

Os comandos de arquivos funcionam sem o extra. Ele acrescenta o chaveiro do sistema e os adaptadores opcionais de monitoramento.

```bash
pip install 'connectonion[synology]'
```

## 2. Crie um usuário do DSM para o agente

No DSM, abra o Painel de Controle e depois Usuário e Grupo. Dê ao novo usuário acesso ao File Station e apenas às pastas compartilhadas que você escolher. O agente nunca alcança mais do que esse usuário.

## 3. Faça login

Use o endereço HTTPS ou um QuickConnect ID. A senha é pedida em um prompt. Se o usuário tiver login em duas etapas, o código também é pedido.

```bash
co syno login --name home --url https://nas.example:5001 --username agent
# or
co syno login --name home --quickconnect YOUR_ID --username agent
```

## 4. Liste e busque

Os caminhos começam em uma pasta compartilhada. A busca olha os nomes dos arquivos, não o conteúdo, e inclui as subpastas.

```bash
co syno ls
co syno search invoice --in /home/docs --type file
```

## 5. Copie arquivos nos dois sentidos

A pasta local já precisa existir. Os arquivos existentes são mantidos, a menos que você acrescente `--overwrite`. `--dry-run` mostra um envio sem copiar nada.

```bash
co syno download /home/docs/invoice.pdf --to ./Downloads/
co syno upload ./report.pdf /home/docs/ --dry-run
co syno upload ./report.pdf /home/docs/
```

## 6. Peça ao seu agente

Vincule as skills e peça ao Claude Code ou ao Codex uma tarefa como "encontre as faturas deste ano no NAS e liste os totais".

```bash
co skills link
```

## 7. Crie um link de compartilhamento com validade

Qualquer pessoa com o link pode abrir o arquivo até essa data, a menos que você acrescente `--password`.

```bash
co syno share create /home/docs/report.pdf --expires 2027-01-31
```

## Perguntas frequentes

### Funciona fora de casa?

Sim, com o QuickConnect ou um endereço HTTPS que você consiga acessar de fora. Um endereço da sua rede doméstica para de funcionar quando você sai dela.

### Meu NAS usa um certificado próprio. Posso pular a verificação?

Não. Os certificados são sempre verificados. No caso de uma autoridade certificadora privada, passe o arquivo dela com `--ca-cert`.

### O agente pode ver a saúde dos discos e o armazenamento?

Sim, depois que você configurar o monitoramento. `co syno storage` e `co syno network` precisam de SNMP, e `co syno service list` precisa de SSH. Os dois são opcionais, e nenhum é ativado para você.

### Meus arquivos passam pela OpenOnion?

Não. Seu computador fala diretamente com o NAS ou, quando você usa o QuickConnect, pelo relay da própria Synology. O que o agente lê vai para o modelo de IA que você usa com ele.

### Posso executar o Claude Code em um Synology NAS?

Este guia não cobre isso. O `co syno` permite que o Claude Code ou o Codex no seu computador busque, baixe e envie arquivos no NAS. Nada é instalado no NAS.

### Preciso de um servidor MCP do Synology NAS?

Não. O `co syno` é um comando comum. `co syno --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Synology NAS?

Sim, a `co-synology`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co syno`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Servidor MCP para Synology ou CLI: qual escolher?](/guides/synology-mcp)
- [Como transferir arquivos do Synology NAS sem SSH](/guides/synology-without-ssh)
- [Synology QuickConnect na CLI: acesso e diagnóstico](/guides/synology-quickconnect-cli)
- [Codex e Synology NAS: revise o PDF antes do envio](/guides/codex-synology)
- [CLI do Synology NAS](/cli/synology)
- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)
- [Dar a um agente de IA um navegador logado](/guides/ai-agent-browser)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.

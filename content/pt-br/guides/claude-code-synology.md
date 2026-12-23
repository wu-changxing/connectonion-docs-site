---
title: "Conectar o Claude Code ou o Codex a um Synology NAS | ConnectOnion"
description: "Entre no seu Synology NAS por HTTPS ou QuickConnect e deixe o Claude Code ou o Codex buscar, baixar, enviar e compartilhar arquivos com o co syno."
heading: "Como conectar o Claude Code ou o Codex a um Synology NAS"
lead: "Entre no seu Synology NAS por HTTPS ou QuickConnect e deixe o Claude Code ou o Codex buscar, baixar, enviar e compartilhar arquivos com o co syno."
source: "24a169d77ec7"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","related"]
---

Execute `co syno login` com o endereço do seu NAS ou o QuickConnect ID e uma conta do DSM. Depois disso, o Claude Code ou o Codex pode listar pastas, buscar por nome de arquivo, baixar, enviar e criar links de compartilhamento com validade usando o `co syno`. Nada é instalado no NAS, e você não precisa de SSH. Crie um usuário do DSM separado, que só possa abrir as pastas de que o agente precisa.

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

## Veja também

- [Referência do co syno](/cli/synology)
- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)
- [Dar a um agente de IA um navegador logado](/guides/ai-agent-browser)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.

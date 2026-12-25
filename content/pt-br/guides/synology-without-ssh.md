---
title: "Como transferir arquivos do Synology NAS sem SSH | ConnectOnion"
description: "Localize uma fatura pelo File Station via HTTPS, baixe o PDF e simule o envio da versão revisada pelo terminal."
heading: "Como transferir arquivos do Synology NAS sem SSH"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Use Python 3.11 ou superior no computador. Para baixar basta acesso de leitura. Para enviar é preciso permissão de gravação no destino.

## 1. Entrar no File Station

Substitua a URL e o usuário. Digite a senha quando solicitado. Escolha uma pasta da lista no lugar de `/home/docs`.

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. Localizar o caminho completo

A busca por nome inclui subpastas. Confira o ano no caminho se houver vários arquivos invoice.pdf.

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. Baixar e simular o envio

Use o caminho encontrado. O ponto indica a pasta local atual. Confira o destino antes de remover `--dry-run`.

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### Posso manter o SSH desativado?

Essas operações usam HTTPS. A consulta de serviços com `co syno service list` exige SSH.

## Guias relacionados

- [Servidor MCP para Synology ou CLI: qual escolher?](/guides/synology-mcp)
- [Synology QuickConnect na CLI: acesso e diagnóstico](/guides/synology-quickconnect-cli)
- [Codex e Synology NAS: revise o PDF antes do envio](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code e Synology NAS](/guides/claude-code-synology)

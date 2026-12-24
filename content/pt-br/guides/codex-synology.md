---
title: "Codex e Synology NAS: revise o PDF antes do envio | ConnectOnion"
description: "Limite o Codex à pasta de entrega, localize o PDF aprovado e simule o envio de uma nova versão ao NAS."
heading: "Codex e Synology NAS: revise o PDF antes do envio"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

Guarde os originais em outra pasta. Crie um usuário DSM com acesso apenas às entregas e teste no terminal do Codex.

## 1. Verificar a conta pessoalmente

Mantenha a senha fora da conversa. Pare se vir pastas inesperadas. Ajuste o caminho ao projeto.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. Pedir a lista ao Codex

Teste este pedido. Os nomes podem chegar ao modelo, então use apenas dados autorizados.

```text
Use co syno para buscar PDFs em /delivery. Mostre apenas caminhos e tamanhos. Não transfira, apague nem compartilhe nada. Espere minha escolha.
```

## 3. Simular o envio

Com proof-v2.pdf no computador, confira o nome e o destino. O envio real exige permissão de gravação e deve ser feito à parte após aprovação.

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### Por que o Codex não vê arquivos?

Confira se ele consegue executar a CLI, usar o perfil e acessar o NAS. Um ambiente remoto pode não ter acesso. Guarde as credenciais em um computador confiável.

## Guias relacionados

- [Servidor MCP para Synology ou CLI: qual escolher?](/guides/synology-mcp)
- [Como transferir arquivos do Synology NAS sem SSH](/guides/synology-without-ssh)
- [Synology QuickConnect na CLI: acesso e diagnóstico](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code e Synology NAS](/guides/claude-code-synology)

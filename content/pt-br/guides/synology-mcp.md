---
title: "Servidor MCP para Synology ou CLI: qual escolher? | ConnectOnion"
description: "Compare um servidor MCP para Synology com o co syno ao listar pastas compartilhadas. Confira o suporte do cliente e as permissões no DSM."
heading: "Servidor MCP para Synology ou CLI: qual escolher?"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

Se o cliente só aceita ferramentas MCP, use um servidor compatível. Com acesso ao terminal, Claude Code, Codex e scripts podem consultar o File Station pelo `co syno`.

## 1. Listar pastas via MCP

O projeto de terceiros [mcp-synology](https://pypi.org/project/mcp-synology/) converte chamadas de ferramentas em solicitações à API do DSM. Siga a documentação, ative HTTPS e use uma conta exclusiva. Confira as ferramentas, peça apenas os nomes das pastas e recuse gravações.

## 2. Repetir a consulta no terminal

Instale o pacote no computador. Informe o endereço HTTPS ou o ID do QuickConnect e use a mesma conta. Um script pode ler o resultado em JSON.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. Comparar permissões

Se as listas forem diferentes, confira o NAS, o usuário do DSM e os filtros antes de ampliar o acesso. Evite expor nomes de clientes em registros públicos.

## FAQ

### O co syno é um servidor MCP?

É uma CLI. Se o cliente só aceita MCP, confira como o servidor escolhido guarda credenciais e quais ferramentas disponibiliza.

## Guias relacionados

- [Como transferir arquivos do Synology NAS sem SSH](/guides/synology-without-ssh)
- [Synology QuickConnect na CLI: acesso e diagnóstico](/guides/synology-quickconnect-cli)
- [Codex e Synology NAS: revise o PDF antes do envio](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code e Synology NAS](/guides/claude-code-synology)

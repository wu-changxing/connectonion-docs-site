---
title: "Synology QuickConnect na CLI: acesso e diagnóstico | ConnectOnion"
description: "Conecte o NAS pelo ID do QuickConnect, confira o perfil e investigue listas vazias ou conexões que excedem o tempo limite."
heading: "Synology QuickConnect na CLI: acesso e diagnóstico"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

Copie o ID no DSM. A CLI usa esse ID para localizar um endereço HTTPS sem abrir a página de login do navegador.

## 1. Salvar um perfil

Ative o QuickConnect no DSM e verifique o acesso ao File Station. Substitua YOUR_ID e alice. Digite a senha e o código de verificação se solicitado.

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. Conferir o NAS

Especifique o perfil para evitar o padrão anterior. Se faltar só um projeto, confira as permissões da pasta no DSM.

```bash
co syno --nas studio ls --json
```

## 3. Investigar o tempo limite

Teste o endereço HTTPS na rede local. Se funcionar, confira o ID e o serviço de retransmissão. Para uma autoridade privada, consulte a opção de arquivo CA.

```bash
co syno login --help
```

## FAQ

### A conexão é sempre direta?

Se a conexão HTTPS direta falhar, o QuickConnect pode usar um retransmissor da Synology. O certificado continua sendo verificado.

## Guias relacionados

- [Servidor MCP para Synology ou CLI: qual escolher?](/guides/synology-mcp)
- [Como transferir arquivos do Synology NAS sem SSH](/guides/synology-without-ssh)
- [Codex e Synology NAS: revise o PDF antes do envio](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code e Synology NAS](/guides/claude-code-synology)

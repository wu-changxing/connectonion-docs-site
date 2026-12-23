---
title: "co auth | ConnectOnion"
description: "Configuração única para os modelos gerenciados, sem chaves de provedores. Autentica seu agente na OpenOnion e libera o prefixo de modelo co/ em vários provedores."
heading: "co auth"
lead: "Configuração única para os modelos gerenciados, sem chaves de provedores. Autentica seu agente na OpenOnion e libera o prefixo de modelo co/ em vários provedores."
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**Início rápido:** execute `co auth` uma vez e comece a usar `co/gpt-5`, `co/claude-sonnet-4-5` ou `co/gemini-3.7-flash`, sem chaves de API para gerenciar.

## Início rápido

Dois comandos cobrem toda a configuração:

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co auth` é obrigatório antes de usar qualquer modelo `co/`. `co auth google` é opcional: só é necessário para as ferramentas do Gmail e do Calendar.

## O que o `co auth` faz

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### Nos bastidores

- 1.Autentica seu agente e salva um token seguro
- 2.O token é salvo em `~/.co/keys.env` como `OPENONION_API_KEY`
- 3.Se o seu projeto tiver um `.env`, ele também é atualizado
- 4.O `~/.co/keys.env` ganha `AGENT_EMAIL` e `IS_EMAIL_ACTIVE=true`

Depois da execução, seu `~/.co/keys.env` fica assim:

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## O que o `co auth google` faz

Conecte uma conta do Google para que seus agentes possam enviar e-mails pelo Gmail e ler o Calendar:

```bash
co auth google
```

- A versão candidata 1.8.3 pede acesso ao **Gmail, Drive, Calendar e YouTube**; use --scopes para restringir o consentimento
- Abre o navegador para a autorização OAuth
- Salva as credenciais somente no seu computador, em `~/.co/keys.env` e no .env do projeto, se já existir
- Executar de novo troca para outra conta do Google
- Veja os detalhes em [Integração com o Google](/google-integration)

## Use os modelos gerenciados (prefixo `co/`)

Depois de autenticar, use qualquer modelo `co/`, sem precisar de chaves de API dos provedores:

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

Funciona com vários provedores:

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash (padrão)
- co/gemini-3-pro-preview

## Solução de problemas

### O token não aparece?

Execute `co auth` de novo: ele renova o `OPENONION_API_KEY` em `~/.co/keys.env`.

### Problema de rede?

Tente de novo ou verifique sua conexão. O `co auth` precisa acessar `oo.openonion.ai`.

### Global ou projeto

O `co auth` dá preferência a um diretório `.co` local, se houver chaves nele; caso contrário, usa `~/.co`.

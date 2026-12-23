---
title: "Configurar a confiança entre agentes de IA | ConnectOnion"
description: "Use host(create_agent, trust=\"strict\") para aceitar só chamadores verificados, ou configure as políticas open, careful e TrustAgent personalizadas para as solicitações recebidas."
heading: "Confiança no ConnectOnion"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

Configuração de confiança flexível e bidirecional para as interações entre agentes

[Leia: por que escolhemos "trust" como palavra-chave→](/blog/trust-keyword)

## Início rápido

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## Três formas de confiança

### 1. Níveis de confiança (string)

Níveis simples e predefinidos para cenários comuns:

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. Política de confiança (linguagem natural)

Expresse requisitos complexos em linguagem comum:

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

Exemplo de arquivo de política de confiança:

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. Agente de confiança

Para ter o máximo de controle, use um agente de confiança personalizado:

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

Na maioria dos casos, prefira a classe integrada `TrustAgent` a um `Agent` puro: ela já implementa `should_allow()`, lista de permitidos e entrada de novos agentes (códigos de convite, verificação de pagamento): `from connectonion.network.trust import TrustAgent`.

## Onde fica a confiança

A verificação de confiança acontece do lado do **provedor do serviço**, na fronteira de `host()`, e não no próprio `Agent`. Assim a divisão fica clara: o agente faz o trabalho e o host controla quem pode chegar até ele.

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## Padrões conforme o ambiente

Defina `CONNECTONION_ENV` e deixe de fora o argumento `trust`: o nível é escolhido automaticamente:

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## Padrões comuns

#### Modo de desenvolvimento

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### Modo de produção

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### Confiança mista

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## Boas práticas de segurança

- Produção = strict: use sempre `trust="strict"` em produção
- Teste as operações sensíveis: pagamento, alteração de dados etc.
- Coloque os serviços críticos na lista de permitidos: verifique e inclua manualmente
- Monitore as decisões de confiança: registre todas as avaliações de confiança
- Auditorias regulares: revise a lista de permitidos e as políticas de confiança

## Perguntas frequentes

- **P: Qual é o nível de confiança padrão?**: R: `"careful"`, se você não passar `trust=` e `CONNECTONION_ENV` não estiver definida
- **P: Onde a confiança é configurada?**: R: Em `host()`, não em `Agent()`. A verificação de confiança passou para a fronteira do host, para que o próprio agente fique livre de lógica de controle de acesso
- **P: O que um Agent de confiança personalizado pode fazer?**: R: É um agente comum do ConnectOnion que recebe ferramentas de verificação (`check_whitelist`, `verify_agent` etc.). Ou use a classe integrada `TrustAgent`, que já traz lista de permitidos e entrada de novos agentes
- **P: Posso desativar a confiança por completo?**: R: Sim: `host(create_agent, trust="open")` aceita todo mundo, sem verificações

### Escolha seu nível de confiança

- **Desenvolvimento?**: `trust="open"` Confia em todos, para iterar rápido
- **Teste/staging?**: `trust="careful"` Verificação moderada (o padrão)
- **Produção?**: `trust="strict"` Só agentes verificados

Nota de segurança

Use sempre `trust="strict"` em ambientes de produção para impedir acesso não autorizado.

---
title: "Depuração interativa de agentes de IA | ConnectOnion"
description: "Depure seus agentes de IA como se fossem código. Pare em pontos de interrupção, inspecione o estado, altere variáveis e explore cenários de \"e se?\"."
heading: "Depuração interativa"
lead: "Depure seus agentes de IA como se fossem código. Pare em pontos de interrupção, inspecione o estado, altere variáveis e explore cenários de \"e se?\"."
source: "4c4da9bdf8c1"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-why-the-agent-chose-this-tool","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Situação do recurso

**Disponível:** continuar, editar variáveis (REPL do Python), perguntar por que esta ferramenta, sair, exibir o código-fonte

**O mais importante:** use as setas para navegar pelos menus ou pressione `c` para continuar. É tudo o que você precisa saber para começar!

## Início rápido em 60 segundos

Adicione `@xray` às ferramentas que você quer inspecionar e chame `agent.auto_debug()`:

```python
from connectonion import Agent, xray

@xray  # Tools with @xray become breakpoints
def search_emails(query: str):
    return api.search(query)

def send_email(to: str, body: str):
    return api.send(to, body)

agent = Agent(
    name="email_assistant",
    tools=[search_emails, send_email]
)

# Launch interactive debug session
agent.auto_debug()
```

```text
🔍 Interactive Debug Session Started
Agent: email_assistant | Tools: 2

💡 Quick Tips:
  - Tools with @xray will pause for inspection
  - Use arrow keys to navigate menus
  - Press '?' anytime for help

Type your message to the agent:
> Send email to John

────────────────────────────────────────────────────

Iteration 1/10
→ LLM Request (o4-mini)
← LLM Response (234ms): 2 tool calls

→ Tool: search_emails({"query": "John"})
← Result (123ms): Found 1 email from john@company.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_emails

Local Variables:
  query = "John"
  result = "Found 1 email from john@company.com"

Context:
  User: "Send email to John"
  Iteration: 1/10
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

## O menu interativo

Em cada ponto de interrupção `@xray`, você vê este menu:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

### Método 1: setas do teclado (bom para iniciantes)

- ↑ ↓ Move a seleção para cima e para baixo
- Enter Seleciona a opção destacada

### Método 2: atalhos (usuários avançados)

- `c` Continuar a execução
- `e` Editar variáveis
- `w` Perguntar por que esta ferramenta foi escolhida
- `q` Sair da depuração

**Os dois métodos fazem exatamente a mesma coisa**: use o que parecer mais natural!

## Recursos disponíveis

### Continuar a execução

Disponível

A ação mais comum: basta pressionar `c` ou `Enter` para continuar:

```python
What do you want to do?
  → Continue execution       [Enter or c]
    ...

> c
```

```text
→ Execution resumes...
→ Tool: send_email(...)
✓ Complete
```

### Editar variáveis (REPL do Python)

Disponível

Altere variáveis para testar cenários de "e se?". É um REPL completo do Python, com acesso a todas as variáveis:

```python
> e

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Python Editor - Modify variables to test scenarios
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Available variables: query, result, tool_args

>>> result
'Found 1 email from john@company.com'

>>> # Test: What if we found 3 emails?
>>> result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

>>> result
['email1@ex.com', 'email2@ex.com', 'email3@ex.com']
```

```text
>>> # Test: What if we found no emails?
>>> result = []

>>> result
[]

>>> # Continue with modified value
>>> /continue

→ Resuming with modified variables...
✓ Complete
```

**Teste qualquer cenário:** resultados vazios, grandes conjuntos de dados, erros, casos extremos. Basta alterar as variáveis e ver como seu agente lida com isso!

### Perguntar por que o agente escolheu esta ferramenta

Pressione `w`. Um modelo lê o prompt, os argumentos e o resultado e explica a escolha. Isso consome crédito de modelo.

## Uma sessão do começo ao fim

Vamos acompanhar uma sessão completa de depuração:

```python
@xray
def search_products(query: str):
    return api.search(query)

def filter_results(products: list, criteria: dict):
    return [p for p in products if matches(p, criteria)]

def rank_by_popularity(products: list):
    return sorted(products, key=lambda p: p['sales'], reverse=True)

agent = Agent(
    name="shop_assistant",
    tools=[search_products, filter_results, rank_by_popularity]
)

agent.auto_debug()
```

```text
Type your message to the agent:
> Find popular purple shoes under $100

────────────────────────────────────────────────────

→ Tool: search_products({"query": "purple shoes"})
← Result: Found 15 products

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_products

Local Variables:
  query = "purple shoes"
  result = [15 product objects]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]

> e    [Test empty result scenario]

>>> result = []    [What if no products found?]

>>> /continue

→ Tool: filter_results({"products": [], "criteria": ...})
← Result: []

→ Tool: rank_by_popularity({"products": []})
← Result: []

Agent: "Sorry, no purple shoes under $100 are available."

✓ Task complete - Agent handled empty results correctly!
```

## Boas práticas

### 1. Use @xray nos pontos estratégicos

Adicione `@xray` a:

- Chamadas de API e operações de banco de dados
- Lógica de negócio complexa
- Ferramentas que falham com frequência ou têm efeitos colaterais importantes

Deixe de fora utilitários simples e funções puras.

### 2. Teste casos extremos no modo Python

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**Depuração com viagem no tempo:** mude uma variável e veja todo o comportamento do agente mudar.

## Quando usar

### Perfeito para

- ✓ Desenvolvimento: criar e testar agentes
- ✓ Depuração: encontrar comportamentos inesperados
- ✓ Aprendizado: entender as decisões do agente
- ✓ Teste de casos extremos: cenários de "e se?"
- ✓ Engenharia de prompt: descobrir o que funciona

### Não serve para

- ✗ Produção: exige interação humana
- ✗ Testes automatizados: use asserções
- ✗ Pipelines de CI/CD: não funciona sem interação
- ✗ Scripts simples: exagero para tarefas básicas

## Perguntas frequentes

### Como continuo a execução?

Pressione 'c' ou Enter no menu, ou digite '/continue' em qualquer modo.

### Ainda posso usar agent.input() diretamente?

Sim, .auto_debug() é opcional. Use só quando precisar de depuração interativa.

### Isso deixa a execução lenta?

Não, a velocidade de execução é a mesma. As pausas só acontecem nos pontos de interrupção.

### Funciona em notebooks Jupyter?

Sim! Funciona em qualquer ambiente Python com suporte a terminal.

## Tudo pronto para depurar como profissional?

Basta chamar `agent.auto_debug()` e explorar!

As dicas vão guiar você: não precisa decorar nada. 🔍

---
title: "Depuração interativa de agentes de IA | ConnectOnion"
description: "Depure seus agentes de IA como se fossem código. Pare em pontos de interrupção, inspecione o estado, altere variáveis e explore cenários de \"e se?\"."
heading: "Depuração interativa"
lead: "Depure seus agentes de IA como se fossem código. Pare em pontos de interrupção, inspecione o estado, altere variáveis e explore cenários de \"e se?\"."
source: "0d1fbbde1478"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-ai-for-help","view-execution-trace","toggle-step-mode","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","3-use-step-mode-for-complex-workflows","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","whats-the-difference-between-xray-and-step-mode","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Situação do recurso: v0.3.2+

**Disponível:** continuar, editar variáveis (REPL do Python), sair, exibir o código-fonte

**Em andamento:** perguntar à IA, ver o trace, modo passo a passo, comandos universais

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
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

## O menu interativo

Em cada ponto de interrupção `@xray`, você vê este menu:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

### Método 1: setas do teclado (bom para iniciantes)

- ↑ ↓ Move a seleção para cima e para baixo
- Enter Seleciona a opção destacada

### Método 2: atalhos (usuários avançados)

- `c` Continuar a execução
- `e` Editar variáveis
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

### Pedir ajuda à IA

🚧 Previsto para 2 de novembro

Receba da IA uma ajuda que leva em conta o contexto do que está acontecendo. A IA conhece seu código, o estado da execução e o histórico:

```
> a

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Help Mode - Ask questions about execution
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ai> why did it only find 1 email?

🤖 AI: The search used query="John" which is broad.
The API might be limiting results, or there's actually
only 1 email from someone named John.

You can test with modified results to see how the
agent handles multiple emails.

ai> how can I test with more emails?

🤖 AI: Switch to Python mode and modify:
result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

ai> /menu    [Back to menu]
ai> /continue [Resume execution]
```

### Ver o trace da execução

🚧 Previsto para 2 de novembro

Veja o histórico completo da execução, com linha do tempo, mensagens e estado do agente:

```
Timeline:
  [0] user_input: "Send email to John"
  [1] llm_call: 234ms → 2 tool calls requested
  [2] tool: search_emails ✓ 123ms ← YOU ARE HERE
  [3] (pending) tool: send_email

Total: 323ms • 2 steps • 1 iteration
```

### Ligar ou desligar o modo passo a passo

🚧 Previsto para 2 de novembro

Pare em **TODAS as ferramentas**, não só nas que têm `@xray`:

Pressione `s` no menu para ativar:

```
✓ Step mode enabled - will pause at EVERY tool

→ Tool: validate_input(...)    [No @xray, but pauses!]
← Result: Valid
[BREAKPOINT]

→ Tool: fetch_data(...)
← Result: 50 records
[BREAKPOINT]
```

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

Deixe de fora utilitários simples e funções puras. Ou use o modo passo a passo para ver tudo!

### 2. Teste casos extremos no modo Python

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**Depuração com viagem no tempo:** mude uma variável e veja todo o comportamento do agente mudar.

### 3. Use o modo passo a passo em fluxos complexos

Quando você não sabe qual ferramenta está causando o problema:

# Normal: Only @xray breakpoints agent.auto_debug() # Deep dive: See every tool agent.auto_debug(step=True) # Or toggle during session > s [Enable step mode] > s [Disable step mode]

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

### Qual é a diferença entre @xray e o modo passo a passo?

Os pontos de interrupção @xray param só nas ferramentas marcadas (seletivo). O modo passo a passo para em TODAS as ferramentas (abrangente).

### Ainda posso usar agent.input() diretamente?

Sim, .auto_debug() é opcional. Use só quando precisar de depuração interativa.

### Isso deixa a execução lenta?

Não, a velocidade de execução é a mesma. As pausas só acontecem nos pontos de interrupção.

### Funciona em notebooks Jupyter?

Sim! Funciona em qualquer ambiente Python com suporte a terminal.

## Tudo pronto para depurar como profissional?

Basta chamar `agent.auto_debug()` e explorar!

As dicas vão guiar você: não precisa decorar nada. 🔍

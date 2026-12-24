---
title: "配置智能体之间的信任 | ConnectOnion"
description: "用 host(create_agent, trust=\"strict\") 只接受验证过的调用方，也可以为收到的请求设置 open、careful 或自定义 TrustAgent 策略。"
heading: "ConnectOnion 的信任机制"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

为智能体之间的交互提供灵活的双向信任配置

[阅读：我们为什么选“trust”作为关键字 →](/blog/trust-keyword)

## 快速开始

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

## 信任的三种形式

### 1. 信任级别（字符串）

为常见场景预先定义的简单级别：

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. 信任策略（自然语言）

用日常语言表达复杂的要求：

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

信任策略文件示例：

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

### 3. 信任智能体

想要最大程度的控制，可以用自定义的信任智能体：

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

大多数情况下，建议用内置的 `TrustAgent` 类，而不是直接用 `Agent`。它已经实现了 `should_allow()`、白名单和准入流程（邀请码、付款验证），开箱即用：`from connectonion.network.trust import TrustAgent`。

## 信任在哪里生效

信任检查发生在**服务提供方**这一侧，也就是 `host()` 的边界上，而不是在 `Agent` 自身上。这样分工很清楚：智能体负责干活，host 决定谁能访问它。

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

## 按环境设置默认值

设置 `CONNECTONION_ENV`，不写 `trust` 参数，信任级别就会自动确定：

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

## 常见模式

#### 开发模式

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### 生产模式

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### 混合信任

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## 安全最佳实践

- 生产环境用 strict：生产环境里始终使用 `trust="strict"`
- 测试敏感操作：付款、修改数据等
- 把关键服务加入白名单：人工核实后再加
- 监控信任决定：记录每一次信任评估
- 定期审计：检查白名单和信任策略

## 常见问题

- **问：默认的信任级别是什么**？：答：如果没有传 `trust=`，也没有设置 `CONNECTONION_ENV`，就是 `"careful"`
- **问：信任在哪里配置**？：答：在 `host()` 上，不在 `Agent()` 上。信任检查已经移到 host 边界，智能体本身不含访问控制逻辑
- **问：自定义的信任智能体能做什么**？：答：它就是一个普通的 ConnectOnion 智能体，只是配备了验证工具（`check_whitelist`、`verify_agent` 等）；也可以直接用内置的 `TrustAgent` 类，白名单和准入流程开箱即用
- **问：可以完全关闭信任检查吗**？：答：可以，`host(create_agent, trust="open")` 不做检查，接受所有人

### 选择信任级别

- **开发**？：`trust="open"` 信任所有人，快速迭代
- **测试/预发布**？：`trust="careful"` 适度验证（默认）
- **生产**？：`trust="strict"` 只接受验证过的智能体

安全提示

生产环境里请始终使用 `trust="strict"`，防止未经授权的访问。

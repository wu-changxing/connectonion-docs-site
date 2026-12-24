---
title: "Hospedar agentes de IA em Python: HTTP e WebSocket | ConnectOnion"
description: "Chame host() para expor um agente local por HTTP, WebSocket e relay P2P sem criar um serviço de rede separado."
heading: "host()"
lead: "Deixe seu agente acessível pela rede. Uma chamada de função. HTTP, WebSocket e relay P2P."
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**Por que host()?** Transforme agentes locais em serviços de rede. API HTTP, WebSocket e relay P2P, tudo com uma única chamada de função.

## Início rápido em 60 segundos

Crie um agente e chame `host(agent)`. É só isso:

```python
from connectonion import Agent, host

agent = Agent("translator", tools=[translate])

# Make it network-accessible
host(agent)
```

```text
╭─────────────────────────────────────────────────────────╮
│  Agent 'translator' is now hosted                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Address:  0x3d4017c3e843895a92b70aa74d1b7ebc9c98...   │
│                                                         │
│  HTTP Endpoints:                                        │
│    POST http://localhost:8000/input                     │
│    GET  http://localhost:8000/sessions/{session_id}     │
│    GET  http://localhost:8000/health                    │
│    WS   ws://localhost:8000/ws                          │
│                                                         │
│  Interactive UI:                                        │
│    http://localhost:8000/docs                           │
│                                                         │
│  P2P Relay:                                             │
│    wss://oo.openonion.ai/ws/announce                    │
│                                                         │
╰─────────────────────────────────────────────────────────╯

Waiting for tasks...
```

### O que você recebe

- **API HTTP** → POST /input, GET /sessions, GET /health
- **WebSocket** → Streaming em tempo real em /ws
- **Interface interativa** → Teste seu agente em /docs
- **Relay P2P** → Conecte-se de qualquer lugar via relay (reconexão automática com espera progressiva em caso de queda)
- **Entrada durante a execução** → Os usuários podem enviar mensagens enquanto o agente ainda trabalha: o servidor as coloca na fila e o agente as pega na próxima passagem de iteração
- **Reenvio na reconexão** → O cliente passa `last_msg_id` no CONNECT e recebe de volta os eventos que perdeu durante a queda do WS

### Isolamento dos workers

Cada solicitação recebe uma **cópia profunda e nova** do seu agente:

- **Nenhum estado compartilhado** entre solicitações simultâneas
- **Ferramentas com estado funcionam corretamente** (navegador, arquivos abertos)
- **Isolamento completo**: uma solicitação não pode afetar outra

## Publique suas próprias rotas HTTP

Sirva feeds e APIs para H5 sem passar por um LLM. O grupo da rota deixa o público visível tanto no código quanto na URL final.

```python
from connectonion import Agent, HTTPResponse, HTTPRouter, host

http = HTTPRouter()

@http.public.get("/feeds/{category}.ics")
def feed(category: str):
    return HTTPResponse(
        build_ics(category),
        media_type="text/calendar; charset=utf-8",
    )

@http.contacts.post("/preferences")
def preferences(request):
    return {"saved": request.json(), "for": request.identity}

@http.admin.post("/refresh")
def refresh(request):
    return {"started": True, "by": request.identity}

host(Agent("events"), http=http)
```

| Grupo | URL | Público |
| --- | --- | --- |
| http.public | /public/* | Qualquer pessoa |
| http.contacts | /contacts/* | Contatos, lista de permitidos, administradores |
| http.admin | /admin/* | Só administradores |

- **A segurança é um metadado da rota.** O prefixo explica a política; o Connectonion não deduz permissões a partir de uma string.
- As solicitações protegidas vinculam método, caminho, query, digest do corpo, timestamp, ID da solicitação e destinatário. As assinaturas são de uso único.
- Não coloque a chave privada de um administrador em JavaScript no navegador. Clientes de agenda normalmente não conseguem adicionar cabeçalhos de assinatura, então os feeds para assinar devem usar URLs públicas.

## API HTTP

### POST /input - Enviar uma tarefa

```bash
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Translate hello to Spanish"}'
```

```text
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "done",
  "result": "Hola",
  "duration_ms": 1250,
  "session": {...}
}
```

### Conversas com vários turnos

Passe a `session` da resposta para continuar:

```python
# First request
response = requests.post("http://localhost:8000/input", json={
    "prompt": "My name is John"
})
session = response.json()["session"]

# Second request - pass session back
response = requests.post("http://localhost:8000/input", json={
    "prompt": "What is my name?",
    "session": session  # Agent remembers!
})
print(response.json()["result"])  # "Your name is John"
```

### Envio de imagens e arquivos

Tanto HTTP quanto WebSocket aceitam imagens e arquivos junto com prompts de texto:

```bash
# Send with files
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Summarize this document",
    "files": [
      {"name": "report.pdf", "data": "data:application/pdf;base64,JVBERi..."}
    ]
  }'

# Send with images
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What do you see?",
    "images": ["data:image/png;base64,iVBORw0KGgo..."]
  }'
```

- **Imagens** são passadas diretamente ao LLM como conteúdo visual (multimodal).
- **Arquivos** são decodificados de base64, salvos em `.co/uploads/`, e o agente os lê com ferramentas como `read_file`.
- **Limites:** por padrão, 10MB por arquivo e 10 arquivos por solicitação. Configure em `.co/host.yaml` ou pelos parâmetros de `host()`.

### GET /sessions/{session_id} - Buscar resultados

```bash
curl http://localhost:8000/sessions/550e8400-e29b-41d4-a716-446655440000
```

```text
{
  "session_id": "550e8400-...",
  "status": "done",
  "result": "Hola",
  "duration_ms": 1250
}
```

### GET /sessions - Listar sessões

```bash
curl http://localhost:8000/sessions
```

```text
{
  "sessions": [
    {"session_id": "abc-123", "status": "done", "created": 1702234567},
    {"session_id": "def-456", "status": "running", "created": 1702234570}
  ]
}
```

### GET /health - Verificação de saúde

```bash
curl http://localhost:8000/health
```

```text
{
  "status": "healthy",
  "agent": "translator",
  "uptime": 3600
}
```

### GET /info - Informações do agente

```bash
curl http://localhost:8000/info
```

```text
{
  "name": "translator",
  "address": "0x3d4017c3...",
  "tools": ["translate", "detect_language"],
  "trust": "careful",
  "version": "0.5.10",
  "balance_usd": 4.87,
  "accepted_inputs": {
    "text": true,
    "images": true,
    "files": {
      "max_file_size_mb": 10,
      "max_files_per_request": 10
    }
  }
}
```

O campo `accepted_inputs` diz aos clientes quais tipos de entrada o agente aceita e os limites de tamanho dos arquivos. `balance_usd` só aparece em agentes que rodam com chaves gerenciadas `co/*`; agentes com suas próprias chaves de API de provedores o omitem. Ele também é publicado no perfil ANNOUNCE enviado ao relay para descoberta.

## API WebSocket

Comunicação em tempo real, com suporte a streaming:

```javascript
const ws = new WebSocket("ws://localhost:8000/ws");

// Step 1: CONNECT — authenticate + find/create session
ws.send(JSON.stringify({
  type: "CONNECT",
  payload: { to: "0xAgent...", timestamp: Date.now() / 1000 },
  from: "0xYourKey", signature: "0x...",
  session_id: savedId  // optional — omit for new session
}));
// → { type: "CONNECTED", session_id: "...", status: "new" }

// Step 2: INPUT — send prompts (after CONNECT)
ws.send(JSON.stringify({
  type: "INPUT",
  prompt: "Translate hello to Spanish"
}));

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.type === "CONNECTED") console.log("Session:", msg.session_id);
  else if (msg.type === "OUTPUT") console.log("Result:", msg.result);
  else if (msg.type === "PING") ws.send(JSON.stringify({ type: "PONG" }));
};
```

#### CONNECT → Servidor

Autentica e encontra ou cria a sessão (uma só mensagem para sessão nova ou retomada)

#### INPUT → Agente

Envia prompts (depois do CONNECT)

#### OUTPUT ← Agente

Recebe os resultados finais

#### STREAM ← Agente

Blocos de streaming

#### ERROR ← Agente

Mensagens de erro

## Confiança e controle de acesso

Controle quem pode acessar seu agente:

### Níveis de confiança

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### Listas de acesso

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### Política em linguagem natural

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## Configuração

### Todos os parâmetros

```python
host(
    agent,
    trust="careful",           # Trust level/policy/agent
    blacklist=None,            # Addresses to reject
    whitelist=None,            # Addresses to accept
    port=8000,                 # HTTP port
    workers=1,                 # Worker processes
    result_ttl=86400,          # Result storage (24h)
    relay_url="wss://...",     # P2P relay
    reload=False               # Auto-reload on changes
)
```

### Desenvolvimento e produção

#### Desenvolvimento

```python
host(agent, reload=True, trust="open")
```

#### Produção

```python
host(agent, workers=4, trust="strict")
```

## Configuração com host.yaml

Guarde a configuração em um arquivo YAML em vez de parâmetros no código. Ele é gerado por `co init` ou `co create`.

### Configuração básica

```yaml
# .co/host.yaml
summary: I translate text between 100+ languages
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"

trust: careful
port: 8000
```

```python
from connectonion import Agent, host

def create_agent():
    return Agent("translator", tools=[translate])

host(create_agent)  # Reads .co/host.yaml automatically
```

### Prioridade da configuração

As configurações são carregadas nesta ordem (da maior prioridade para a menor):

1. **Parâmetros no código** - `host(agent, port=9000)`

2. **Arquivo de configuração** - `.co/host.yaml`

### Metadados do agente

Usados pelo endpoint `/info` e pelas mensagens ANNOUNCE para a descoberta de agentes:

No primeiro ANNOUNCE de cada conexão com o relay, o host também publica um perfil de exibição: nome, ferramentas, modelo e **só as skills do projeto** (`.co/skills/`). As skills de `~/.co/skills` e as integradas nunca saem da máquina. O relay guarda o perfil e o entrega junto com o registro do agente, então os diretórios mostram o nome e as skills mesmo com o agente offline.

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### Níveis de confiança

| Nível | Comportamento | Caso de uso |
| --- | --- | --- |
| open | Aceita todas as solicitações | Desenvolvimento |
| careful | Recomenda assinatura, aceita sem assinatura | Staging/padrão |
| strict | Exige assinatura válida | Produção |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### Configuração avançada de confiança

```yaml
trust:
  # Who has access (checked in order)
  allow:
    - whitelisted  # Addresses in whitelist.txt
    - contact      # Previously promoted contacts

  # Who is blocked
  deny:
    - blocked      # Addresses in blacklist.txt

  # How strangers become contacts (onboarding)
  onboard:
    invite_code:
      - OpenOnion
      - BETA2024
    payment: 10  # Minimum credits required

  # What to do with strangers without credentials
  # Options: "allow", "deny", "ask" (ask = use LLM to evaluate)
  default: ask
```

Quando o CONNECT de um desconhecido chega à barreira, o host envia `ONBOARD_REQUIRED` e guarda o CONNECT. Depois de um `ONBOARD_SUBMIT` verificado (código de convite ou pagamento), o próprio host conclui esse CONNECT e envia `CONNECTED`: a entrada pendente do cliente é retomada automaticamente. Sem segundo CONNECT, sem reenvio. Veja a sequência completa na [página do protocolo](/websocket-protocol).

### Listas de controle de acesso

```yaml
# .co/host.yaml - Custom paths
whitelist: ./security/allowed-addresses.txt
blacklist: ./security/blocked-users.txt
```

```txt
# .co/whitelist.txt - One address per line
# Trusted partners

0xgood123abc...  # Partner company
0xtrusted456def...
0xfriend789ghi...
```

### Configurações do servidor

```yaml
# HTTP port (default: 8000)
port: 8000

# Number of worker processes (default: 1)
workers: 1

# Result storage TTL in seconds (default: 86400 = 24 hours)
result_ttl: 86400

# P2P relay for agent discovery
relay_url: wss://oo.openonion.ai/ws/announce

# Auto-reload on code changes - development only (default: false)
reload: false

# Path to .co directory for agent identity (default: ~/.co/)
co_dir: null
```

### Limites de upload de arquivos

Controle o tamanho dos arquivos enviados ao endpoint `/input` e ao WebSocket `/ws`:

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### Processamento de imagens

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### Análise de vídeo

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### Processamento de documentos

```yaml
max_file_size: 10
max_files_per_request: 50
```

### Exemplo completo

```yaml
# .co/host.yaml - Production configuration

summary: Production translation service with 100+ languages
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this document to French"

trust:
  allow:
    - whitelisted
    - contact
  deny:
    - blocked
  onboard:
    # Secrets stay in .env; an unset value disables that onboarding method.
    invite_code: [$CO_INVITE_CODE]
    payment: $CO_PAYMENT
  default: ask

port: 8000
workers: 4
result_ttl: 3600  # 1 hour
relay_url: wss://oo.openonion.ai/ws/announce
max_file_size: 10
max_files_per_request: 10

whitelist: whitelist.txt
blacklist: blacklist.txt
```

### Boas práticas

- **✓ FAÇA:** inclua o `host.yaml` no controle de versão
- **✗ NÃO FAÇA:** não coloque segredos em `host.yaml`; use `.env`
- **✓ FAÇA:** comece simples e acrescente complexidade conforme a necessidade
- **✗ NÃO FAÇA:** não faça commit de `whitelist.txt` nem de `blacklist.txt` no git

## Referência da API

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| agent | Agent | obrigatório | O agente a hospedar |
| trust | str \| Agent | "careful" | Nível, política ou agente de confiança |
| blacklist | list | None | Endereços a rejeitar sempre |
| whitelist | list | None | Endereços a aceitar sempre |
| port | int | 8000 | Porta do servidor HTTP |
| workers | int | 1 | Número de processos worker |
| result_ttl | int | 86400 | TTL de armazenamento dos resultados (padrão: 24h) |
| relay_url | str | production | URL do servidor de relay P2P |
| reload | bool | False | Recarrega automaticamente quando o código muda |

## Deploy

### Com Uvicorn/Gunicorn

```python
# myagent.py
from connectonion import Agent, host

agent = Agent("translator", tools=[translate])
app = host.app(agent)  # Export ASGI app

if __name__ == "__main__":
    host(agent)
```

```bash
# Run with uvicorn
uvicorn myagent:app --workers 4

# Or gunicorn
gunicorn myagent:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Docker

```dockerfile
FROM python:3.11-slim
RUN pip install connectonion
COPY myagent.py .
CMD ["python", "myagent.py"]
```

### Docker Compose

```yaml
# docker-compose.yml
services:
  agent:
    build: .
    ports:
      - "8000:8000"
    environment:
      - CONNECTONION_ENV=production
      - OPENAI_API_KEY=${OPENAI_API_KEY}
```

### Serviço systemd

```ini
# /etc/systemd/system/myagent.service
[Unit]
Description=My ConnectOnion Agent
After=network.target

[Service]
User=app
WorkingDirectory=/app
ExecStart=/usr/bin/python myagent.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable myagent
sudo systemctl start myagent
```

## Tudo pronto para hospedar seus agentes?

Basta chamar `host(agent)` e seu agente está no ar.

[Conectar a agentes](/connect) [Saiba mais sobre agentes](/agent)

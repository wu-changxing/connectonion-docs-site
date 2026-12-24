---
title: "Deploy de um agente de IA no seu servidor via SSH | ConnectOnion"
description: "Faça o deploy de um agente de IA em um servidor seu com co deploy --to, via SSH e sem Docker. Ou hospede por conta própria com Docker, Google Cloud Run ou AWS."
heading: "Deploy"
lead: "Faça o deploy de um agente de IA no seu próprio servidor via SSH, ou hospede por conta própria com Docker, Google Cloud ou AWS."
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**O ConnectOnion Cloud foi encerrado em 21 de dezembro de 2026.** Executar `co deploy` sem `--to` não funciona mais. Faça o deploy em um servidor seu, como mostrado abaixo. Se você precisa que a gente hospede um agente para você, [fale com a OpenOnion](https://openonion.ai).

## Deploy no seu próprio servidor via SSH

Você precisa de uma máquina que já consiga acessar com `ssh`. Registre-a uma vez, verifique-a e faça o deploy a partir da pasta do projeto:

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- O primeiro deploy configura o Python, um ambiente virtual e um serviço systemd. Não há Docker envolvido.
- Os deploys seguintes preservam as chaves, o endereço, os logs e os evals do agente.
- Uma máquina que você mesmo registra não recebe um hostname HTTPS nosso; configure seu próprio domínio se precisar de um.

O projeto precisa de `.co/host.yaml`, que o `co create` escreve para você, e de um ponto de entrada que chame `host()`. Veja todas as opções no [guia do co server](/cli/server).

## Ainda não tem servidor? Peça para criar um

`co server new` cria uma máquina dedicada, paga com seus créditos, e a registra para você. Sydney é a região padrão.

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

IDs das regiões: `australia-southeast1` (Sydney), `australia-southeast2` (Melbourne), `asia-southeast1` (Singapura), `us-central1` (Iowa) e `us-west1` (Oregon). Limites de cota ou de capacidade ainda podem impedir a criação.

Caminhos para hospedar por conta própria

- [VPS / bare metal Python + host() →](#self-host-with-host)
- [Docker / contêiner Qualquer host com Docker →](#docker-deployment)
- [Google Cloud Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 ou ECS →](#deploy-to-aws)

## Hospedar por conta própria com host()

Faça o deploy na sua própria infraestrutura com `host()`:

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### Rodar com uvicorn/gunicorn

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

Para a referência completa da API, veja a [documentação de host()](/host).

## Deploy com Docker

A forma mais simples de fazer o deploy: funciona em qualquer lugar onde o Docker rode:

### 1. Crie seu agente

```python
# agent.py
from connectonion import Agent, host

def search(query: str) -> str:
    """Search for information."""
    return f"Results for: {query}"

agent = Agent(
    name="my-agent",
    tools=[search],
    system_prompt="You are a helpful assistant."
)

# Host the agent
host(agent)
```

### 2. Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy agent code
COPY agent.py .

# Run the agent
CMD ["python", "agent.py"]
```

### 3. Gere a imagem e execute

```bash
# Build the image
docker build -t my-agent .

# Run with API key
docker run -d \
  -e OPENAI_API_KEY=$OPENAI_API_KEY \
  --name my-agent \
  my-agent
```

```text
Building image...
Successfully built a1b2c3d4e5f6
Successfully tagged my-agent:latest

Container started: my-agent
Agent serving at: 0x3d4017c3e843895a...
```

## Deploy no Google Cloud Run

Deploy serverless com escalonamento automático:

### 1. Gere a imagem e envie ao Container Registry

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Faça o deploy no Cloud Run

```bash
gcloud run deploy my-agent \
  --image gcr.io/YOUR_PROJECT_ID/my-agent \
  --platform managed \
  --region us-central1 \
  --set-env-vars "OPENAI_API_KEY=sk-..." \
  --allow-unauthenticated
```

```text
Deploying container to Cloud Run service [my-agent]...
Done.

Service URL: https://my-agent-abc123-uc.a.run.app
Agent address: 0x3d4017c3e843895a92b70aa74d1b7ebc...
```

### Nota de segurança

Em produção, use o `Secret Manager` para as chaves de API em vez de variáveis de ambiente.

## Deploy na AWS

Várias opções, conforme a sua necessidade:

### EC2 / Lightsail

Deploy simples em VPS. Melhor para agentes sempre ativos.

- Controle total do ambiente
- Preço previsível
- Acesso SSH fácil

### ECS / Fargate

Orquestração de contêineres. Melhor para escalar.

- Escalonamento automático integrado
- Balanceamento de carga
- Atualizações graduais (rolling)

### Deploy rápido no EC2

```bash
# SSH to your EC2 instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Install dependencies
sudo apt update && sudo apt install -y python3-pip docker.io

# Clone and run
git clone https://github.com/your/agent-repo.git
cd agent-repo
docker build -t my-agent .
docker run -d -e OPENAI_API_KEY=$OPENAI_API_KEY my-agent
```

## Variáveis de ambiente

Configure seu agente para diferentes ambientes:

| Variável | Descrição | Obrigatória |
| --- | --- | --- |
| OPENAI_API_KEY | Chave de API da OpenAI para modelos GPT | Sim* |
| ANTHROPIC_API_KEY | Chave de API da Anthropic para o Claude | Opcional |
| GOOGLE_API_KEY | Chave de API do Google para o Gemini | Opcional |
| RELAY_URL | URL de um servidor de relay personalizado | Opcional |
| LOG_LEVEL | Nível de detalhe dos logs (DEBUG, INFO, WARN) | Opcional |

* Ou use as chaves gerenciadas pelo ConnectOnion com `co auth`: nenhuma chave de API é necessária!

## Boas práticas

### Segurança

- Use gerenciadores de segredos para as chaves de API
- Nunca faça commit de `.co/` nem de `.env`
- Use usuários sem root nos contêineres
- Ative HTTPS em todos os endpoints

### Confiabilidade

- Adicione health checks aos contêineres
- Configure a reinicialização automática
- Configure logs e monitoramento
- Use volumes persistentes para as chaves

## Tudo pronto para o deploy?

Seus agentes estão prontos para produção. Coloque-os no ar!

[Referência de host()](/host) [Conectar a agentes](/connect)

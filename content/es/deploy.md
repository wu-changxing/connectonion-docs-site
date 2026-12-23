---
title: "Desplegar un agente de IA en tu servidor por SSH | ConnectOnion"
description: "Despliega un agente de IA en tu propio servidor con co deploy --to, por SSH y sin Docker. O alójalo tú mismo con Docker, Google Cloud Run o AWS."
heading: "Desplegar"
lead: "Despliega un agente de IA en tu propio servidor por SSH, o alójalo tú mismo con Docker, Google Cloud o AWS."
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud se retiró el 21 de diciembre de 2026.** Ejecutar `co deploy` sin `--to` ya no funciona. Despliega en un servidor propio, como se explica a continuación. Si necesitas que alojemos un agente por ti, [contacta con OpenOnion](https://openonion.ai).

## Despliega en tu propio servidor por SSH

Necesitas una máquina a la que ya puedas acceder con `ssh`. Regístrala una vez, compruébala y despliega desde la carpeta de tu proyecto:

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- El primer despliegue configura Python, un entorno virtual y un servicio de systemd. No interviene Docker.
- Los despliegues posteriores conservan las claves, la dirección, los logs y las evaluaciones del agente.
- Una máquina que registras tú no recibe un nombre de host HTTPS de nuestra parte; configura tu propio dominio si lo necesitas.

El proyecto necesita `.co/host.yaml`, que `co create` escribe por ti, y un punto de entrada que llame a `host()`. Consulta la [guía de co server](/cli/server) para ver todas las opciones.

## ¿Aún no tienes servidor? Crea uno

`co server new` crea una máquina dedicada, que se paga con tus créditos, y la registra por ti. La región predeterminada es Sídney.

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

ID de las regiones: `australia-southeast1` (Sídney), `australia-southeast2` (Melbourne), `asia-southeast1` (Singapur), `us-central1` (Iowa) y `us-west1` (Oregón). Aun así, la cuota o la capacidad pueden impedir la creación.

Opciones para alojarlo tú mismo

- [VPS / servidor físico Python + host() →](#self-host-with-host)
- [Docker / contenedor Cualquier host con Docker →](#docker-deployment)
- [Google Cloud Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 o ECS →](#deploy-to-aws)

## Alojamiento propio con host()

Despliega en tu propia infraestructura con `host()`:

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### Ejecutar con uvicorn/gunicorn

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

Para ver la referencia completa de la API, consulta la [documentación de host()](/host).

## Despliegue con Docker

La forma más sencilla de desplegar: funciona en cualquier sitio donde se ejecute Docker:

### 1. Crea tu agente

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

### 3. Construye y ejecuta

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

## Desplegar en Google Cloud Run

Despliegue serverless con escalado automático:

### 1. Construye la imagen y súbela a Container Registry

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Despliega en Cloud Run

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

### Nota de seguridad

En producción, usa `Secret Manager` para las claves de API en lugar de variables de entorno.

## Desplegar en AWS

Varias opciones según lo que necesites:

### EC2 / Lightsail

Despliegue sencillo en un VPS. Ideal para agentes siempre activos.

- Control total del entorno
- Precio predecible
- Acceso fácil por SSH

### ECS / Fargate

Orquestación de contenedores. Ideal para escalar.

- Escalado automático integrado
- Balanceo de carga
- Despliegues graduales

### Despliegue rápido en EC2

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

## Variables de entorno

Configura tu agente para distintos entornos:

| Variable | Descripción | Obligatoria |
| --- | --- | --- |
| OPENAI_API_KEY | Clave de API de OpenAI para los modelos GPT | Sí* |
| ANTHROPIC_API_KEY | Clave de API de Anthropic para Claude | Opcional |
| GOOGLE_API_KEY | Clave de API de Google para Gemini | Opcional |
| RELAY_URL | URL de un servidor relay propio | Opcional |
| LOG_LEVEL | Nivel de detalle de los logs (DEBUG, INFO, WARN) | Opcional |

* O usa las claves gestionadas de ConnectOnion con `co auth`: ¡sin claves de API!

## Buenas prácticas

### Seguridad

- Usa gestores de secretos para las claves de API
- Nunca hagas commit de `.co/` ni de `.env`
- Usa usuarios sin privilegios de root en los contenedores
- Activa HTTPS en todos los endpoints

### Fiabilidad

- Añade comprobaciones de estado a los contenedores
- Configura reinicios automáticos
- Configura los logs y la monitorización
- Usa volúmenes persistentes para las claves

## ¿Listo para desplegar?

Tus agentes están listos para producción. ¡Publícalos!

[Referencia de host()](/host) [Conectar con agentes](/connect)

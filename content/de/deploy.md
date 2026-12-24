---
title: "KI-Agent per SSH auf eigenen Server deployen | ConnectOnion"
description: "Deploye einen KI-Agenten mit co deploy --to per SSH und ohne Docker auf einen Server, der dir gehört. Oder hoste ihn selbst mit Docker, Google Cloud Run oder AWS."
heading: "Deployen"
lead: "Deploye einen KI-Agenten per SSH auf deinen eigenen Server oder hoste ihn selbst mit Docker, Google Cloud oder AWS."
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud wurde am 21. Dezember 2026 eingestellt.** `co deploy` ohne `--to` funktioniert nicht mehr. Deploye auf einen Server, der dir gehört, wie unten beschrieben. Wenn wir einen Agenten für dich hosten sollen, [melde dich bei OpenOnion](https://openonion.ai).

## Per SSH auf deinen eigenen Server deployen

Du brauchst einen Rechner, den du bereits mit `ssh` erreichst. Registriere ihn einmal, prüf ihn und deploye dann aus deinem Projektordner:

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- Das erste Deployment richtet Python, eine virtuelle Umgebung und einen systemd-Dienst ein. Docker ist nicht beteiligt.
- Spätere Deployments behalten Schlüssel, Adresse, Logs und Evals des Agenten.
- Für einen Rechner, den du selbst registrierst, bekommst du von uns keinen HTTPS-Hostnamen. Richte bei Bedarf deine eigene Domain ein.

Das Projekt braucht eine `.co/host.yaml`, die `co create` für dich schreibt, und einen Einstiegspunkt, der `host()` aufruft. Alle Optionen stehen in der [Anleitung zu co server](/cli/server).

## Noch kein Server? Lass einen anlegen

`co server new` legt einen eigenen Rechner an, bezahlt aus deinem Guthaben, und registriert ihn für dich. Sydney ist die Standardregion.

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

Regions-IDs: `australia-southeast1` (Sydney), `australia-southeast2` (Melbourne), `asia-southeast1` (Singapur), `us-central1` (Iowa) und `us-west1` (Oregon). Kontingent oder Kapazität können das Anlegen trotzdem verhindern.

Wege zum Selbsthosten

- [VPS / Bare Metal Python + host() →](#self-host-with-host)
- [Docker / Container Jeder Docker-Host →](#docker-deployment)
- [Google Cloud Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 oder ECS →](#deploy-to-aws)

## Selbst hosten mit host()

Deploye mit `host()` auf deine eigene Infrastruktur:

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### Mit uvicorn/gunicorn ausführen

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

Die vollständige API-Referenz steht in der [Doku zu host()](/host).

## Deployment mit Docker

Der einfachste Weg. Funktioniert überall, wo Docker läuft:

### 1. Agenten erstellen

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

### 3. Bauen und starten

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

## Auf Google Cloud Run deployen

Serverloses Deployment mit automatischer Skalierung:

### 1. Bauen und in die Container Registry pushen

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Auf Cloud Run deployen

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

### Sicherheitshinweis

Nutze in der Produktion `Secret Manager` für API-Schlüssel statt Umgebungsvariablen.

## Auf AWS deployen

Mehrere Möglichkeiten, je nachdem, was du brauchst:

### EC2 / Lightsail

Einfaches Deployment auf einem VPS. Am besten für Agenten, die immer laufen.

- Volle Kontrolle über die Umgebung
- Vorhersehbare Kosten
- Einfacher SSH-Zugang

### ECS / Fargate

Container-Orchestrierung. Am besten zum Skalieren.

- Automatische Skalierung eingebaut
- Lastverteilung
- Rolling Deployments

### Schnelles Deployment auf EC2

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

## Umgebungsvariablen

Konfiguriere deinen Agenten für verschiedene Umgebungen:

| Variable | Beschreibung | Erforderlich |
| --- | --- | --- |
| OPENAI_API_KEY | OpenAI-API-Schlüssel für GPT-Modelle | Ja* |
| ANTHROPIC_API_KEY | Anthropic-API-Schlüssel für Claude | Optional |
| GOOGLE_API_KEY | Google-API-Schlüssel für Gemini | Optional |
| RELAY_URL | URL eines eigenen Relay-Servers | Optional |
| LOG_LEVEL | Ausführlichkeit des Loggings (DEBUG, INFO, WARN) | Optional |

* Oder nutze die verwalteten Schlüssel von ConnectOnion mit `co auth`. Dann brauchst du keine API-Schlüssel!

## Bewährte Vorgehensweisen

### Sicherheit

- Nutze Secret Manager für API-Schlüssel
- Committe niemals `.co/` oder `.env`
- Lass Container nicht als root laufen
- Aktiviere HTTPS für alle Endpunkte

### Zuverlässigkeit

- Ergänze Health Checks in den Containern
- Richte automatische Neustarts ein
- Konfiguriere Logging und Monitoring
- Nutze persistente Volumes für Schlüssel

## Bereit zum Deployen?

Deine Agenten sind bereit für die Produktion. Bring sie raus!

[Referenz zu host()](/host) [Mit Agenten verbinden](/connect)

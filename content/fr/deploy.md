---
title: "Déployer un agent IA sur votre propre serveur en SSH | ConnectOnion"
description: "Déployez un agent IA sur un serveur qui vous appartient avec co deploy --to, en SSH et sans Docker. Ou auto-hébergez-le avec Docker, Google Cloud Run ou AWS."
heading: "Déployer"
lead: "Déployez un agent IA sur votre propre serveur en SSH, ou auto-hébergez-le avec Docker, Google Cloud ou AWS."
source: "c70e712e393c"
anchors: ["deploy-over-ssh","dedicated-server-regions","self-host-with-host","run-with-uvicorngunicorn","docker-deployment","1-create-your-agent","2-dockerfile","3-build-run","deploy-to-google-cloud-run","1-build-push-to-container-registry","2-deploy-to-cloud-run","security-note","deploy-to-aws","ec2-lightsail","ecs-fargate","ec2-quick-deploy","environment-variables","best-practices","security","reliability","ready-to-deploy"]
---

**ConnectOnion Cloud a été arrêté le 21 décembre 2026.** Lancer `co deploy` sans `--to` ne fonctionne plus. Déployez sur un serveur qui vous appartient, comme expliqué ci-dessous. Si vous avez besoin que nous hébergions un agent pour vous, [contactez OpenOnion](https://openonion.ai).

## Déployer sur votre propre serveur en SSH

Il vous faut une machine que vous pouvez déjà joindre avec `ssh`. Enregistrez-la une fois, vérifiez-la, puis déployez depuis le dossier de votre projet :

```bash
# Register the machine (no password or key is stored)
co server add prod --ssh ubuntu@203.0.113.10

# Check it has what a deploy needs
co server check prod

# From your agent project
co deploy --to prod
```

- Le premier déploiement installe Python, un environnement virtuel et un service systemd. Docker n’intervient pas.
- Les déploiements suivants conservent les clés, l’adresse, les logs et les evals de l’agent.
- Une machine que vous enregistrez vous-même ne reçoit pas de nom d’hôte HTTPS de notre part ; configurez votre propre domaine si vous en avez besoin.

Le projet doit contenir `.co/host.yaml`, que `co create` écrit pour vous, et un point d’entrée qui appelle `host()`. Consultez le [guide de co server](/cli/server) pour toutes les options.

## Pas encore de serveur ? Faites-en créer un

`co server new` crée une machine dédiée, payée avec vos crédits, et l’enregistre pour vous. Sydney est la région par défaut.

```bash
# Create a server in Melbourne; the price is shown before it asks
co server new prod --machine e2-medium --region australia-southeast2

co deploy --to prod
```

ID des régions : `australia-southeast1` (Sydney), `australia-southeast2` (Melbourne), `asia-southeast1` (Singapour), `us-central1` (Iowa) et `us-west1` (Oregon). Les quotas ou la capacité disponible peuvent malgré tout empêcher la création.

Options d’auto-hébergement

- [VPS / serveur physique Python + host() →](#self-host-with-host)
- [Docker / conteneur Tout hôte Docker →](#docker-deployment)
- [Google Cloud Cloud Run →](#deploy-to-google-cloud-run)
- [AWS EC2 ou ECS →](#deploy-to-aws)

## Auto-héberger avec host()

Déployez sur votre propre infrastructure avec `host()` :

```python
# agent.py
from connectonion import Agent, host

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = host.app(agent)

if __name__ == "__main__":
    host(agent)
```

### Lancer avec uvicorn/gunicorn

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

Pour la référence complète de l’API, consultez la [documentation de host()](/host).

## Déploiement avec Docker

La façon la plus simple de déployer : cela marche partout où Docker tourne :

### 1. Créez votre agent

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

### 3. Construisez et lancez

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

## Déployer sur Google Cloud Run

Déploiement serverless avec mise à l’échelle automatique :

### 1. Construisez l’image et envoyez-la dans Container Registry

```bash
# Authenticate with GCP
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and push
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/my-agent
```

### 2. Déployez sur Cloud Run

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

### Note de sécurité

En production, utilisez `Secret Manager` pour les clés d’API plutôt que des variables d’environnement.

## Déployer sur AWS

Plusieurs options selon vos besoins :

### EC2 / Lightsail

Un déploiement simple sur VPS. Idéal pour les agents toujours actifs.

- Contrôle total de l’environnement
- Tarifs prévisibles
- Accès SSH facile

### ECS / Fargate

Orchestration de conteneurs. Idéal pour passer à l’échelle.

- Mise à l’échelle automatique intégrée
- Répartition de charge
- Déploiements progressifs

### Déploiement rapide sur EC2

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

## Variables d’environnement

Configurez votre agent pour différents environnements :

| Variable | Description | Obligatoire |
| --- | --- | --- |
| OPENAI_API_KEY | Clé d’API OpenAI pour les modèles GPT | Oui* |
| ANTHROPIC_API_KEY | Clé d’API Anthropic pour Claude | Facultatif |
| GOOGLE_API_KEY | Clé d’API Google pour Gemini | Facultatif |
| RELAY_URL | URL d’un serveur relais personnalisé | Facultatif |
| LOG_LEVEL | Niveau de détail des logs (DEBUG, INFO, WARN) | Facultatif |

* Ou utilisez les clés gérées de ConnectOnion avec `co auth` : aucune clé d’API nécessaire !

## Bonnes pratiques

### Sécurité

- Utilisez un gestionnaire de secrets pour les clés d’API
- Ne commitez jamais `.co/` ni `.env`
- Utilisez un utilisateur non root dans les conteneurs
- Activez HTTPS pour tous les endpoints

### Fiabilité

- Ajoutez des contrôles de santé aux conteneurs
- Configurez le redémarrage automatique
- Mettez en place la journalisation et la surveillance
- Utilisez des volumes persistants pour les clés

## Prêt à déployer ?

Vos agents sont prêts pour la production. Mettez-les en ligne !

[Référence de host()](/host) [Se connecter à des agents](/connect)

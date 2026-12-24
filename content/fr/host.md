---
title: "Héberger un agent IA Python en HTTP et WebSocket | ConnectOnion"
description: "Appelez host() pour exposer un agent local en HTTP, en WebSocket et par relais P2P, sans construire de service réseau séparé."
heading: "host()"
lead: "Rendez votre agent accessible sur le réseau. Un seul appel de fonction. HTTP, WebSocket et relais P2P."
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**Pourquoi host() ?** Transformez des agents locaux en services réseau. API HTTP, WebSocket, relais P2P : le tout en un seul appel de fonction.

## Démarrage rapide en 60 secondes

Créez un agent et appelez `host(agent)`, c’est tout :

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

### Ce que vous obtenez

- **API HTTP** → POST /input, GET /sessions, GET /health
- **WebSocket** → streaming en temps réel sur /ws
- **Interface interactive** → testez votre agent sur /docs
- **Relais P2P** → connectez-vous de partout via le relais (reconnexion automatique avec délai progressif en cas de coupure)
- **Messages en cours d’exécution** → les utilisateurs peuvent envoyer des messages pendant que l’agent travaille ; le serveur les met en file d’attente et l’agent les prend en compte au début de l’itération suivante
- **Rattrapage à la reconnexion** → le client passe `last_msg_id` dans CONNECT et récupère les événements manqués pendant une coupure du WebSocket

### Isolation des workers

Chaque requête reçoit une **copie profonde et neuve** de votre agent :

- **Aucun état partagé** entre les requêtes simultanées
- **Les outils avec état fonctionnent correctement** (navigateur, descripteurs de fichiers)
- **Isolation complète** : une requête ne peut pas en affecter une autre

## Publier vos propres routes HTTP

Servez des flux et des API H5 sans aller-retour avec un LLM. Le groupe de routes rend le public visé visible à la fois dans le code et dans l’URL finale.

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

| Groupe | URL | Public |
| --- | --- | --- |
| http.public | /public/* | Tout le monde |
| http.contacts | /contacts/* | Contacts, liste blanche, admins |
| http.admin | /admin/* | Admins uniquement |

- **La sécurité est une métadonnée de la route.** Le préfixe explique la politique ; Connectonion ne déduit pas une permission d’une chaîne de caractères.
- Les requêtes protégées lient la méthode, le chemin, la query, l’empreinte du corps, l’horodatage, l’ID de requête et le destinataire. Chaque signature ne sert qu’une fois.
- N’intégrez pas de clé privée d’admin dans du JavaScript exécuté par le navigateur. Les clients de calendrier ne peuvent normalement pas ajouter d’en-têtes de signature ; les flux d’abonnement doivent donc utiliser des URL publiques.

## API HTTP

### POST /input - Soumettre une tâche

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

### Conversations à plusieurs tours

Repassez la `session` reçue dans la réponse pour continuer :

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

### Envoyer des images et des fichiers

HTTP et WebSocket acceptent tous deux des images et des fichiers avec les prompts texte :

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

- **Les images** sont transmises directement au LLM comme contenu visuel (multimodal).
- **Les fichiers** sont décodés depuis le base64, enregistrés dans `.co/uploads/`, puis lus par l’agent avec des outils comme `read_file`.
- **Limites :** par défaut, 10 Mo par fichier et 10 fichiers par requête. À configurer dans `.co/host.yaml` ou avec les paramètres de `host()`.

### GET /sessions/{session_id} - Récupérer les résultats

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

### GET /sessions - Lister les sessions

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

### GET /health - Contrôle de santé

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

### GET /info - Informations sur l’agent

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

Le champ `accepted_inputs` indique aux clients les types d’entrée que l’agent accepte et les limites de taille des fichiers. `balance_usd` n’est présent que pour les agents qui utilisent les clés gérées `co/*` ; ceux qui utilisent leurs propres clés d’API ne le renvoient pas. Il est aussi publié dans le profil ANNOUNCE envoyé au relais pour la découverte.

## API WebSocket

Communication en temps réel avec streaming :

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

#### CONNECT → Serveur

Authentifie et trouve ou crée la session (un seul message pour une nouvelle session ou une reprise)

#### INPUT → Agent

Envoie des prompts (après CONNECT)

#### OUTPUT ← Agent

Reçoit les résultats finaux

#### STREAM ← Agent

Fragments envoyés en streaming

#### ERROR ← Agent

Messages d’erreur

## Confiance et contrôle d’accès

Contrôlez qui peut accéder à votre agent :

### Niveaux de confiance

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### Listes d’accès

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### Politique en langage naturel

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## Configuration

### Tous les paramètres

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

### Développement et production

#### Développement

```python
host(agent, reload=True, trust="open")
```

#### Production

```python
host(agent, workers=4, trust="strict")
```

## Configuration avec host.yaml

Rangez la configuration dans un fichier YAML plutôt que dans des paramètres de code. Il est généré par `co init` ou `co create`.

### Configuration de base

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

### Priorité de la configuration

Les réglages sont chargés dans cet ordre (le plus prioritaire en premier) :

1. **Paramètres du code** : `host(agent, port=9000)`

2. **Fichier de configuration** : `.co/host.yaml`

### Métadonnées de l’agent

Utilisées par l’endpoint `/info` et les messages ANNOUNCE pour la découverte des agents :

Avec le premier ANNOUNCE de chaque connexion au relais, l’hôte publie aussi un profil d’affichage : nom, outils, modèle et **uniquement les skills du projet** (`.co/skills/`). Les skills de `~/.co/skills` et les skills intégrés ne quittent jamais la machine. Le relais conserve le profil et le sert avec la fiche de l’agent : les annuaires affichent donc son nom et ses skills même quand il est hors ligne.

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### Niveaux de confiance

| Niveau | Comportement | Cas d’usage |
| --- | --- | --- |
| open | Accepte toutes les requêtes | Développement |
| careful | Recommande une signature, accepte les requêtes non signées | Préproduction/par défaut |
| strict | Exige une signature valide | Production |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### Configuration avancée de la confiance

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

Quand le CONNECT d’un inconnu se présente au contrôle d’accès, l’hôte envoie `ONBOARD_REQUIRED` et met ce CONNECT de côté. Après un `ONBOARD_SUBMIT` vérifié (code d’invitation ou paiement), l’hôte termine lui-même ce CONNECT et envoie `CONNECTED` : le message en attente du client reprend automatiquement. Pas de second CONNECT, pas de renvoi. La séquence complète est décrite sur la [page du protocole](/websocket-protocol).

### Listes de contrôle d’accès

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

### Réglages du serveur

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

### Limites d’envoi de fichiers

Contrôlez la taille des fichiers envoyés à l’endpoint `/input` et au WebSocket `/ws` :

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### Traitement d’images

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### Analyse de vidéos

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### Traitement de documents

```yaml
max_file_size: 10
max_files_per_request: 50
```

### Exemple complet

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

### Bonnes pratiques

- **✓ À FAIRE :** commiter `host.yaml` dans le gestionnaire de versions
- **✗ À ÉVITER :** mettre des secrets dans `host.yaml` ; utilisez plutôt `.env`
- **✓ À FAIRE :** commencer simple et ajouter de la complexité au besoin
- **✗ À ÉVITER :** commiter `whitelist.txt` ou `blacklist.txt` dans git

## Référence de l’API

| Paramètre | Type | Par défaut | Description |
| --- | --- | --- | --- |
| agent | Agent | obligatoire | L’agent à héberger |
| trust | str \| Agent | "careful" | Niveau de confiance, politique ou agent |
| blacklist | list | None | Adresses toujours refusées |
| whitelist | list | None | Adresses toujours acceptées |
| port | int | 8000 | Port du serveur HTTP |
| workers | int | 1 | Nombre de processus workers |
| result_ttl | int | 86400 | Durée de conservation des résultats (24 h par défaut) |
| relay_url | str | production | URL du serveur relais P2P |
| reload | bool | False | Rechargement automatique quand le code change |

## Déploiement

### Avec Uvicorn/Gunicorn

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

### Service systemd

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

## Prêt à héberger vos agents ?

Appelez simplement `host(agent)` et votre agent est en ligne.

[Se connecter à des agents](/connect) [En savoir plus sur les agents](/agent)

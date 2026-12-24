---
title: "Envoyer un e-mail depuis un agent Python | ConnectOnion"
description: "Envoyez des e-mails depuis la boîte mail de votre agent, avec des échecs traçables et des nouvelles tentatives sans risque. Apprenez à utiliser send_email dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Envoyer un e-mail"
lead: "Envoyez depuis la boîte mail de votre agent, avec des échecs traçables et des nouvelles tentatives sans risque."
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

Option 2 : copier et personnaliser

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## Débogage rapide

Vérifiez d’où viennent réellement les identifiants, puis testez le même chemin CLI que celui de vos utilisateurs :

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

Si un envoi expire ou renvoie une réponse 5xx, conservez la clé de nouvelle tentative affichée et réutilisez-la avec `--idempotency-key`. Ne réessayez pas avec une nouvelle clé : la première requête a peut-être déjà été acceptée.

## Démarrage rapide

Votre premier e-mail en 30 secondes

Une ligne, c’est tout.

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Lancez-la :

Code

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Résultat

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

E-mail envoyé. Terminé.

## Le principe

### Ce que vous obtenez :

- **Une fonction simple** : `send_email(to, subject, message)`
- **Des identifiants gérés** : authentifiez-vous une seule fois avec `co auth`
- **Votre propre adresse e-mail** : une adresse unique pour chaque agent
- **Une livraison professionnelle** : bonne réputation et fiabilité

### La signature de la fonction

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

Trois paramètres. Rien d’autre.

## Exemples

### Notification simple

Code

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

Résultat

```
{'success': True, 'message_id': 'msg_124'}
```

### Code de vérification

Code

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

Résultat

```
{'success': True, 'message_id': 'msg_125'}
```

### Point d’avancement

Code

```python
send_email("team@example.com", "Build passed", "All tests green")
```

Résultat

```
{'success': True, 'message_id': 'msg_126'}
```

### Contenu HTML (automatique)

Code

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

Résultat

```
{'success': True, 'message_id': 'msg_127'}
```

## Votre adresse e-mail

Chaque agent reçoit automatiquement une adresse e-mail :

0x1234abcd@mail.openonion.ai

- Basée sur votre clé publique (10 premiers caractères)
- Un domaine professionnel avec une bonne réputation
- Générée pendant `co init`
- Activée avec `co auth`

### Vérifier votre adresse e-mail

Utilisez `co doctor` pour voir quelle source (projet ou globale) s’applique réellement, sans afficher les identifiants :

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### Cycle d’activation de l’e-mail

- **Générée** : l’adresse e-mail est créée pendant `co init`
- **Demande d’activation** : on vous propose d’activer l’adresse e-mail de votre agent
- **Active** : l’adresse est pleinement fonctionnelle après l’authentification

#### Deux façons d’activer :

Option 1 : activation immédiate (recommandée)

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

Option 2 : activer plus tard

```bash
co auth
```

### Vous voulez un nom personnalisé ?

Passez à une adresse e-mail personnalisée pour $0.99 :

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## Valeurs renvoyées

### ✓ Succès

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ Échec

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### Erreurs courantes :

- `"Rate limit exceeded"` - Vous avez atteint votre quota
- `"Invalid email address"` - Vérifiez le destinataire
- `"Authentication failed"` - Le jeton a expiré, lancez `co auth`
- `"Email not activated"` - Lancez `co auth` pour activer l’adresse

## Utilisation avec un agent

Donnez à votre agent la possibilité d’envoyer des e-mails :

```python
from connectonion import Agent, send_email

# Create an agent with email capability
agent = Agent(
    "customer_support",
    tools=[send_email],
    system_prompt="You help users and send them email confirmations"
)

# The agent can now send emails autonomously
response = agent.input("Send a welcome email to alice@example.com")
# Agent sends: send_email("alice@example.com", "Welcome!", "Thanks for joining...")
```

### Exemple concret de surveillance

```python
from connectonion import Agent, send_email
import time

def check_system_status() -> dict:
    """Check if the system is running properly."""
    cpu_usage = 95  # Simulated high CPU
    return {"status": "warning", "cpu": cpu_usage}

# Create monitoring agent
monitor = Agent(
    "system_monitor",
    tools=[check_system_status, send_email],
    system_prompt="Monitor system health and alert admin@example.com if issues"
)

# Agent checks system and sends alerts
monitor.input("Check the system and alert if there are problems")
# Agent will:
# 1. Call check_system_status() 
# 2. See high CPU (95%)
# 3. Call send_email("admin@example.com", "Alert: High CPU", "CPU at 95%...")
```

## Exemple complet

Voici un exemple concret qui envoie différents types d’e-mails :

```python
from connectonion import send_email

# Welcome email
result = send_email(
    "new_user@example.com",
    "Welcome to our platform!",
    "We're excited to have you. Check out our docs to get started."
)
print(f"Welcome email: {result['success']}")

# Alert notification
result = send_email(
    "admin@example.com",
    "🚨 High CPU usage detected",
    "Server CPU at 95% for the last 5 minutes"
)
print(f"Alert sent: {result['success']}")

# Daily report with HTML
result = send_email(
    "team@example.com",
    "Daily Summary",
    """
    <h2>Today's Metrics</h2>
    <ul>
        <li>Users: 1,234</li>
        <li>Revenue: $5,678</li>
        <li>Uptime: 99.9%</li>
    </ul>
    """
)
print(f"Report sent: {result['success']}")
```

## Les détails

### Quotas

- Offre gratuite : 100 e-mails par mois
- Offre Plus : 10 000 e-mails par mois
- Offre Pro : 50 000 e-mails par mois

### Limite d’envoi

Une limite automatique évite les abus :

- Renvoie une erreur quand la limite est dépassée
- Remise à zéro chaque mois
- Aucune configuration nécessaire

### Types de contenu

- Texte brut
  Envoyez simplement une chaîne
- HTML
  Détecté automatiquement à partir des balises
- Mixte
  HTML avec une version en texte brut de secours

### Adresse d’expédition

- Offre gratuite :
  0x{key_prefix}@mail.openonion.ai
- Nom personnalisé :
  yourname@mail.openonion.ai

### En coulisses

- Authentification avec `co auth`
- `co doctor` indique l’ordre de priorité des identifiants sans les exposer
- Utilise l’API Resend pour la livraison
- Nouvelles tentatives idempotentes quand la même clé est réutilisée
- Renvoie des Request ID pour l’assistance et le suivi
- SPF/DKIM configurés

## Dépannage

### Vérifier la source réelle des identifiants

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

Si les identifiants sont absents ou expirés, lancez `co auth`, puis relancez doctor.

### Rechercher les erreurs

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

Transmettez le Request ID à l’assistance. Ne réutilisez la même clé d’idempotence que pour renvoyer exactement le même message.

### La boîte d’envoi est signalée comme indisponible

L’envoi et la liste des e-mails envoyés sont deux fonctions distinctes du backend. Lors d’un déploiement progressif, l’envoi peut réussir alors que `co email sent` signale que son endpoint n’est pas encore déployé.

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## Philosophie

Une fonction, un but : envoyer un e-mail

Pas de modèles à apprendre. Pas de fichiers de configuration. Pas d’API complexes.

Juste `send_email(to, subject, message)`.

Garder simples les choses simples.

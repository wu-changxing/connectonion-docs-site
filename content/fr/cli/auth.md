---
title: "co auth : se connecter et utiliser les modèles gérés | ConnectOnion"
description: "Configurez une seule fois les modèles gérés, sans clé de fournisseur. La commande authentifie votre agent auprès d’OpenOnion et active le préfixe de modèle co/ pour tous les fournisseurs."
heading: "co auth"
lead: "Configurez une seule fois les modèles gérés, sans clé de fournisseur. La commande authentifie votre agent auprès d’OpenOnion et active le préfixe de modèle co/ pour tous les fournisseurs."
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**Démarrage rapide :** lancez `co auth` une fois, puis utilisez `co/gpt-5`, `co/claude-sonnet-4-5` ou `co/gemini-3.7-flash`. Vous n’avez aucune clé d’API à gérer.

## Démarrage rapide

Deux commandes suffisent pour toute la configuration :

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co auth` est obligatoire avant d’utiliser un modèle `co/`. `co auth google` est facultatif : il ne sert qu’aux outils Gmail et Agenda.

## Ce que fait `co auth`

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### En coulisses

- 1. Authentifie votre agent et enregistre un jeton sécurisé
- 2. Le jeton est enregistré dans `~/.co/keys.env` sous le nom `OPENONION_API_KEY`
- 3. Si votre projet a un `.env`, il est mis à jour aussi
- 4. `~/.co/keys.env` reçoit `AGENT_EMAIL` et `IS_EMAIL_ACTIVE=true`

Après l’exécution, votre `~/.co/keys.env` ressemble à ceci :

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## Ce que fait `co auth google`

Connectez un compte Google pour que vos agents puissent envoyer des e-mails avec Gmail et lire Agenda :

```bash
co auth google
```

- La version candidate 1.8.3 demande l’accès à **Gmail, Drive, Agenda et YouTube** ; utilisez --scopes pour restreindre le consentement
- Ouvre votre navigateur pour l’autorisation OAuth
- N’enregistre les identifiants qu’en local, dans `~/.co/keys.env` et dans le .env du projet s’il existe
- Relancer la commande passe à un autre compte Google
- Voir [Intégration Google](/google-integration) pour les détails

## Utiliser les modèles gérés (préfixe `co/`)

Une fois l’authentification faite, utilisez n’importe quel modèle `co/`, sans clé d’API de fournisseur :

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

Cela fonctionne avec tous ces fournisseurs :

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash (par défaut)
- co/gemini-3-pro-preview

## Dépannage

### Le jeton est absent ?

Relancez `co auth` : la commande renouvelle votre `OPENONION_API_KEY` dans `~/.co/keys.env`.

### Un problème de réseau ?

Réessayez ou vérifiez votre connexion. `co auth` doit pouvoir joindre `oo.openonion.ai`.

### Global ou projet

`co auth` préfère un dossier `.co` local s’il contient des clés ; sinon, la commande se rabat sur `~/.co`.

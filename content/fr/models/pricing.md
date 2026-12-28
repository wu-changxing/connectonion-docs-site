---
title: "Tarifs des clés gérées : GPT, Claude, Gemini | ConnectOnion"
description: "Les mêmes tarifs que les API officielles. Aucune marge, aucun frais caché. Vous ne payez que ce que vous utilisez. Apprenez à utiliser les clés gérées de ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Tarifs des clés gérées"
lead: "Les mêmes tarifs que les API officielles. Aucune marge, aucun frais caché. Vous ne payez que ce que vous utilisez."
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## Fonctionnement des clés gérées

- **1.** : ajoutez des crédits à votre compte : [achetez des crédits ici](https://o.openonion.ai/purchase) ou lancez `co purchase`
- **2.** : utilisez n’importe quel modèle avec le préfixe `co/` : `model="co/gemini-3.6-flash"`
- **3.** : les crédits sont débités au token, aux tarifs officiels des API. Ils n’expirent pas.

### Ajouter des crédits à votre compte

Offre gratuite disponible : mettez une étoile à notre dépôt GitHub et recevez $0.90 de crédits gratuits

## Modèles OpenAI

| Modèle | Entrée / 1M de tokens | Sortie / 1M de tokens | Idéal pour |
| --- | --- | --- | --- |
| `gpt-4o` | $2.50 | $10.00 | Modèle phare de la génération précédente |
| `gpt-4o-mini` | $0.15 | $0.60 | Le plus économique |

## Modèles Google Gemini

| Modèle | Entrée / 1M de tokens | Sortie / 1M de tokens | Idéal pour |
| --- | --- | --- | --- |
| `gemini-3.6-flash` par défaut | $1.50 | $7.50 | Modèle par défaut. Jusqu’au 2026-12-31 : $0.75 / $3.75 |
| `gemini-3.8-flash` | $1.50 | $7.50 | Le Gemini rapide le plus récent. Jusqu’au 2026-12-31 : $0.75 / $3.75 |
| `gemini-3.7-flash` | $1.50 | $7.50 | Ancien Gemini rapide. Jusqu’au 2026-12-31 : $0.75 / $3.75 |
| `gemini-3.5-flash` | $1.50 | $9.00 | Ancien Gemini rapide |
| `gemini-2.5-pro` | $1.25 | $10.00 | Solide en multimodal, contexte de 2M |
| `gemini-2.5-flash` | $0.30 | $2.50 | Meilleur rapport prix-performance |

## Modèles Anthropic Claude

| Modèle | Entrée / 1M de tokens | Sortie / 1M de tokens | Idéal pour |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | Le plus capable |
| `claude-haiku-4-5` | $1.00 | $5.00 | Le plus rapide des Claude |

## FAQ

### Y a-t-il une marge par rapport aux tarifs officiels des API ?

Aucune marge. Les prix ci-dessus sont les prix publics des fournisseurs. Pour les modèles gérés `co/`, `agent.total_cost` utilise la consommation normalisée par le backend et la grille tarifaire appliquée au moment du débit ; un modèle géré inconnu est refusé plutôt que facturé à un prix par défaut. Pour les appels directs à un fournisseur, l’estimation locale de compatibilité est conservée quand le modèle ne figure pas dans la table du logiciel client.

### Les crédits expirent-ils ?

Non. Les crédits n’expirent jamais. Utilisez-les quand vous voulez.

### Comment vérifier mon solde ?

Lancez `co status` dans votre terminal, ou ouvrez le [tableau de bord](https://o.openonion.ai/dashboard).

### Puis-je passer des clés gérées à mes propres clés, et inversement ?

Oui. Utilisez le préfixe `co/` pour les clés gérées, ou retirez-le pour utiliser vos propres clés d’API. Le code est le même, seul le nom du modèle change.

### Pour commencer

- **Crédits gratuits :** [mettez une étoile à notre dépôt](https://github.com/openonion/connectonion) et recevez $0.90 de crédits gratuits
- **Ajouter des crédits :** [achetez des crédits](https://o.openonion.ai/purchase) à partir de $0.99
- **Tous les modèles :** consultez le [catalogue complet des modèles](/models) pour leurs capacités et le guide de choix

---
title: "Protocole WebSocket OIP pour agents IA | ConnectOnion"
description: "Une seule connexion de navigateur authentifiée pour l’accueil des nouveaux venus, les sessions, les prompts, les approbations, les modes, les plans et l’activité des fournisseurs."
heading: "Protocole WebSocket OIP"
lead: "Une seule connexion de navigateur authentifiée pour l’accueil des nouveaux venus, les sessions, les prompts, les approbations, les modes, les plans et l’activité des fournisseurs."
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## Connexion

Le client signe `CONNECT`. Après les contrôles de confiance, le Host renvoie le descripteur exact du protocole et les profils de permission qui font autorité.

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## Compatibilité progressive

Le Host publie le même descripteur borné sur `/info`, accessible publiquement, avec `Cache-Control: no-store`, et React envoie son descripteur dans `CONNECT`. Un pair stable sans descripteur est traité comme l’ancien OIP 0.1 pendant la série de préversions 1.7.

Les événements additionnels inconnus et sans autorité sont ignorés. Une version annoncée mais incompatible produit une seule erreur typée, sans nouvelle tentative possible, et le socket se ferme : l’interface propose alors d’actualiser ou de mettre à jour au lieu d’entrer dans une boucle de reconnexion.

## Trames principales

| CONNECT | Authentifier et démarrer ou reprendre une session |
| --- | --- |
| INPUT | Envoyer le prochain prompt de l’utilisateur |
| APPROVAL_RESPONSE | Répondre à l’approbation d’outil en cours |
| mode_change | Demander un profil de permission du Host |
| INTERRUPT | Arrêter le tour actif de façon coopérative |
| OUTPUT | Terminer un tour et garder la session active |
| plan | Remplacer entièrement le plan, affiché à titre d’observation |
| provider_invocation | Regrouper l’activité native de Codex ou Claude Code |

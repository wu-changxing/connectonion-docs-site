---
title: "CLI SMS : lire les SMS d’un téléphone Android (co sms) | ConnectOnion"
description: "Associez un téléphone Android et lisez ses SMS en ligne de commande. Les messages sont déchiffrés sur votre ordinateur, pour vous ou pour un agent IA."
heading: "CLI SMS (`co sms`)"
source: "ae4b0b1cff7f"
---

`co sms` associe l’application OpenOnion Messages, lit les SMS déchiffrés en local et gère les identifiants révocables des téléphones.

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` signe un défi de courte durée avec l’identité Ed25519 du projet en cours. Scannez le QR code avec Android, comparez les six chiffres affichés sur les deux écrans, puis confirmez. Le téléphone reçoit un identifiant qui ne permet que l’envoi ; la clé privée de l’agent et les mots de récupération ne quittent jamais le projet.

Pour l’association, `--json` implique `--no-wait`, car un script ne peut pas prendre de façon sûre la décision humaine sur la clé de l’appareil. N’utilisez les API Python d’association que si l’appelant dispose d’un canal d’approbation authentifié équivalent.

La boîte de réception est déchiffrée à l’intérieur du processus en cours. Le corps des SMS et le champ de l’expéditeur restent des données non fiables, même quand leur texte chiffré était authentique. Le mode JSON conserve `trusted: false` ; le mode terminal retire les caractères de contrôle avant d’afficher le contenu des messages.

Voir [Outils de boîte de réception SMS](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md) pour les API Python, les limites du chiffrement de bout en bout, l’accusé de réception, la suppression et les limites de sécurité.

---
title: "Connecter un agent IA à Google (Gmail, Drive, Agenda) | ConnectOnion"
description: "Envoyez des e-mails via Gmail et lisez les événements de votre agenda depuis vos agents IA. Configuration en 30 secondes. Apprenez à utiliser l’intégration Google dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Une seule connexion Google, en local"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail, Drive, Agenda et YouTube partagent une même demande d’autorisation et une même connexion enregistrée en local.

Disponible dans ConnectOnion 1.8.3. Mettez à jour une fois, puis réutilisez votre connexion Google locale.

## Se connecter et choisir un outil

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | Scopes par défaut |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

L’identité demande aussi userinfo.email et userinfo.profile. Ce sont des autorisations larges pour les services pris en charge, et non pour toutes les API Google. Les scopes réellement accordés sont enregistrés ; une autorisation refusée n’est jamais considérée comme acquise.

```bash
co auth google --scopes youtube.readonly
```

## Les identifiants restent sur cet ordinateur

La CLI crée une clé éphémère et un callback en boucle locale. Le broker échange le code Google, chiffre les identifiants pour cette clé et les envoie directement à la CLI. Aucune ligne d’identifiants Google ni colonne de scopes n’est écrite en base.

Le jeton d’accès, le jeton d’actualisation, l’expiration, les scopes et l’adresse e-mail du compte sont enregistrés dans ~/.co/keys.env, ou AGENT_CONFIG_PATH/keys.env, avec des droits réservés au propriétaire. Un .env de projet déjà présent est aussi mis à jour. Si vous annulez, la connexion précédente est conservée.

L’actualisation envoie le jeton local au broker sans état via TLS. Le secret de l’application Google reste côté serveur ; les jetons des utilisateurs n’y passent que le temps de l’échange et n’y sont pas conservés comme identifiants durables. Les requêtes de contenu vont directement de l’ordinateur à Google.

## Vérifier avant d’écrire

Les modifications de l’agenda s’affichent en aperçu local tant que vous n’ajoutez pas --yes. Les envois YouTube et les changements de métadonnées exigent l’empreinte exacte de l’aperçu avec --confirm. L’envoi d’un brouillon Gmail demande une confirmation. L’envoi direct et la réponse dans Gmail, ainsi que les écritures dans Drive, s’exécutent immédiatement : ne les lancez que pour une action approuvée.

Agenda utilise l’agenda principal ; les créneaux libres couvrent 09:00–17:00 UTC et ne tiennent pas compte des autres participants. YouTube lit les métadonnées, pas la vidéo elle-même. L’autorisation accordée ne garantit ni l’acceptation d’un envoi, ni son traitement, ni le quota. TikTok n’est pas inclus.

## Mettre à jour et récupérer

Le broker a besoin de la version correspondante de la CLI, celle qui garde les jetons en local. Les anciens clients, qui interrogent le serveur ou actualisent sans corps de requête, doivent être mis à jour. Les lignes existantes de la base ne sont pas touchées : ni migrées, ni réinitialisées ; les jetons d’actualisation locaux existants restent utilisables.

```bash
co status
co auth google
```

Gardez le navigateur et la CLI sur le même ordinateur. La demande d’autorisation attend jusqu’à cinq minutes. N’affichez jamais les fichiers de jetons. Pour révoquer l’accès, utilisez les autorisations de votre compte Google et supprimez les entrées locales GOOGLE_* ; un tableau de bord ne peut pas effacer les identifiants de cet ordinateur.

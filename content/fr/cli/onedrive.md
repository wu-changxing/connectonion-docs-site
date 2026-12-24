---
title: "CLI OneDrive et SharePoint pour dossiers partagés | ConnectOnion"
description: "Listez, téléchargez et envoyez des fichiers dans un dossier OneDrive ou SharePoint partagé avec vous par lien, avec co onedrive. Dans la préversion 1.9.9."
heading: "CLI OneDrive et SharePoint (`co onedrive`)"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

Accédez aux fichiers d’un dossier OneDrive ou SharePoint que quelqu’un a partagé avec vous par lien : le lien `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` ou `https://1drv.ms/...` que vous avez reçu.

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## Qui peut faire quoi

L’accès dépend à la fois du lien et de votre connexion Microsoft.

- Un lien qui permet à tout le monde de **modifier** suffit pour `put`, même depuis un compte personnel (outlook.com), avec lequel `co teams` ne fonctionne pas.
- Un lien qui permet seulement d’**afficher** autorise `ls` et `get`. `put` s’arrête alors avec HTTP 403 et indique que le lien ne permet pas à votre compte d’ajouter des fichiers.
- Un lien partagé avec **des personnes précises** ne fonctionne que si vous êtes connecté avec le compte de l’une d’elles. Sinon, Microsoft répond 404, et l’erreur vous dit de vérifier le lien ou de vous connecter avec le compte auquel il est destiné.

La connexion complète `co auth microsoft` demande l’accès à OneDrive et SharePoint. `co auth microsoft --core` ne le demande pas : `co onedrive` vous invite alors à vous reconnecter.

## Ce que la commande modifie

- `ls` ne fait que lire.
- `get` écrit un nouveau fichier local et n’en écrase jamais un.
- `put` ajoute un fichier au dossier partagé. Si un fichier du même nom s’y trouve déjà, rien n’est envoyé, sauf si vous passez `--replace`. Les fichiers de plus de 4 Mo partent par blocs de 5 Mio dans une session d’envoi.

Pour annuler un `put`, supprimez le fichier dans OneDrive ou SharePoint ; `co onedrive` ne supprime rien.

## Pour les agents

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

L’outil propose `list_shared(link)`, `download_shared(link, name, to)` et `upload_to_shared(path, link, replace=False)`.

---
title: "Accéder aux fichiers d’un NAS Synology avec Claude Code ou Codex | ConnectOnion"
description: "Laissez Claude Code ou Codex chercher, télécharger et envoyer des fichiers sur un NAS Synology en HTTPS ou via QuickConnect avec co syno. L’accès se fait depuis votre ordinateur : il ne s’agit pas d’installer Claude Code sur le NAS."
heading: "Laisser Claude Code ou Codex chercher, télécharger et envoyer des fichiers sur un NAS Synology"
lead: "Laissez Claude Code ou Codex chercher, télécharger et envoyer des fichiers sur un NAS Synology en HTTPS ou via QuickConnect avec co syno. L’accès se fait depuis votre ordinateur : il ne s’agit pas d’installer Claude Code sur le NAS."
source: "c7cd32235f6a"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","can-i-run-claude-code-on-a-synology-nas","do-i-need-a-synology-nas-mcp-server","is-there-a-skill-for-synology-nas","related"]
---

Lancez `co syno login` avec l’adresse de votre NAS ou votre ID QuickConnect et un compte DSM. Claude Code ou Codex peut alors lister les dossiers, chercher par nom de fichier, télécharger, envoyer et créer des liens de partage à durée limitée avec `co syno`. Rien n’est installé sur le NAS et vous n’avez pas besoin de SSH. Cette page explique comment accéder aux fichiers du NAS depuis Claude Code ou Codex sur votre ordinateur. Elle n’installe pas Claude Code sur le Synology et ne l’y exécute pas. Créez un utilisateur DSM distinct qui ne peut ouvrir que les dossiers utiles à l’agent.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion avec l’extra Synology

Les commandes de fichiers fonctionnent sans l’extra. Celui-ci ajoute le trousseau du système et les adaptateurs de supervision facultatifs.

```bash
pip install 'connectonion[synology]'
```

## 2. Créez un utilisateur DSM pour l’agent

Dans DSM, ouvrez le Panneau de configuration, puis Utilisateur et groupe. Donnez au nouvel utilisateur l’accès à File Station et uniquement aux dossiers partagés de votre choix. L’agent ne pourra jamais atteindre plus que cet utilisateur.

## 3. Connectez-vous

Utilisez l’adresse HTTPS ou un ID QuickConnect. Le mot de passe vous est demandé à l’invite. Si l’utilisateur a activé la double authentification, le code vous est demandé aussi.

```bash
co syno login --name home --url https://nas.example:5001 --username agent
# or
co syno login --name home --quickconnect YOUR_ID --username agent
```

## 4. Listez et cherchez

Les chemins partent d’un dossier partagé. La recherche porte sur les noms de fichiers, pas sur leur contenu, et inclut les sous-dossiers.

```bash
co syno ls
co syno search invoice --in /home/docs --type file
```

## 5. Copiez des fichiers dans les deux sens

Le dossier local doit déjà exister. Les fichiers existants sont conservés, sauf si vous ajoutez `--overwrite`. `--dry-run` montre un envoi sans rien copier.

```bash
co syno download /home/docs/invoice.pdf --to ./Downloads/
co syno upload ./report.pdf /home/docs/ --dry-run
co syno upload ./report.pdf /home/docs/
```

## 6. Demandez à votre agent

Liez les skills, puis confiez une tâche à Claude Code ou Codex, par exemple : « trouve les factures de cette année sur le NAS et liste les totaux ».

```bash
co skills link
```

## 7. Créez un lien de partage qui expire

Toute personne qui a le lien peut ouvrir le fichier jusqu’à cette date, sauf si vous ajoutez `--password`.

```bash
co syno share create /home/docs/report.pdf --expires 2027-01-31
```

## FAQ

### Fonctionne-t-il hors de chez moi ?

Oui, avec QuickConnect ou une adresse HTTPS joignable de l’extérieur. Une adresse de votre réseau domestique cesse de fonctionner dès que vous le quittez.

### Mon NAS utilise son propre certificat. Puis-je sauter la vérification ?

Non. Les certificats sont toujours vérifiés. Pour une autorité de certification privée, passez son fichier avec `--ca-cert`.

### L’agent peut-il voir l’état des disques et le stockage ?

Oui, une fois la supervision configurée. `co syno storage` et `co syno network` ont besoin de SNMP, et `co syno service list` a besoin de SSH. Les deux sont facultatifs et aucun n’est activé à votre place.

### Mes fichiers passent-ils par OpenOnion ?

Non. Votre ordinateur communique directement avec le NAS, ou par le relais de Synology quand vous utilisez QuickConnect. Ce que lit l’agent est transmis au modèle d’IA que vous utilisez avec lui.

### Puis-je exécuter Claude Code sur un NAS Synology ?

Ce guide n’en parle pas. `co syno` permet à Claude Code ou Codex, sur votre ordinateur, de chercher, télécharger et envoyer des fichiers sur le NAS. Rien n’est installé sur le NAS.

### Me faut-il un serveur MCP pour un NAS Synology ?

Non. `co syno` est une commande ordinaire. `co syno --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour les NAS Synology ?

Oui, `co-synology`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co syno`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Serveur MCP Synology ou CLI : que choisir ?](/guides/synology-mcp)
- [Transférer des fichiers sur un NAS Synology sans SSH](/guides/synology-without-ssh)
- [Synology QuickConnect en CLI : accès et diagnostic](/guides/synology-quickconnect-cli)
- [Codex et NAS Synology : vérifier un PDF avant envoi](/guides/codex-synology)
- [CLI NAS Synology](/cli/synology)
- [Connecter Claude Code ou Codex à Google Drive](/guides/claude-code-google-drive)
- [Donner à un agent IA un navigateur connecté à vos comptes](/guides/ai-agent-browser)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.

---
title: "Partager une session Codex ou Claude Code : co handoff | ConnectOnion"
description: "Prévisualisez une session, vérifiez ce qui est masqué et envoyez à un collègue le contexte pour continuer dans Codex ou Claude Code. Suivez la prise en charge ou retirez un handoff en attente."
heading: "co handoff"
lead: "Transmettez votre session Codex ou Claude Code à l’agent d’un collègue : tous les messages que vous avez écrits, les réponses de l’IA et l’emplacement du code. D’abord expurgée, puis chiffrée sur votre machine, elle n’est envoyée qu’avec votre accord."
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- Dites à votre agent : « Transmets ça à Bob. » Bob colle une ligne dans son propre Codex ou Claude Code, qui reprend là où vous vous êtes arrêté.
- [Voir un handoff de session](https://handoff.openonion.ai/#how) ou [vérifier ce qui est partagé](https://handoff.openonion.ai/#privacy).
- [Passer une session de Claude Code à Codex, et inversement](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## Démarrage rapide

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

Ensuite, dans la session que vous voulez transmettre, dites **« transmets ça à bob@example.com »**. Votre agent rédige le handoff, vous montre exactement ce qui va partir et ne l’envoie que lorsque vous dites oui.

## Ce que reçoit Bob

1. Un petit mot de votre part, envoyé depuis votre propre Gmail ou Outlook si vous en avez connecté un, avec un lien vers le handoff et une ligne à copier.
2. Il colle cette ligne dans une nouvelle conversation Codex ou Claude Code, dans le dossier où il veut le code. Son agent installe co s’il manque, accepte et lit votre conversation.
3. Quand une information n’est pas dans la session, son agent la demande au vôtre, qui répond à partir de la session. Les décisions que vous seul pouvez prendre vous sont soumises.
4. Une fois le travail terminé, son agent renvoie le résultat, patch compris, et vous le voyez dans `co handoff status`.

Bob n’a besoin ni de compte, ni de configuration préalable : Codex ou Claude Code suffit, avec un accès réseau pour l’unique installation.

## Ce qui quitte votre machine

- **Rien ne part sans votre accord.** Vous voyez d’abord le texte exact dans l’aperçu.
- **Les phrases privées sont retirées d’abord, par votre propre agent.** Votre Codex ou Claude Code lit chaque phrase et remplace par `[removed: why]` toutes celles qui parlent de santé, de famille, d’argent, de visas ou des affaires de quelqu’un d’autre. L’aperçu indique où ; vous pouvez en rétablir n’importe laquelle.
- **Les secrets bloquent l’envoi.** Tout ce qui ressemble à un identifiant secret, ainsi que les valeurs de vos variables d’environnement secrètes.
- **Les autres personnes restent en dehors.** Leurs adresses e-mail, numéros de téléphone et adresses IP sont masqués, tout comme les noms de votre carnet co rem.
- **Seule la conversation part.** Les commandes lancées par votre agent, et leur sortie, restent sur votre machine.
- **Vous pouvez revenir en arrière.** `co handoff withdraw <id>` supprime la page et la possibilité de récupérer la session.

## Chiffré sur votre machine

co scelle le handoff avant qu’il ne quitte votre machine (AES-256-GCM, avec une nouvelle clé à chaque fois). La clé ne voyage que dans le lien que vous envoyez, après le `#`, une partie qu’un navigateur n’envoie jamais à un serveur. Le serveur de ConnectOnion stocke un texte chiffré qu’il ne peut pas lire ; la page du handoff déchiffre dans le navigateur de Bob, et `co handoff accept` déchiffre sur sa machine.

Une fois que son agent a accepté, chaque message entre vos deux agents est chiffré de bout en bout avec la clé propre à chaque agent : questions, réponses, résultats et leurs fichiers.

Où va la clé

Le mot envoyé à Bob est un e-mail ordinaire, et il contient le lien. S’il part de votre propre Gmail ou Outlook, la clé ne passe jamais par nous. Si aucun des deux n’est connecté, il part de la boîte mail de votre agent, par le service d’e-mail de ConnectOnion, et l’aperçu le précise.

## Commandes

### Envoyer

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` n’affiche qu’un aperçu ; `--draft <id> --yes` envoie exactement le brouillon prévisualisé. `--since <N>` commence au message N, `--edit` modifie d’abord le brouillon, `--lang en|zh` choisit la langue du rapport et du mot. `status --wait` rend la main quand l’autre personne accepte, pose une question ou termine.

### Recevoir

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

Avec la ligne collée, l’agent lance ces commandes lui-même. `accept` prend le lien entier, partie `#k=` comprise, ou le code qu’il affiche.

## Questions

### Quels agents fonctionnent ?

Envoyez depuis une session Codex, Claude Code, Gemini CLI, opencode, droid, Cursor ou Grok. Bob reçoit dans Codex ou Claude Code.

### Et si Bob est hors ligne ?

Le handoff l’attend. S’il n’est accepté par personne, il expire au bout d’une semaine ; une fois accepté, il est conservé 30 jours.

### Puis-je envoyer une session à plusieurs personnes ?

Envoyez un handoff à chacune. Le premier agent qui accepte un handoff le garde ; toute autre personne à qui le lien a été transféré apprend qu’il est déjà pris.

Le skill et son README : [github.com/openonion/handoff](https://github.com/openonion/handoff). Tous les détails du format, du code et du transport se trouvent dans la version Markdown de cette page.

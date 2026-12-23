---
title: "Donner sa propre adresse e-mail à un agent IA | ConnectOnion"
description: "co init donne à un agent IA sa propre boîte mail en 0x…@mail.openonion.ai, sans enregistrement DNS ni fournisseur d’e-mail. Envoyez avec co email send, lisez avec co email inbox, réservez un nom lisible."
heading: "Comment donner à un agent IA sa propre adresse e-mail"
lead: "co init donne à un agent IA sa propre boîte mail en 0x…@mail.openonion.ai, sans enregistrement DNS ni fournisseur d’e-mail. Envoyez avec co email send, lisez avec co email inbox, réservez un nom lisible."
source: "4411b8e87c36"
anchors: ["create-the-agent39s-identity","find-its-address","send-an-email","read-what-arrives","claim-a-readable-name-optional","faq","do-i-need-to-set-up-dns-or-an-email-provider","can-people-reply-to-the-agent","can-another-account-use-the-same-address","how-is-this-different-from-connecting-gmail","related"]
---

Lancez `co init`. L’agent reçoit une paire de clés, une adresse 0x et une boîte mail en `0x…@mail.openonion.ai`. OpenOnion héberge la boîte : vous n’avez besoin ni d’un compte chez un fournisseur d’e-mail, ni d’enregistrements DNS. L’agent envoie avec `co email send` et lit avec `co email inbox`. Pour une adresse lisible, `co email name <name> --buy` réserve `name@openonion.ai`, payé avec vos crédits.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Créez l’identité de l’agent

`co init` génère la paire de clés et vous connecte, ce qui active la boîte mail.

```bash
pip install connectonion
co init
```

## 2. Trouvez son adresse

`co status` affiche l’adresse de l’agent, son adresse e-mail et le solde de crédits.

```bash
co status
# │ Email: 0xcbef…@mail.openonion.ai
```

## 3. Envoyez un e-mail

Destinataire, objet, corps du message.

```bash
co email send alice@example.com "Hello" "Sent by my agent."
```

## 4. Lisez ce qui arrive

La lecture ne marque pas un message comme lu, sauf si vous passez `--mark-read`.

```bash
co email inbox --unread
co email read 42
```

## 5. Réservez un nom lisible (facultatif)

Vérifiez si un nom est libre et combien il coûte, puis réservez-le. Le montant est prélevé sur vos crédits OpenOnion.

```bash
co email name support
co email name support --buy
```

## FAQ

### Dois-je configurer un DNS ou un fournisseur d’e-mail ?

Non. La boîte mail est un service hébergé par OpenOnion : il n’y a ni enregistrement SPF, DKIM ou MX, ni compte SendGrid ou Resend à créer.

### Peut-on répondre à l’agent ?

Oui. Les réponses arrivent dans la boîte de réception de l’agent : `co email inbox` les liste et `co email read` en affiche le contenu.

### Un autre compte peut-il utiliser la même adresse ?

Oui. `co email share` permet à un autre compte d’envoyer et/ou de lire avec l’une de vos adresses sans la déplacer, et `co email unshare` retire cet accès.

### Quelle différence avec la connexion à Gmail ?

Ici, c’est l’adresse propre à l’agent. Connecter Gmail avec `co auth google` permet au contraire à l’agent de travailler dans votre boîte mail.

## À lire aussi

- [Référence de co email](/cli/email)
- [Donner Gmail et Outlook à un agent IA](/guides/ai-agent-gmail)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.

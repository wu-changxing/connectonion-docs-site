---
title: "co proxy : prêter sa connexion Internet à un agent | ConnectOnion"
description: "Partagez la connexion Internet de cet ordinateur avec un agent que vous autorisez, pour qu’il navigue depuis votre réseau."
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

Prêtez la connexion Internet de cet ordinateur à un agent que vous autorisez.

Si l’agent distant n’a besoin que de résultats de recherche ou d’une page en Markdown, utilisez la [CLI de recherche web pour agents IA](/cli/search) plutôt qu’une session de navigateur complète.

Un navigateur qui tourne sur un serveur accède à Internet depuis une adresse de centre de données. En partageant votre connexion, vous faites partir son trafic d’*ici* :

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

Démarrez ensuite la session distante en passant par elle :

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct` (la valeur par défaut) laisse l’hôte sur sa propre connexion.

Toutes les adresses ci-dessus deviennent facultatives dès que `co remote-browser config 0xHOST` en a mémorisé une ; `co proxy share`, `stop` et `diagnose` utilisent alors celle-ci.

## Comment la connexion s’établit

C’est votre ordinateur qui appelle l’hôte. Rien n’écoute ici : cela fonctionne donc derrière une box ou le NAT d’un hôtel, sans redirection de port ni tunnel. `co proxy share` ouvre le même WebSocket direct et signé que `co remote-browser`, s’y rattache avec une autorisation que vous signez (elle nomme l’hôte et une date d’expiration), puis répond aux requêtes de l’hôte sur ce socket : résous ce nom, connecte-toi à cette adresse, voici les octets.

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

La commande continue de tourner tant que le partage est rattaché. Si le socket tombe, elle se reconnecte avec des délais croissants (1 s, 2 s, ... jusqu’à 60 s) et se rattache avec une autorisation qui garde la même expiration ; pendant ce temps, `co proxy status` affiche `attached` ou `reconnecting`. Le partage prend fin quand vous l’arrêtez, quand `--ttl` est écoulé (24 h par défaut) ou quand le processus se termine.

Seule une connexion directe est acceptée. Le relais transporte des trames de contrôle, pas les octets des pages ; si l’hôte n’est joignable que par le relais, le partage le signale et continue d’essayer.

## Ce qui est partagé, et ce qui ne l’est pas

**Partagé :** un chemin sortant vers le web public, pour les destinations que la politique autorise déjà.

**Non partagé :** le réseau qui se trouve derrière votre connexion. Le partage applique la même politique de destination que la passerelle de sortie de l’hôte : un agent distant ne peut donc atteindre ni votre routeur, ni votre NAS, ni un service de votre ordinateur portable, ni quoi que ce soit sur votre réseau local. Ces requêtes reviennent avec `403 DESTINATION_ADDRESS_DENIED`. Prêter une connexion, ce n’est pas prêter un réseau, et le contrôle qui tient un appelant distant à l’écart du réseau privé de l’hôte est le même que celui qui le tient à l’écart du vôtre.

Rien ne lit votre profil de navigateur, vos cookies, vos fichiers ni vos identifiants. Le tunnel transporte des octets que le navigateur distant a déjà décidé d’envoyer et, en HTTPS, la session TLS reste de bout en bout : le partage connecte un socket et copie des octets ; il n’installe aucun certificat et ne voit pas le contenu des pages.

## Le DNS et les deux décisions

En mode `shared`, le serveur distant ne résout pas les destinations du navigateur. Sa passerelle privée demande au Laptop Proxy de résoudre le nom d’hôte. Le Laptop classe d’abord l’ensemble complet des réponses ; la passerelle distante classe le même ensemble de son côté et choisit une adresse numérique ; puis le Laptop classe à nouveau cette adresse numérique avant d’ouvrir le socket public.

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

Le WTF Browser distant bénéficie ainsi du DNS et de la limite d’IP publique du Laptop, sans qu’il faille se fier à la décision d’une seule des deux machines. La résolution DNS des destinations par Chromium, QUIC et l’UDP WebRTC hors proxy sont désactivés, et le navigateur ne peut pas se rabattre sur le proxy Direct.

## Options

| Option | Ce qu’elle fait |
| --- | --- |
| `--json` | l’enveloppe complète et stable, pour les scripts et les agents |
| `--ttl SEC` | arrête automatiquement le partage après cette durée (par défaut : 24 h) |

`co proxy stop` envoie une demande d’arrêt authentifiée au partage en cours, attend qu’il se détache et se termine, et n’annonce la réussite qu’à ce moment-là. Supprimer un état périmé n’est pas considéré comme l’arrêt d’un partage.

`co proxy diagnose` distingue trois cas : rien n’a jamais été partagé, le processus de partage a disparu, ou le processus est vivant mais pas rattaché en ce moment. Pour chacun, il donne l’unique commande qui règle le problème.

## Sécurité

- **C’est vous qui signez l’autorisation.** Le rattachement transporte une autorisation signée par l’identité de cet ordinateur, qui nomme l’hôte comme détenteur et porte une expiration. L’hôte refuse une autorisation destinée à un autre hôte, une autorisation expirée ou une autorisation signée par quelqu’un d’autre que l’identité présente sur le socket : une autorisation copiée ne sert donc à rien à celui qui l’a copiée.
- **Seules vos propres sessions l’utilisent.** L’hôte indexe les partages rattachés par votre adresse. `co remote-browser start --proxy shared` lancé avec votre identité utilise votre partage ; la session de personne d’autre ne le peut.
- **Signé dans un sens, TLS dans les deux.** Vos trames vers l’hôte sont signées en Ed25519, comme toutes les autres commandes. Les trames que l’hôte vous renvoie ne sont pas signées : elles arrivent dans la session TLS que vous avez ouverte vers un point d’accès dont vous avez déjà vérifié l’identité, et personne d’autre ne peut rien injecter dans ce socket.
- **Limité.** Le nombre de flux par partage et d’octets par trame est plafonné ; les valeurs `max_bytes` et `expires_at` d’une autorisation sont appliquées sur l’hôte, et le partage s’arrête de lui-même à `--ttl`.
- **Une politique aux deux bouts.** Chaque destination est classée sur l’hôte, puis de nouveau sur votre ordinateur. Votre réseau local reste à vous.

## Vérifié

Un navigateur sur un serveur Google Cloud, lancé avec la politique de sortie privée et sans repli direct, qui sort par un ordinateur portable à Sydney :

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

La même requête sans le partage renvoie l’adresse du serveur, et c’est toute la raison d’être de cette commande.

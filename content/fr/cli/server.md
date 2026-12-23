---
title: "co server : déployer sur vos propres serveurs | ConnectOnion"
description: "Enregistrez une machine, contrôlez-la à l’avance avec le nom de l’exigence non remplie, puis déployez dessus avec co deploy --to."
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

Un serveur qui vous appartient, *sur lequel* on déploie, et non un conteneur reconstruit puis jeté à chaque fois.

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## Pourquoi un serveur plutôt qu’un conteneur

Un conteneur hébergé est reconstruit et redémarré à neuf à chaque déploiement (ConnectOnion Cloud fonctionnait ainsi jusqu’à son arrêt le 21 décembre 2026). Un serveur qui vous appartient vous apporte :

- **une identité qui survit.** Un nouveau déploiement créait auparavant une nouvelle adresse d’agent, ce qui changeait son adresse e-mail et annulait toutes les relations de confiance que d’autres agents lui avaient accordées.
- **un historique continu.** `.co/logs/` et `.co/evals/` sont ce qu’un Control Center montre du passé.
- **une correction faite à la main à 2 h du matin et toujours là le lendemain.** Quand l’image fait référence, cette correction est perdue au déploiement suivant.

Sur votre propre serveur, le déploiement synchronise le code et redémarre une unité systemd. `.co/` n’est jamais touché : les trois points sont donc garantis.

## co server new

Fait créer un serveur pour vous et l’enregistre en local, pour que vous n’ayez jamais à taper d’adresse IP. La commande affiche le prix et le mode de facturation, puis demande votre accord.

Le mode de facturation d’un serveur est décidé par le backend, et la question posée énonce celui qui s’applique. La CLI le lit dans `/servers/pricing` et n’annonce jamais un mode de facturation alors que le backend s’apprête à en utiliser un autre :

- **Au mois, d’avance** (oo-api avec facturation mensuelle) : le premier mois est facturé à la création du serveur ; chaque mois suivant est prélevé sur vos crédits à son début ; une destruction rembourse la partie non utilisée du mois.
- **12 mois d’avance** (le backend précédent) : l’année est facturée à la création, et la question affiche `$30 / month — $360.00 for 12 months, charged now`.

Avec le backend mensuel :

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

Le premier mois est facturé à la création du serveur, et la date jusqu’à laquelle il est payé s’affiche une fois le serveur créé. Chaque mois suivant est prélevé sur vos crédits à son début. Votre solde doit couvrir ce premier mois, et le compte ne doit rien devoir ; s’il est insuffisant, la commande s’arrête (avant de poser la question, quand elle peut le savoir), rien n’est créé et rien n’est facturé. Si la machine ne peut pas être créée, le mois est intégralement remboursé. `--yes` saute la question ; c’est la seule option qui le fait.

La machine est créée par défaut à **Sydney**, démarre sous Ubuntu 24.04 et porte la clé SSH dérivée de votre phrase de récupération ; rien d’autre n’est installé. Le premier `co deploy --to` met en place python, le venv, systemd et Caddy.

| Option |  |
| --- | --- |
| `--machine e2-medium` | une autre taille ; la liste et les prix viennent du backend |
| `--disk 200` | un disque plus grand, dans l’une des tailles que propose le backend (20 Go sont inclus) |
| `--region asia-southeast1` | créer le serveur ailleurs qu’à Sydney |
| `--yes` | sauter la confirmation du prix |

Un `--machine` inconnu liste ce qui est en vente avec le prix mensuel : `co server new prod --machine list` est donc la façon de voir les tailles. `e2-standard-4` (16 Go) et `e2-highmem-4` (32 Go) sont destinés aux agents qui font tourner des navigateurs ou des modèles.

Chaque région a son propre quota ; celui de Sydney est atteint après 4 serveurs actifs (un plafond de GCE sur les adresses externes, pas le nôtre). `--region` est donc aussi la solution quand vous l’atteignez :

```bash
co server new backup --region asia-southeast1
```

Avec le backend à 12 mois d’avance, `--disk` est refusé au lieu d’être ignoré, et la ligne du solde montre ce qui restera après le paiement.

## co server add

Enregistre une machine que vous avez déjà. La commande prend une **cible ssh, pas un identifiant** : elle passe par `ssh`, c’est donc votre agent SSH et `~/.ssh/config` qui font le travail.

```bash
co server add pi --ssh pi@192.168.1.50
```

Toute la suite utilise le même code que pour un serveur que nous avons créé. La seule différence : une machine enregistrée à la main n’a pas de nom d’hôte chez nous, et le déploiement ne lui configure donc pas https.

## co server ls

Ce sur quoi vous pouvez déployer, rapproché de ce qui vous est **facturé**.

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

Pour chaque serveur : le prix mensuel, la date jusqu’à laquelle il est payé (celle où le mois suivant est facturé) et tout montant dû. Sous le tableau, la commande indique si votre solde couvre le mois suivant de tous les serveurs réunis. Un serveur acheté sous l’ancienne formule de 12 mois affiche plutôt `prepaid until <date>`.

La création d’un autre serveur est refusée tant qu’un mois reste impayé, et le solde requis est le mois de ce serveur en plus d’un mois de tous ceux que vous avez déjà.

Un mois que votre solde ne peut pas payer suspend le serveur (arrêté, disque conservé) et, s’il reste impayé, le supprime. Pour un serveur en dette, `ls` affiche la date d’arrêt et la date de suppression : le `unpaid_since` du backend (la fin du plus ancien mois impayé) plus les jours prévus dans son calendrier `pricing.unpaid`. Un serveur remis en marche revient avec une nouvelle IP ; `ls` remarque que l’adresse ne correspond plus à votre entrée locale et affiche la ligne `co server add` qui la met à jour.

`~/.co/servers.yaml` est un cache ; c’est le backend qui fait foi. La ligne que seul le backend peut produire, **facturé mais pas enregistré ici**, est un serveur que vous payez et que `co` ne vous montrerait jamais autrement : créé sur un autre ordinateur, ou retiré avec `co server forget`.

Hors ligne ou sans authentification, la colonne BILLING est omise et vos cibles locales restent listées. « Nous n’avons pas pu demander » et « vous ne possédez rien » sont deux réponses différentes, jamais confondues.

## co server check

Un contrôle préalable, pour que « ça ne marche pas sur ma machine » garde une réponse. Ubuntu 24.04, python 3.11+, systemd, assez de disque ; la commande nomme l’exigence non remplie au lieu de signaler un échec générique.

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget ou destroy

Deux commandes, volontairement, car l’une arrête la facturation et l’autre non.

|  | ce qu’elle fait | la machine |
| --- | --- | --- |
| `co server forget prod` | retire l’entrée locale | continue de tourner et d’être facturée |
| `co server destroy prod` | la démantèle | disparaît ; la partie non utilisée du mois est remboursée (ancienne formule de 12 mois : la partie non utilisée de l’année) |

Une seule commande « remove » entraînerait l’une de ces deux erreurs selon son fonctionnement : vous croyez avoir cessé de payer et vous êtes toujours facturé, ou vous faites le ménage dans votre configuration et vous supprimez la production.

`destroy` vous demande de **retaper le nom**, pas de répondre y/N : un « y » réflexe est exactement ce qui provoque la seconde erreur. La commande annonce le montant du remboursement avant que vous tapiez, puis affiche le montant et l’avoir :

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

Un serveur dont le mois en cours n’a jamais été payé (il est dans ses jours de grâce) n’a rien à rembourser : ce sont les jours d’utilisation qui sont dus, et la commande indique le total que vous devez encore pour lui, prélevé à votre prochaine recharge. Un serveur sous l’ancienne formule de 12 mois rembourse plutôt la partie non utilisée de son année, sous forme de montant : `$150.41 of $360.00 refunded`.

## co server invoice

Chaque facturation mensuelle, et le dernier mois partiel d’un serveur détruit, a sa facture.

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

Les mois sont en UTC et la sélection se fait sur la date d’émission de la facture. `--all` sans `--month` désigne le mois en cours. Tous les montants et toutes les lignes viennent du backend ; la CLI n’additionne rien. `--pdf` écrit ce texte sur des pages A4, chaque facture commençant sur sa propre page, avec retour à la ligne des lignes longues. `--pdf` sans numéro ni mois écrit la facture du serveur s’il n’en a qu’une, et refuse de deviner s’il y en a plusieurs. `--pdf` et `--json` ne se combinent pas, et `--all` n’accepte pas de nom de serveur.

Le PDF utilise la police Courier intégrée, qui ne dessine que les textes d’Europe occidentale (le jeu de caractères cp1252). Un nom ou une adresse de facturation dans une autre écriture, comme le chinois, est omis du PDF, avec une ligne qui le signale, et l’adresse du compte s’affiche à sa place ; `co server invoice <name> <number>` affiche le texte complet. Un backend qui facture encore 12 mois d’avance n’émet pas de factures de serveur, et la commande le dit.

## Ce qui se trouve sur le serveur

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

Les chemins listés dans le `.gitignore` à la racine du projet sont aussi conservés. Servez-vous-en pour les dossiers générés à l’exécution à l’intérieur du projet, comme `work/` ou `state/`.

`systemctl` apporte ce à quoi servait le conteneur : `Restart=always` pour repartir après un plantage, `enable` pour démarrer avec la machine, journald pour les logs.

## Voir aussi

- [deploy.md](../network/deploy.md) : les trois façons de déployer
- [host.md](../network/host.md) : ce que fait `host()`

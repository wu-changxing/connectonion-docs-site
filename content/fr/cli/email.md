---
title: "co email : référence de la CLI | ConnectOnion"
description: "Commandes de la boîte mail du compte, budgets d’envoi explicites, reprise par vérification du statut et gestion des adresses."
heading: "E-mail OpenOnion"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email` et [OO Mail](https://mail.openonion.ai) utilisent le même compte, la même boîte mail et la même API serveur. L’identité globale sélectionnée est utilisée par défaut ; utilisez `co --env-file PATH email ...` pour choisir explicitement un compte de projet. L’aide sert de référence des commandes : `co email --help`.

## Les e-mails au quotidien

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address` limite la boîte de réception à une seule adresse. Si l’adresse n’appartient pas à ce compte et qu’il n’a pas reçu d’accès en lecture, la commande sort avec une erreur qui liste les adresses de ce compte. L’API des e-mails reçus renvoie une page vide pour une adresse qu’elle ne veut pas confirmer : la commande vérifie donc la liste d’adresses du compte avant de conclure qu’il n’y a « aucun e-mail ».

Pour marquer des messages choisis comme lus :

```sh
co email mark-read 123 124
```

Pour marquer un message comme non lu :

```sh
co email mark-unread 123
```

Une réponse part immédiatement :

```sh
co email reply 123 "Thanks for the update."
```

Un transfert part lui aussi immédiatement :

```sh
co email forward 123 you@example.com "For your review."
```

La lecture dans Reçus et Envoyés récupère un enregistrement par ID, y compris des messages plus anciens que la page la plus récente. Lire ne change pas à soi seul l’état non lu. La lecture des messages reçus exige le point d’accès `/email/received/{id}` du backend ; le passage à non lu utilise `/email/s/mark-unread`. HTTP 404 et une authentification expirée ont chacun leur message de reprise.

La recherche examine une page limitée d’e-mails reçus : expéditeur, destinataire, objet et corps. Sa sortie indique le nombre de messages parcourus et l’offset ; utilisez l’offset suivant pour les messages plus anciens. Ce n’est pas un index de recherche sur tout le serveur. Les réponses et les transferts passent par la voie d’envoi idempotente existante, avec le texte brut cité. Ils partent immédiatement et n’ajoutent pas d’en-têtes RFC de fil de discussion. Les réponses acceptent de nouveaux fichiers. Les transferts incluent par défaut les pièces jointes d’origine.

## Pièces jointes

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

L’envoi accepte jusqu’à 100 fichiers et 20 Mio de pièces jointes au total. Utilisez les ID de pièces jointes donnés par `co email attachments`. Les téléchargements vérifient le SHA256 et s’enregistrent dans un nouveau fichier. Voir la [référence des pièces jointes](mail-attachments.md) pour Envoyés, le transfert, Python et l’extraction du texte brut.

## Connexion du navigateur

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open` ouvre le compte sélectionné sur votre ordinateur et affiche un **lien indépendant et encore inutilisé pour le téléphone**. La visite automatique sur l’ordinateur ne peut pas consommer le ticket du téléphone. Les terminaux interactifs affichent aussi son QR code. `co email open --qr` affiche un seul QR code/lien pour le téléphone et n’ouvre jamais le navigateur de l’ordinateur. `--no-browser` n’affiche sur stdout qu’une URL inutilisée, à copier ou à automatiser ; les diagnostics restent sur stderr.

Les liens fonctionnent une seule fois et restent valables dix minutes au plus, dans la limite de l’expiration de l’identifiant qui les a émis. Ouvrez le lien affiché directement dans Safari ou Chrome sur le téléphone, ou scannez-le avec l’appareil photo. C’est déjà un lien de connexion ; il n’y a aucun défi à recopier. Une session de navigateur existante peut aussi créer un nouveau QR code sous **Settings → Open on phone**, sans que l’ordinateur de la CLI d’origine reste en ligne.

Le lien contient un code aléatoire opaque dans le fragment de l’URL, pas votre jeton d’API ni votre clé privée. Le navigateur retire ce fragment, échange le code une seule fois et garde sa session dans un cookie HttpOnly. Si un autre compte est déjà connecté, il demande confirmation avant de changer. Un lien réutilisé ou expiré indique la commande à relancer. La page d’accueil anonyme est une page de connexion ; `/demo` est une boîte mail d’exemple isolée, même quand un vrai compte est connecté.

Une ancienne CLI qui a `open` peut utiliser `co email open --no-browser` pour obtenir un lien de téléphone inutilisé. L’ancienne procédure par défi signé reste disponible dans l’aide de compatibilité de la page d’accueil. Générez le défi dans le navigateur, lancez la commande `co email connect` affichée et recollez sa sortie dans ce navigateur. Un utilitaire à télécharger reste proposé dans la boîte de dialogue. Cette procédure de compatibilité garde elle aussi la clé privée en local.

## Envois gratuits chaque mois, puis paiement à l’usage

Chaque compte gratuit reçoit **100 e-mails inclus par mois civil (UTC)**. Les envois non utilisés ne sont pas reportés. Les forfaits mensuels déjà achetés restent disponibles. Au-delà, un e-mail accepté coûte **USD $0.003**, déduits des crédits OpenOnion existants. Il n’y a ni abonnement obligatoire, ni renouvellement automatique, ni recharge automatique. La lecture et les brouillons locaux ne changent pas.

```sh
co email tier
```

N’utiliser que les envois inclus :

```sh
co email send you@example.com "Hello" "My message"
```

Vous pouvez aussi autoriser jusqu’à USD $0.003 pour un e-mail ; les envois inclus coûtent toujours $0 :

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

Vérifier cet envoi sans le renvoyer :

```sh
co email status my-send-001 --json
```

`--max-cost` fonctionne aussi avec `reply` et `forward`. Si le prix dépasse ce plafond ou si les crédits ne suffisent pas, l’envoi est refusé avant de partir. Retentez une livraison incertaine avec **le même ID d’envoi, le même destinataire, le même objet, le même corps, la même adresse From et le même budget**. Ne transformez pas un envoi incertain en un autre message. `status` vérifie sans renvoyer ni créer une nouvelle facturation ; il peut libérer des réservations expirées. Un premier rejet définitif du fournisseur rembourse le montant réservé. Les envois non confirmés expirent après 24 heures ; une tâche en arrière-plan libère normalement le montant dans la minute qui suit, ou une vérification du statut le libère, sans renvoi automatique ; vérifiez Envoyés et le destinataire avant de rédiger à nouveau. Supprimer ou transférer l’historique d’une boîte mail ne peut effacer ni ce qui a été facturé au payeur d’origine, ni son utilisation du quota gratuit.

Les réponses utilisent l’adresse qui a reçu le message si elle vous appartient toujours ; un `--from` explicite l’emporte. Si cette adresse n’est pas disponible, la CLI nomme l’expéditeur par défaut qui la remplace avant d’envoyer.

## Adresses et quota

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

Ces exemples consultent ou prévisualisent. La création et la modification d’adresses exigent `--buy` pour débiter des crédits. La commande setup interroge la vérification de nom, en lecture seule, avant d’annoncer un prix. Une partie locale refusée par cette vérification (mauvais caractères, nom réservé comme `admin` ou boîte mail `0x` automatique) est rejetée à ce stade, sans prix ni ligne `--buy`. Un nom simplement déjà pris affiche tout de même le prix ; le domaine libre est déterminé au moment de l’achat, et une adresse déjà prise n’est pas facturée. Si la vérification de nom ne peut pas répondre, l’aperçu montre le prix comme avant ; `--buy` passe directement à l’achat, qui applique les mêmes règles. `co email quota --buy --idempotency-key <unique-key>` achète exactement un palier défini par l’offre ; réutilisez la clé si vous retentez. La suppression de l’historique exige `--yes` ; elle porte par défaut sur l’historique reçu, et `--include-sent` supprime aussi les journaux d’envoi ; elle ne réinitialise pas le quota mensuel et ne supprime pas les reçus d’envoi. L’adresse est conservée.

Les commandes existantes couvrent les noms personnalisés, l’adresse par défaut du compte, le partage et sa révocation, ainsi que les changements d’offre. `co email setup` ne remplace aucune autre adresse, et `--buy` (avec `setup` et `name`) garde l’expéditeur par défaut actuel sauf si vous ajoutez `--default` ; la commande affiche ensuite quelle adresse est celle par défaut. `co email addresses` liste toujours l’adresse `0x…` dérivée de votre clé, et `co email default 0x…@mail.openonion.ai` en refait l’adresse par défaut. `co email default N` choisit l’adresse de rang N dans la liste que donne `co email addresses` à ce moment-là (la colonne `#` dans un terminal ; la sortie pour script affiche les mêmes lignes dans le même ordre, sans numéro). Les lignes vont de la plus ancienne à la plus récente : un nouvel achat s’ajoute donc à la fin et ne renumérote pas les autres. L’adresse dérivée est à la ligne 1, sauf si une ancienne offre l’a enregistrée (`keep_address`) ; elle se trouve alors à la place de cet enregistrement selon sa date de création. `change` retrouve l’ID d’enregistrement de l’adresse que vous possédez et prévisualise le prix actuel du backend ; les noms et domaines sont normalisés avant le calcul du prix.

## Transférer une adresse

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

Le destinataire désigné lance ceci avec sa propre identité sélectionnée :

```sh
co email transfer accept request.json --out approval.json
```

Le propriétaire d’origine prévisualise la finalisation :

```sh
co email transfer complete approval.json
```

Après avoir relu cet aperçu, le propriétaire finalise le transfert :

```sh
co email transfer complete approval.json --yes
```

Les deux clés signent le message de transfert exact du backend, valable cinq minutes, qui nomme l’adresse et son historique existant de messages reçus et envoyés. Les deux premières commandes écrivent de nouveaux fichiers en mode 0600 et refusent tout écrasement. La finalisation n’affiche qu’un aperçu sans `--yes` ; c’est seulement avec cette option qu’elle change le propriétaire. L’adresse automatique dérivée de la clé ne peut pas être transférée. Le backend vérifie la propriété et déplace l’adresse et l’historique de façon atomique.

L’archivage, la corbeille, les étoiles, les brouillons et les fils synchronisés côté serveur ne sont pas exposés par l’API d’e-mail existante. L’organisation personnelle d’OO Mail reste locale au navigateur ; cette CLI n’invente pas de points d’accès serveur pour ces fonctions.

## Validation

Des tests hors ligne couvrent les signatures du protocole, l’expiration, l’altération, la sélection d’identité, les lectures directes, la réutilisation d’une clé pour une nouvelle tentative, les aperçus d’administration, le prix des adresses et les échecs partiels par lot. Une relecture indépendante par IA a vérifié les parcours utilisateur, la fidélité des sorties, la sûreté des signatures et les limites de permissions. Le vrai compte a été connecté dans OO Mail ; les ID et le corps des messages concordaient entre la CLI et le web, et un envoi web en UTF-8 adressé à soi-même est apparu une fois dans Envoyés et une fois dans la boîte de réception. Les achats, les transferts d’adresse et la suppression de l’historique ont été vérifiés avec des simulations et des identités locales fictives, sans être exécutés sur le vrai compte.

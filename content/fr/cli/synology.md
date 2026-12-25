---
title: "Synology CLI : gérer les fichiers du NAS sans SSH | ConnectOnion"
description: "Recherchez et transférez des fichiers et créez des liens temporaires via HTTPS ou QuickConnect sans installer de paquet sur le NAS."
heading: "CLI NAS Synology (`co syno`)"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

Connectez-vous avec un compte DSM autorisé à ouvrir File Station puis lancez `co syno ls --json` pour voir les dossiers partagés accessibles.

- [Serveur MCP Synology ou CLI : que choisir ?](/guides/synology-mcp)
- [Transférer des fichiers sur un NAS Synology sans SSH](/guides/synology-without-ssh)
- [Synology QuickConnect en CLI : accès et diagnostic](/guides/synology-quickconnect-cli)
- [Codex et NAS Synology : vérifier un PDF avant envoi](/guides/codex-synology)
- [Claude Code et NAS Synology](/guides/claude-code-synology)

ConnectOnion 1.8.4 propose vingt commandes NAS du quotidien : profils de connexion, inspections en lecture seule, fichiers ordinaires et liens de partage. Des tests de régression et des parcours ciblés sur un NAS physique couvrent les opérations sur les fichiers et le partage. Le comportement des mots de passe, des liens déjà expirés et de la révocation a aussi été vérifié dans un navigateur. Cela n’implique ni une matrice de matériels, ni une couverture du passage de minuit. Voir les [notes de version](../releases/1.8.4.md) pour les preuves et les limites restantes.

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

Dans cet exemple, le dossier de destination doit déjà exister. Les chemins sont ceux des dossiers partagés du NAS, comme `/home/docs`, jamais un dossier de travail distant implicite. `/` liste les partages accessibles, pas la racine système de DSM.

## Connexion QuickConnect

`co syno login` accepte un ID QuickConnect ou une URL HTTPS à sa première invite. Pour un appel explicite, utilisez `co syno login --quickconnect YOUR_ID --username YOUR_USER`. Si les adresses directes ne répondent pas, la découverte demande le relais HTTPS temporaire de Synology et vérifie le point d’accès DSM régional dans le délai de la commande. La page web publique QuickConnect n’est pas à elle seule un point d’accès de l’API DSM. Les certificats sont toujours vérifiés ; la découverte n’envoie jamais le mot de passe de votre NAS.

## Connexion et supervision

Installez les adaptateurs facultatifs avec `pip install 'connectonion[synology]'`. File Station en HTTPS fonctionne avec le paquet principal. La connexion vérifie l’accès authentifié à File Station avant de publier un profil. Si un remplacement échoue, le dernier profil enregistré reste sélectionné. Le premier profil devient celui par défaut ; en ajouter un autre ne le change pas.

La vérification TLS est toujours activée. Pour une autorité de certification privée, fournissez `--ca-cert FILE`. `--quickconnect ID` découvre et sonde des candidats HTTPS dans un budget limité ; un certificat qui ne correspond pas n’active pas de repli non sécurisé. Un point d’accès vérifié sur le réseau local peut cesser de fonctionner quand vous changez de réseau ; reconnectez-vous alors explicitement avec une URL joignable et vérifiée.

Les mots de passe ne sont demandés que dans un vrai terminal. `--password-stdin` lit une ligne de mot de passe ; elle ne sert jamais aussi à saisir un code OTP. Un OTP requis n’est demandé que lors d’une connexion interactive et n’est jamais enregistré. Les commandes JSON et non interactives ne peuvent pas effectuer une première connexion avec OTP.

Les profils se trouvent dans le sous-dossier `synology/` du dossier de configuration global sélectionné (normalement `~/.co/synology`). Ils contiennent des réglages et des références opaques aux identifiants. Par défaut, les secrets utilisent le trousseau du système. La solution de secours explicite `--credential-store file` utilise des fichiers privés sous POSIX et n’est pas prise en charge sous Windows. La déconnexion conserve les réglages, efface l’authentification locale et indique si l’invalidation de la session distante a été confirmée.

Les valeurs `SYNOLOGY_*` d’un ancien `keys.env` ne sont pas importées en silence. Relancez une connexion vérifiée pour migrer. Aucune session ni aucun mot de passe n’est réécrit dans ce fichier. La migration ne supprime ni ne réécrit le fichier existant.

La supervision facultative se configure pendant la connexion, sans activer de service sur le NAS. `--monitoring FILE` accepte un fichier JSON qui ne contient que des réglages `snmp` et/ou `ssh` non secrets :

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

Les clés SNMP d’authentification et de confidentialité sont demandées à l’invite, ou lues dans un fichier JSON privé choisi explicitement avec `--snmp-secrets-file FILE`. Ce fichier ne contient que les champs non vides `snmp_auth` et `snmp_priv`. Il est distinct de la configuration de supervision non secrète. Les secrets ne passent jamais par argv. Remplacer un profil demande de fournir à nouveau sa configuration de supervision ; il n’emprunte pas les identifiants d’adaptateur du NAS ou du compte précédent.

SSH utilise la clé et le fichier d’hôtes connus indiqués, rejette les clés d’hôte inconnues et ne lance que les deux commandes `synoservice --list` documentées. Il n’enregistre pas de clés d’hôte, n’active ni SSH ni SNMP, n’utilise pas de mot de passe en secours et ne commande aucun service.

| Inspection | Source des champs et limites |
| --- | --- |
| `status` | Identité et accès File Station vérifiés, plus chaque moniteur configuré. Les sources manquantes restent indisponibles ; une couverture partielle sort avec le code 1. |
| `network status` | Le point d’accès HTTPS, TLS et les temps de réponse décrivent le client. IF-MIB en SNMPv3 décrit les interfaces du NAS ; IP-MIB ajoute les adresses IPv4 disponibles. IPv6 est explicitement indisponible dans cet adaptateur. |
| `storage status` | Lignes RAID, état et compteurs de capacité en SNMPv3. Les unités restent celles du fournisseur ; le pourcentage d’utilisation se fonde sur des compteurs correspondants. Les lignes ne sont ni additionnées, ni présentées comme une topologie déduite de volumes ou de groupes de stockage. |
| `storage disks` | Identité, déploiement, température et indicateurs de santé disponibles des disques en SNMPv3. Un déploiement normal n’implique pas qu’une santé manquante soit normale. La couverture complète des OID de santé exige DSM 7.1 ou une version ultérieure. |
| `service list` | Énumération réelle des services par SSH, avec un ensemble distinct de services en cours. Une commande ou une autorisation indisponible est une erreur, pas une liste de noms d’API. |

Les résultats incluent `checked_at`. Toutes les inspections actuelles sont faites en direct : `--refresh` effectue donc le même travail. Aucun modèle de NAS ni aucune version de DSM n’a encore passé les tests d’acceptation en conditions réelles de cette tâche. Les API File Station négocient les versions requises ; l’implémentation vise le comportement documenté de File Station sous DSM 6.0+, et DSM 7.1+ est nécessaire pour l’OID supplémentaire de santé des disques. Voir la [décision sur les sources et la prise en main](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md).

## Inventaire des commandes

Chaque commande finale a un `--help` généré par l’analyseur, un exemple et les options communes `--nas NAME`, `--json`, `--non-interactive` et `--timeout SECONDS`. Les options communes fonctionnent avant un groupe ou après une commande finale. Répéter une option avec des valeurs contradictoires est une erreur d’utilisation. Par défaut, le budget d’attente réseau est de 60 secondes, avec un maximum de 3600. Le temps de saisie interactive est distinct de l’attente du fournisseur.

| Commande après `co syno` | Arguments et options |
| --- | --- |
| `login` | `--name`, `--url` ou `--quickconnect`, `--username`, `--password-stdin`, `--ca-cert`, `--credential-store`, `--monitoring`, `--snmp-secrets-file` |
| `logout` | Conserve les réglages de connexion ; efface l’authentification |
| `nas list` | Liste les profils enregistrés et celui par défaut |
| `nas use NAME` | Choisit le profil par défaut enregistré |
| `status` | `--refresh`, ou `--operation ID` avec `--wait` en option |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`, `--refresh` |
| `ls [PATH]` | `--limit`, `--cursor`, `--sort name\|modified\|size`, `--order asc\|desc` |
| `info PATH` | Chemin NAS complet |
| `search QUERY --in PATH` | `--glob`, `--type file\|directory\|all`, `--limit`, `--cursor` |
| `download PATH` | `--to`, `--recursive`, `--overwrite` ou `--skip-existing`, `--dry-run`, `--listing` pour la migration |
| `upload LOCAL REMOTE_DIR` | `--recursive`, `--overwrite` ou `--skip-existing`, `--dry-run` |
| `mkdir PATH` | `--parents`, `--dry-run` |
| `copy SOURCE DEST` | `--recursive`, `--overwrite`, `--dry-run` |
| `move SOURCE DEST` | `--overwrite`, `--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` ou `--no-expiry`, `--password` ou `--password-stdin`, `--yes`, `--dry-run`, `--listing` pour la migration |
| `share list` | `--limit`, `--cursor`, `--show-url` |
| `share revoke ID` | `--yes`, `--dry-run` |

`--last` et `-n` sont des alias de `--limit`, dont la valeur par défaut est 20 et la plage 1–1000. `get`, `put`, `shares` et `share PATH` restent des alias de migration avec les options canoniques. Les nouveaux exemples de l’aide et les commandes de reprise utilisent les noms canoniques.

## Listes et recherche

`ls` demande à DSM l’ordre croissant des noms, à la place de l’ancien ordre par date de modification. DSM peut regrouper les dossiers avant les fichiers ; la pagination conserve cet ordre. Les dossiers ont `size: null` ; un fichier vide a `size: 0`. La sortie pour machine garde les chemins complets. Les pages de dossiers et de liens lues en direct peuvent changer d’une requête à l’autre ; ce ne sont pas des instantanés immuables.

Un curseur est lié à l’identité du profil et au chemin, à la requête, au type, au tri, à l’ordre et à la limite d’origine. Répétez les mêmes paramètres avec `--cursor TOKEN`, ou utilisez la commande suivante affichée. Un curseur d’un autre profil, une requête modifiée, un enregistrement corrompu ou un contexte de plus de 15 minutes sont rejetés. Remplacer un profil invalide ses anciens contextes.

La recherche exige `--in` et porte sur les noms, de façon récursive, pas sur le contenu des fichiers. Les motifs exigent un `--glob` explicite ; les requêtes ordinaires deviennent des correspondances partielles. Le client attend la fin de la recherche, récupère jusqu’à 10 000 résultats et demande le nettoyage de la tâche sur le serveur avant de publier un instantané local. Le nettoyage est aussi tenté après un dépassement de délai, un échec ou une interruption. Un NAS déconnecté peut empêcher la confirmation ; cela n’est pas présenté comme une sortie vide réussie.

Les anciennes lignes numérotées exigent toujours le `--listing ID` exact affiché dans la liste correspondante. L’ancien cache modifiable de dernière liste est ignoré. Cela vaut aussi en mode interactif, ce qui est volontairement plus strict qu’une confirmation implicite de la dernière ligne. Préférez les chemins complets :

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## Transferts et dossiers ordinaires

Par défaut, rien n’est écrasé. Choisissez explicitement `--overwrite` ou `--skip-existing` ; les deux ne peuvent pas être combinés. Les conflits de type échouent toujours. Si la cible est un dossier existant, il faut choisir explicitement la fusion. Les envois et téléchargements récursifs conservent le dossier de base source et les dossiers vides ; un dossier n’est jamais reconstruit à partir d’une réponse ZIP de DSM.

Un dossier local existant reçoit le nom de la source. Un chemin local qui n’est pas un dossier est un nom de fichier exact, dont le dossier parent doit exister. Un dossier manquant indiqué avec une barre oblique finale est une erreur. L’envoi exige un dossier de destination existant sur le NAS. `mkdir --parents` crée des dossiers ordinaires dans un partage existant, jamais de nouvelles racines partagées DSM.

Le contrôle préalable rejette les liens symboliques locaux et les chemins distants qui, une fois résolus ou par un montage virtuel, sortent du périmètre. Sous POSIX, les téléchargements verrouillent les dossiers parents avec des descripteurs no-follow. Windows valide la chaîne de chemins existante mais n’offre pas la même protection contre les accès concurrents que les descripteurs de dossiers parents sous POSIX. File Station n’a pas de primitive de transfert par comparaison-échange ; une modification distante simultanée du système de fichiers reste une situation de concurrence.

Les téléchargements écrivent un fichier temporaire privé, valident les informations de longueur disponibles et placent le résultat de façon atomique. Le SHA-256 de la sortie décrit les octets téléchargés, pas un hash de serveur inventé. En cas d’échec, un fichier local existant est conservé. Les envois rapportent l’accusé de réception de DSM et la taille locale constatée. Leurs réponses ambiguës ne sont jamais retentées automatiquement ; inspectez d’abord l’état distant.

La sortie récursive enregistre les éléments terminés, sautés, en échec et non commencés. Les transferts partiels ne sont pas atomiques. `--dry-run` effectue un contrôle préalable limité avec une session enregistrée existante, et peut lire le magasin d’identifiants pour charger cette session. Il n’actualise pas l’authentification, n’affiche pas d’invite, n’enregistre pas d’état, ne crée pas de caches, n’écrit pas de fichiers et ne soumet pas de modifications. Un essai à blanc n’est ni une réservation, ni une garantie de permission. L’aperçu d’un partage protégé par mot de passe reporte la validation du secret.

## Copie, déplacement et opérations en attente

Un dossier de destination existant reçoit le nom de la source ; sinon, le chemin indiqué est la destination exacte. Il n’y a pas de fusion avec une arborescence existante. Copier un dossier exige `--recursive` ; un déplacement inclut le contenu du dossier. Les opérations vers un descendant de la source et les conflits de type sont rejetés.

Si le nom de destination est le même, la tâche CopyMove de DSM est utilisée. Un nouveau nom exact peut exiger un dossier intermédiaire créé par l’opération, puis des étapes de renommage et de placement. Une source peut ainsi se retrouver temporairement dans le chemin intermédiaire signalé ; ce n’est pas un renommage atomique d’un dossier à l’autre. Seul le dossier intermédiaire vide de l’opération est nettoyé.

Chaque étape de modification est enregistrée avant d’être soumise. Les ID de tâche connus survivent aux redémarrages de la CLI ; les soumissions au résultat inconnu ne sont pas rejouées. Un dépassement de délai avec un ID de tâche rapporte `operation_pending` et un `operation_id` :

```bash
co syno status --operation OPERATION_ID --wait --json
```

La commande de statut se contente d’observer la tâche en cours. Si un workflow en plusieurs étapes a besoin d’une autre écriture, il rapporte `continuation_required` et la commande de copie ou de déplacement d’origine exacte à relancer. Répéter cette commande reprend le workflow enregistré au lieu de soumettre à nouveau la tâche précédente. Si aucun ID de tâche n’a été reçu, `submission_unknown` exige une inspection côté NAS. L’historique des tâches peut disparaître après un redémarrage du NAS ; cela ne prouve pas que l’opération a échoué. Les reçus n’expirent pas automatiquement.

`--wait` exige `--operation` ; `--operation` et `--refresh` ne peuvent pas être combinés.

## Partage

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

La création interactive demande une date ou l’absence explicite d’expiration, puis une confirmation. La création sans surveillance exige un choix d’expiration et `--yes`. Les dates sont des dates civiles locales au NAS ; le résultat n’invente pas un fuseau horaire inconnu. Les mots de passe sont demandés avec `--password` ou lus sur une ligne avec `--password-stdin`. Le contrat v3 négocié accepte 16 caractères au plus ; il n’y a ni troncature ni affaiblissement silencieux.

La création relit le nouveau lien dans DSM et vérifie son identité, son indicateur de protection par mot de passe et sa date d’expiration avant de renvoyer son URL avec `settings_verified: true`. L’expiration inclut l’heure renvoyée par DSM, quand elle est présente. Si les réglages diffèrent, la CLI tente de révoquer uniquement ce lien tout juste identifié et signale un échec. Si la relecture ou la révocation est incertaine, il faut inspecter `co syno share list` avant de réessayer ; la commande ne crée jamais un autre lien en silence. Cette vérification des réglages ne remplace pas un test d’accès par la page de partage.

L’inventaire masque les URL d’accès sauf avec `--show-url`, et inclut l’ID, le chemin, l’expiration, la protection et l’état chez le fournisseur. La révocation exige une confirmation ou `--yes` et ne supprime jamais la source. Ce noyau n’a aucune commande publique de suppression de fichiers ou de contrôle des services.

## Sortie et codes de sortie

Chaque commande finale prend en charge une seule enveloppe JSON de schéma 1 avec `provider`, `nas`, `command`, `ok`, `status`, `complete`, `data`, `error` et un `next_command` correctement protégé par des guillemets. `--json` n’affiche jamais d’invite ni de codes ANSI. Les résultats pour humains sont du JSON lisible sur stdout ; l’unique conseil de reprise va sur stderr. La sortie pour humains n’est pas une API de script.

| Code | Signification |
| --- | --- |
| 0 | Opération terminée ou liste vide réussie |
| 1 | Échec d’exécution, couverture ou transfert partiels, travail en attente ou inconnu, ou confirmation refusée |
| 2 | Erreur d’utilisation ou de saisie, ou option réservée à l’interactif en mode sans surveillance |
| 130 | Interrompu ; inspectez l’état distant avant de répéter une écriture |

Lisez le résultat en plus du code de sortie. Une authentification manquante, une source non prise en charge, un curseur périmé, un conflit, une recherche incomplète et une écriture incertaine ont chacun leur code d’erreur. Un résultat vide ne suggère jamais de télécharger une première ligne inexistante.

Pour des tests d’acceptation facultatifs des commandes, lancez `scripts/acceptance/synology_release.py` avec le Python de la version candidate et des `--nas`, `--parent` et `--allow-fixture-writes` explicites. N’ajoutez `--allow-test-share` que si vous voulez des liens de partage fictifs. Le script crée un dossier de test unique, vérifie les résultats des commandes et les octets transférés, puis supprime ses propres fichiers et liens. Il conserve la connexion du propriétaire. Les rapports peuvent contenir des chemins de test locaux et doivent être relus avant d’être partagés. Aucun rapport d’appareil réel n’est inclus dans ce changement.

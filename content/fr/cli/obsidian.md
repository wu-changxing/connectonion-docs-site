---
title: "CLI Obsidian : lire et chercher ses notes (co obsidian) | ConnectOnion"
description: "Une CLI Obsidian qui fonctionne hors ligne. Listez vos coffres, lisez et cherchez des notes, créez-en ou complétez-les avec un aperçu. Adaptée à Claude Code et Codex."
heading: "CLI Obsidian (`co obsidian`)"
source: "ddb0e7655b2a"
anchors: ["choose-what-may-be-read","changed-notes-and-live-source-reads","create-or-append-a-note"]
---

`co obsidian` trouve les coffres locaux, puis liste, lit et cherche les notes Markdown des dossiers choisis. `create` et `append` ajoutent des écritures explicites, liées à un aperçu. Les commandes fonctionnent hors ligne et sans modèle. Sans sous-commande, l’outil liste tous les coffres enregistrés dans Obsidian, y compris ceux qui sont indisponibles. `co obsidian --help` présente les commandes sans lire le registre ni aucune note.

Lancez `co copy co-obsidian` depuis un projet d’agent pour installer le skill d’utilisation facultatif, qui explique quelle commande choisir et comment se rattraper après une erreur. Lancez `co obsidian <command> --help` pour les options et les exemples.

## Choisir ce qui peut être lu

Tous les exemples utilisent des valeurs fictives et du texte inventé. Remplacez-les par un coffre que vous avez autorisé et un dossier relatif à ce coffre. Trouver un coffre ne donne pas la permission de le lire en entier. Les noms doivent être uniques ; un chemin lève toute ambiguïté.

```sh
co obsidian
co obsidian vaults
co obsidian vaults --json
co obsidian ls --vault 1
co obsidian ls --vault Personal --folder 1
co obsidian read 1
co obsidian ls --vault "<vault-path>" --folder "<folder>" --ids
co obsidian read "<folder>/<note>.md" --vault "<vault-path>" --folder "<folder>"
co obsidian search "<terms>" --vault "<vault-path>" --folder "<folder>" --json
```

`co obsidian` et `co obsidian vaults` listent tous les coffres enregistrés avec leur nom, leur chemin, leur disponibilité et leur état ouvert ou non. Les deux commandes lisent le registre des coffres sans ouvrir ni modifier de notes. La sortie numérotée enregistre les références des coffres en dehors du coffre pendant 15 minutes ; `co obsidian vaults --json` ne les enregistre pas. `Next` propose une commande pour le premier coffre disponible, avec son numéro de ligne s’il a été enregistré, sinon avec son chemin. Un nom de coffre unique ou un chemin fonctionne aussi pour `--vault`. `available` signifie que le chemin enregistré existe et que c’est un dossier ; les commandes de notes vérifient les permissions de lecture. `open` / `not open` est l’état noté par l’application Obsidian ; la CLI peut lire un coffre fermé. Une liste vide est une réussite. Ouvrez un coffre dans Obsidian pour l’enregistrer, ou utilisez directement un chemin autorisé avec `--vault`. Un problème de registre affiche une erreur et une commande de récupération, au lieu de faire croire que la liste est vide.

Sans `--folder`, `ls` affiche les dossiers immédiats et les noms de fichiers Markdown à la racine du coffre, sans ouvrir de notes. `Next` propose une commande pour le premier dossier listé. Les dossiers dont le nom commence par un point apparaissent après les autres. Pour un dossier choisi mais vide, `Next` revient à la liste des dossiers du coffre. `ls` utilise la dernière liste de coffres et la dernière liste de dossiers du coffre choisi. Les lignes sont valables 15 minutes. Quand une ligne expire, relancez la liste. Utilisez `./1` pour un dossier qui s’appelle réellement `1`. Les 500 premières entrées d’une liste de coffres ou de dossiers ont un numéro de ligne. Toutes les entrées peuvent être choisies par leur chemin.

Répétez `--folder` pour choisir plusieurs dossiers. `.` sélectionne délibérément tout le coffre. `.obsidian`, `.trash`, `.git`, les liens symboliques et les chemins qui sortent du coffre restent exclus. N’élargissez pas la sélection d’un utilisateur pour contourner un échec. Les commandes de notes limitées à des dossiers n’indexent et ne résolvent les liens que dans ces dossiers. Quand la cible d’un lien ne s’y trouve pas, `read --json` laisse son `resolved_path` à `null`.

La navigation, la lecture des notes et les lignes en cache gardent les mêmes chemins de coffre et de dossier validés. Si un dossier parent est redirigé après la sélection, la commande refuse le nouvel emplacement au lieu de lire les notes d’un autre coffre. Relancez la liste après avoir déplacé un coffre volontairement.

Avec un dossier choisi, `ls` affiche par défaut les 20 notes modifiées le plus récemment. Utilisez `-n` pour en afficher jusqu’à 250. Les lignes numérotées montrent les noms de fichiers, avec un chemin parent pour distinguer les noms répétés. Utilisez `--ids` pour voir les chemins complets relatifs au coffre. `search` exige que chaque terme soit présent dans le titre, le corps, les tags, les propriétés ou les liens ; une expression entre guillemets dans la recherche reste d’un seul tenant. Il n’y a pas d’option `--tag` ni `--property`. Cherchez des candidats, puis utilisez `read --json` pour examiner le front matter, les tags et les liens résolus avant d’affirmer qu’un champ correspond. Dans le terminal, chaque résultat regroupe son titre, son chemin relatif, son heure de modification en UTC, les champs qui correspondent et un extrait.

Dans un terminal, `read` affiche le titre et le chemin relatif au coffre, puis les propriétés et le Markdown mis en forme. Utilisez `--raw` pour voir le Markdown d’origine. Un stdout redirigé ou envoyé dans un pipe reçoit par défaut le Markdown d’origine. `--json` renvoie l’enregistrement complet de la note. `Next` affiche une commande de recherche sur sa propre ligne de stderr, avec les mêmes dossiers et un nom de coffre enregistré et unique quand c’est possible. Pour le texte brut d’un fichier déjà autorisé, la lecture directe du fichier suffit. Utilisez l’analyse des métadonnées de la CLI pour les questions structurées sur Obsidian. Aucune des deux méthodes ne permet d’élargir le périmètre.

Les listes de notes enregistrent leurs numéros de ligne en dehors du coffre pendant 15 minutes. `co obsidian read 1` utilise la liste de notes la plus récente et le périmètre enregistré avec elle. Les numéros de notes viennent de `ls --folder` ou de `search`. Copiez la commande de lecture proposée ou passez `--listing <id>` pour utiliser une liste précise. Si vous donnez `--vault` avec un numéro de note, ajoutez aussi `--folder`. Les options de périmètre explicites doivent correspondre au coffre et aux dossiers d’origine. Les lignes de coffres et de dossiers s’appliquent à `ls`. Dans les scripts, utilisez des chemins explicites. Le JSON ne modifie pas le cache des lignes et affiche `Next` sur stderr. Sans dossier, `ls --json` renvoie `vault`, `folders` et les noms de fichiers `notes`. Les exemples de l’aide utilisent `Personal` comme nom de coffre et `Course` comme nom de dossier. Remplacez ces noms par le périmètre que vous avez choisi. Les exemples sans `--vault` supposent qu’un seul coffre est disponible ou qu’une liste de notes est enregistrée. Si un exemple par dossier trouve plusieurs coffres, ajoutez `--vault` avec le nom ou le chemin de votre choix.

## Notes modifiées et lecture directe de la source

Deux autres commandes en lecture seule exposent les mêmes champs de premier niveau que la CLI de la source Asana. Elles fonctionnent hors ligne et n’écrivent aucun fichier : ni contenu enregistré, ni instantané, ni curseur, ni cache de liste, ni registre de sources.

```sh
co obsidian changes --since 2026-11-20T00:00:00Z --vault Personal --folder Course --json
co obsidian show "<id-from-changes>" --vault Personal --folder Course --json
co obsidian show Course/Note.md --vault Personal --folder Course --json
```

Utilisez dans les deux appels les **chemins** autorisés du coffre et du dossier ; répétez `--folder` pour plusieurs dossiers de ce coffre. Un dossier est obligatoire même si un seul coffre est disponible. `.` sélectionne délibérément tout le coffre ; ce n’est jamais un repli après une erreur. Ces commandes n’utilisent pas les numéros de ligne temporaires.

Pour une référence plus courte à la main, `show` accepte aussi le `path` relatif au coffre affiché par `changes`, comme `Course/Note.md`. Mettez entre guillemets les chemins qui contiennent des espaces. Faites précéder un chemin de `./` s’il commence par un tiret ou ressemble à un ID ou à une citation. La commande suivante affichée utilise `./` et ce chemin pour la sortie destinée aux personnes, et l’ID stable pour la sortie JSON. Les deux formes lisent un seul fichier avec les mêmes contrôles de dossier et renvoient le même `id` stable ; aucun cache de lignes n’est nécessaire. Les citations enregistrées continuent d’utiliser cet ID lié au coffre, pas un chemin ni un numéro de ligne.

`changes` renvoie `{"since": "…", "until": "…", "items": […]}`. Chaque élément contient `id`, `title`, `time`, `path`, `folder` et `link`. La commande n’examine que les noms de fichiers et les heures de modification ; elle n’ouvre aucun contenu Markdown. Les éléments sont triés du plus ancien au plus récent, puis par chemin relatif en cas d’égalité. Des dossiers qui se recoupent ne créent pas de doublons. Un parcours qui échoue renvoie une erreur, jamais un JSON partiel.

`--since` doit inclure un fuseau horaire et ne peut pas être dans le futur. `until` est relevé avant le parcours de la source. Les deux bornes sont incluses : l’appelant peut donc retraiter sans risque un élément situé sur une borne. Une fois le résultat entier traité avec succès, il peut garder `until` pour la lecture suivante et dédoublonner par `id` et `time`. Ces commandes n’enregistrent pas elles-mêmes ce curseur. Les fichiers modifiés après `until` attendent un appel ultérieur. Les fichiers horodatés dans le futur attendent que l’horloge les rattrape. Les modifications faites sans changer le mtime, comme certains imports ou certaines restaurations, ne peuvent pas être détectées de façon fiable ; refaites un parcours plus large quand ces fichiers doivent être réexaminés. C’est un parcours du système de fichiers, pas un journal complet des événements. Les fichiers supprimés sont absents, sans aucune trace de leur suppression.

`show --json` renvoie `id`, `title`, `text`, `author`, `time` et `link`, ainsi que `path`, `folder`, `properties`, `tags` et `links`. `text` est le Markdown actuel complet, avec le front matter et les fins de ligne d’origine. `title` est le nom du fichier sans `.md`. `author` est la propriété `author` si c’est un texte non vide, sinon null ; les autres formes restent dans `properties`. Il n’établit pas l’identité du propriétaire du compte. Les tags comprennent ceux du front matter et ceux du texte. Les liens gardent leur cible et leur alias mais restent non résolus : les notes liées, les contenus intégrés et les pièces jointes ne sont jamais lus. `show` ne lit que la note choisie : une autre note au YAML cassé n’empêche donc pas cette lecture.

L’ID est une empreinte SHA-256 du chemin canonique du coffre, de deux-points et du chemin de la note relatif au coffre, encodé en pourcentage (les barres obliques restent telles quelles). Il reste stable quand le contenu change. Ce n’est ni une empreinte du contenu ni un jeton d’accès. Déplacer le coffre ou renommer une note change l’ID ; remplacer un fichier au même chemin le conserve. N’en déduisez pas un historique des renommages. Une citation s’écrit `obsidian:<id>` : retirez ce préfixe de source avant d’appeler `show`, et passez séparément le périmètre approuvé et enregistré. Une ancienne citation lit le fichier actuel. Un fichier absent, déplacé, inaccessible ou hors périmètre échoue clairement ; il n’y a pas de repli sur une copie ancienne. Comparer l’heure renvoyée avec celle de la citation d’origine peut signaler un changement, avec les limites du mtime décrites plus haut.

`link` utilise l’[URI d’ouverture par chemin](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI) d’Obsidian, avec le chemin absolu encodé. Le renvoyer n’ouvre pas Obsidian et ne donne pas accès à un autre périmètre. Le JSON va sur stdout ; les commandes suivantes et les erreurs vont sur stderr. Le code de sortie 0 signifie une réussite (y compris une liste de changements vide), 1 que la source n’a pas pu être lue en entier, et 2 une entrée ou un périmètre incorrect.

Ces commandes forment la CLI de la source Obsidian pour REM. Côté REM, l’appelant passe le périmètre approuvé par l’utilisateur, suit son curseur et gère les sources indisponibles. La collecte nocturne, l’ouverture des citations et l’audit de bout en bout font partie de l’intégration de REM.

## Créer ou compléter une note

Utilisez un dossier choisi qui existe et un chemin en `.md` relatif au coffre. Commencez par l’aperçu :

```sh
co obsidian create Course/Plan.md --vault Personal --folder Course --content 'Draft plan'
co obsidian append Course/Plan.md --vault Personal --folder Course --content 'Review complete'
```

Chaque commande affiche le chemin choisi, le nombre d’octets, le texte proposé et une commande `Next` qui contient `--yes --expect <hash>`. Relisez l’aperçu et copiez cette commande sans la modifier pour écrire. `--yes` seul est refusé. L’empreinte est liée à l’opération, au coffre canonique, aux dossiers choisis, à l’identité du dossier parent, au chemin cible, au texte fourni et à la version d’origine du fichier. Changer l’un d’eux exige un nouvel aperçu. Une fois un ajout non vide réussi, son code ne peut pas être réutilisé.

`create` n’écrase jamais un fichier existant et ne crée jamais de dossiers parents. Un contenu vide peut créer une note vide. `append` exige une note existante : un fichier ordinaire, accessible en écriture, en UTF-8 ; il conserve ses octets d’origine et son front matter. Si nécessaire, il insère un saut de ligne avant le texte ajouté (CRLF si la note en contient, sinon LF). Un ajout vide ne fait rien. Les liens symboliques, les cibles d’ajout avec des liens physiques, les dossiers exclus et les chemins hors de la sélection sont refusés.

Après `ls --folder` ou `search`, `co obsidian append 1 --content 'Review complete'` peut afficher l’aperçu pour une ligne de note, dans le périmètre enregistré. La commande de confirmation utilise un coffre, un dossier et un chemin de note explicites. Un numéro de ligne avec `--yes` est refusé ; actualisez les lignes expirées au lieu de deviner leur cible.

Chaque aperçu et chaque écriture confirmée utilisent le coffre et les dossiers validés pour cette commande. Si la validation détecte un chemin redirigé, choisissez de nouveau le chemin et refaites un aperçu.

Pour un contenu de plusieurs lignes, envoyez de l’UTF-8 par un pipe. Un terminal avec `--content -` mais sans pipe est refusé, au lieu d’attendre une saisie :

```sh
printf '# Plan\n\nReview complete.\n' | co obsidian create Course/Plan.md --vault Personal --folder Course --content -
```

Envoyez exactement les mêmes octets par un pipe à la commande de confirmation affichée. `--json` renvoie un aperçu ou un résultat structuré sur stdout et place les commandes de récupération et les commandes suivantes sur stderr. Un aperçu ne crée ni fichier, ni dossier, ni reçu, ni cache d’écriture. Le contenu proposé figure dans l’aperçu ; relisez-le avant de partager la sortie.

L’enregistrement de notes n’est pris en charge que sur macOS et Linux. Les autres plateformes refusent l’écriture ; le comportement d’écriture sous Windows n’est pas implémenté. Un fichier temporaire est vidé sur le disque avant d’être mis en place. La création le met en place sans remplacer un nom existant. L’ajout remplace la cible par le nouveau fichier complet et garde ses bits de permission ; ce remplacement ne conserve ni l’inode, ni le propriétaire, ni les attributs étendus, ni les ACL. N’utilisez pas append quand ces métadonnées doivent être conservées. Un verrou de dossier non bloquant fait passer les écritures de cette CLI l’une après l’autre, et le contenu d’origine et le périmètre sont contrôlés de nouveau avant la mise en place. Suspendez les autres éditeurs et outils de synchronisation pendant la confirmation, car ils peuvent encore écrire dans le fichier et faire perdre des modifications. Ce n’est pas une transaction du système de fichiers protégée contre n’importe quel programme externe. Après une écriture interrompue ou échouée, lisez la cible avant de réessayer.

Le code de sortie 0 signifie que l’aperçu, l’écriture ou l’opération sans effet est terminé. Le code 1 couvre les fichiers indisponibles, les échecs d’écriture et les aperçus périmés. Le code 2 couvre les arguments incorrects, une confirmation manquante ou les chemins dangereux. La récupération reste dans le périmètre choisi.

---
title: "CLI d’automatisation du navigateur pour agents IA (co browser) | ConnectOnion"
description: "Donnez à un agent IA un vrai navigateur déjà connecté : connectez-vous une fois à la main, 2FA comprise, puis lancez des fonctions directes ou une tâche entre guillemets. Chrome système, gratuit par défaut."
heading: "CLI d’automatisation du navigateur (`co browser`)"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

Pilotez un vrai navigateur depuis le shell : appelez directement ses fonctions, ou confiez une tâche à l’agent IA.

Si vous n’avez besoin que de résultats de recherche ou d’une page en Markdown, utilisez la [CLI de recherche web pour agents IA](/cli/search) au lieu d’ouvrir un navigateur.

## Démarrage rapide (60 secondes)

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

Le navigateur reste ouvert **entre les commandes**. Chaque appel `co browser ...` pilote la *même* fenêtre : votre navigation, vos cookies et votre session connectée persistent jusqu’à `close`.

## Choisir le moteur du navigateur

ConnectOnion 1.8 détermine le moteur une seule fois, au démarrage du daemon du navigateur :

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

Le mode payant ne s’active que si vous le demandez. Une commande ordinaire ne démarre jamais de session facturable, même sur une machine où Onionwright est installé et dispose de crédits.

La voie payante exige Onionwright 0.0.16 ou une version plus récente (la première compatible avec Windows). Installez ou mettez à jour explicitement le véritable wheel privé :

```bash
co browser install-onion
```

Cette commande utilise la connexion ConnectOnion actuelle, vérifie le flux de versions avec la clé publique Ed25519 épinglée de ConnectOnion, vérifie la somme de contrôle du wheel à partir de ce manifeste signé, et n’appelle qu’ensuite le pip de cet interpréteur Python. Elle ne démarre ni le daemon du navigateur ni de session payante, et télécharger puis installer le client coûte $0. Le véritable wheel vient du point d’accès authentifié d’OpenOnion pour les artefacts, pas du paquet public factice sur PyPI.

| mode | comportement |
| --- | --- |
| `auto` | La valeur par défaut, et ce qu’envoie toute commande qui ne nomme aucun moteur. Aboutit au Chrome système sans importer Onionwright, lire d’identifiants payants, appeler oo-api ni télécharger d’artefact. Coût : $0. |
| `system` | Le même résultat, demandé explicitement. |
| `wtf` | Exige l’artefact Onion compatible et un solde suffisant. Tout échec du contrôle préalable est renvoyé comme une erreur typée ; il n’y a pas de repli silencieux vers le Chrome système. `onion`, l’ancienne orthographe, est toujours acceptée et a le même sens. |

Un daemon est lié au moteur avec lequel il a démarré. Quand vous choisissez explicitement un moteur, gardez cette option sur les commandes suivantes, y compris `close`. Si vous repartez de zéro sans moteur, vous retrouvez le Chrome système. Il s’agit d’un choix par session, pas d’une bascule automatique entre lecture et écriture ; il n’y a pas de panneau distinct pour le mode payant.

La vérification et le téléchargement de l’artefact ne sont pas facturés. Une session payante ne commence qu’une fois l’artefact complet prêt en local, puis prépaie $0.025 pour un intervalle de 15 minutes. Le renouvellement a lieu avant l’échéance signée. S’il échoue, ce processus Onion précis s’arrête à `paid_until` ; il ne se transforme jamais en Chrome système en cours de session.

Le daemon est lié au moteur choisi. Fermez-le avant de changer de mode :

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` ferme les onglets de toutes les sessions. Quand le navigateur payant ne tourne pas (sa session est terminée, ou il n’a pas pu démarrer), une commande qui demande le Chrome système fait basculer le daemon sans rien fermer :

```bash
co browser --engine system -t mytab go_to example.com
```

Les autres sessions gardent leurs onglets et les retrouvent dans le Chrome système à leur prochaine commande. Tant qu’un navigateur payant tourne, le lien au moteur reste valable.

Le Chrome système et Onion Browser utilisent des profils persistants distincts. Les cookies et l’état d’empreinte ne sont pas copiés de l’un à l’autre à votre insu. `co browser status` montre le moteur demandé et le moteur obtenu, la raison typée et l’artefact exact en mode payant ; le statut local montre aussi le dossier de données utilisateur de Chromium, les dossiers de profils sur le disque et le PID du navigateur quand il est disponible. Pour connaître le profil exact dans ce dossier (par exemple `Default`), ouvrez `chrome://version` dans ce navigateur et lisez **Profile Path**.

### Le WTF Browser dans /Applications (macOS)

`co` télécharge et lance sa propre copie du WTF Browser. Celle sur laquelle vous double-cliquez, `/Applications/WTF Browser.app`, est une seconde copie, et `co` l’empêche de prendre du retard sur la version qu’il utilise : après chaque lancement avec `--engine wtf`, il compare les deux (version et canal de publication, deux petits fichiers) et ne fait rien si elles correspondent.

| ce qui se trouve dans /Applications | ce que fait `co` |
| --- | --- |
| rien | installe la version qu’il vient de démarrer |
| le navigateur d’OpenOnion, dans une version plus ancienne ou un autre canal | le place dans la Corbeille sous le nom `WTF Browser <version> <date time>.app`, puis installe la version qu’il vient de démarrer |
| la même version | rien |
| le navigateur d’OpenOnion, même canal, dans une version plus récente que celle qu’utilise `co` | n’y touche pas : un autre `co` sur ce Mac, épinglé à une version ultérieure, l’y a mis, et une version plus ancienne serait refusée |
| l’application est ouverte | n’y touche pas, et la remplace à un lancement ultérieur, une fois fermée |
| une application de ce nom qui n’est pas celle d’OpenOnion | n’y touche pas |
| `/Applications` n’est pas accessible en écriture pour vous | n’y touche pas |

La copie pèse environ 350 Mo et se fait à côté du navigateur, une fois qu’il a démarré : elle ne retarde pas le lancement, et une copie qui échoue ne peut pas le faire échouer. Un script qui lance le WTF Browser et se termine aussitôt attend la fin de la copie. Ce qui a été fait est affiché sur le stderr du processus de lancement, et `co browser status` indique où en sont les choses :

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

Rien ici n’est configurable, et la voie gratuite avec le Chrome système ne touche jamais à `/Applications`.

## Pourquoi l’utiliser

Il y a deux façons d’utiliser un navigateur depuis la CLI, et vous choisissez à chaque commande :

- **Appel direct de fonction** : `co browser go_to x.com`. Déterministe et immédiat, sans coût de LLM ; le coût d’exécution du navigateur dépend du moteur choisi. Idéal pour les scripts et les étapes exactes que vous connaissez déjà.
- **Langage naturel** : `co browser "find the cheapest flight"`. L’agent IA trouve lui-même les étapes. Idéal quand vous ne voulez pas les détailler.

Les deux pilotent le **même navigateur ouvert** : vous pouvez donc les combiner, avec un script pour les parties ennuyeuses et l’agent pour la partie difficile.

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## Fonctionnement

La première commande `co browser` démarre en arrière-plan un petit **daemon** qui possède un navigateur. Toutes les commandes suivantes s’y connectent par un socket local et pilotent ce même navigateur. Le daemon vit exactement aussi longtemps que le navigateur :

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

Vous ne gérez jamais le daemon directement : la **première commande le démarre**, et `close` (ou la fermeture de la fenêtre) l’arrête. Il n’y a pas d’étape « start » distincte.

### Comment une commande est aiguillée

Le premier mot est comparé aux noms de fonctions du navigateur :

| Vous tapez | Ce qui se passe |
| --- | --- |
| `co browser go_to x.com` | `go_to` **est** une fonction → elle s’exécute directement |
| `co browser "..."` | Confie une tâche entre guillemets à l’agent IA |
| `co browser frobnicate` | ne correspond à rien → `unknown command: frobnicate` (code 1) |

> Mettez les instructions en langage naturel entre guillemets : `co browser "click the blue button"`. Un mot seul qui se trouve être un nom de fonction (comme `click`) est traité comme un appel direct, pas comme du langage.

## Découvrir les fonctions

La CLI se décrit elle-même : lancez `help` pour lister toutes les fonctions disponibles avec leurs arguments et un résumé d’une ligne (aucun navigateur n’est lancé) :

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

C’est le moyen le plus rapide, pour une personne comme pour un agent IA, de trouver le nom exact et les arguments d’une fonction avant de l’appeler.

## Fonctions courantes

Toute fonction listée par `co browser help` peut être appelée. Voici celles dont vous vous servirez le plus :

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

Les arguments sont de simples chaînes ; des options comme `--full-page` et `--index=2` correspondent aux paramètres de la fonction, et `--index 2` ou `--full-page true` ont le même sens que les formes avec `=`. Pour `fill_text_by_selector`, `type_text_by_selector` et `keyboard_type`, un `--stdin` final lit le texte sur l’entrée standard redirigée, pour que les mots de passe et les codes à usage unique n’apparaissent pas dans les arguments du processus. Préférez `fill_text_by_selector` pour remplacer le contenu d’un champ contrôlé par un framework ; utilisez `type_text_by_selector` pour ajouter du texte à un sélecteur.

`keyboard_type` et `type_text_by_selector` collent le texte en un seul événement : une publication de 1 400 caractères entre donc d’un coup, au lieu de prendre environ 0,1 s par caractère (#2901). Ajoutez `--human` pour la taper touche par touche au rythme d’un humain, dans les champs où la cadence compte, comme un formulaire de connexion. Quand le collage ne prend pas, comme dans Chrome headless sous Windows via SSH, tout le texte est inséré par `Input.insertText` de CDP, qui n’a pas besoin du presse-papiers du système. Le résultat dit ce qui s’est passé : `Entered by paste.`, `Entered by CDP insertText…` ou `Entered key by key.` Un champ qui n’accepte ni l’un ni l’autre est rempli touche par touche : par touche pour les caractères latins, par collage de segments pour le chinois, le japonais et le coréen, avec un repli sur la composition IME uniquement quand le texte du champ n’a pas changé du tout. Un éditeur de texte enrichi vide (Feishu, Lark, Slate) remplace un caractère de largeur nulle au premier collage : « a grandi de toute la longueur » est donc un mauvais test ; depuis la 1.8.9b19, le texte est saisi une fois, pas deux (#1877). Un collage qui n’aboutit qu’en partie n’est pas ressaisi : faites donc toujours une capture d’écran avant d’appuyer sur Entrée.

Avant de remplacer le texte du champ qui a le focus avec un raccourci clavier, inspectez la cible :

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` suit le focus dans les shadow roots ouverts et indique si la cible est modifiable. Son aperçu de la valeur est limité, et les mots de passe sont toujours masqués. `keyboard_press` refuse la sélection totale, Retour arrière et Suppr quand le focus est hors d’un input, d’un textarea ou d’un élément contenteditable modifiable. Pour un raccourci volontaire à l’échelle de la page, acceptez explicitement le risque avec `--allow-non-editable`.

L’inspection du focus se limite au document principal et aux shadow roots ouverts. Si le focus se trouve dans une iframe, le résultat décrit l’iframe elle-même et la traite comme non modifiable ; les shadow roots fermés ne peuvent pas être inspectés. Dans ces cas, la commande échoue sans risque : ciblez le champ par sélecteur, ou n’utilisez la dérogation explicite qu’après avoir vérifié le cadre et l’action voulue sur la page.

> **Utilisez des chemins absolus pour les fichiers que lit le navigateur.** `upload_file_by_selector` et `run_page_script` interprètent un chemin relatif par rapport au dossier de travail du *daemon* (celui où il a démarré la première fois), pas au dossier depuis lequel vous lancez chaque commande. Les captures d’écran sont l’exception : l’image est renvoyée et enregistrée par votre propre commande, donc son chemin est relatif à l’endroit où vous l’avez lancée.

## Captures d’écran

`take_screenshot` écrit un PNG et affiche **où il a été enregistré**, pas les données de l’image :

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

Un chemin relatif part du dossier où vous avez lancé la commande. Sans chemin, le nom est choisi pour vous sous `.tmp/screenshots/` dans ce dossier :

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

Ajoutez `--full-page` pour capturer toute la hauteur défilable au lieu de la seule fenêtre visible.

> **Pourquoi un chemin et pas l’image ?** La fonction sous-jacente `take_screenshot()` renvoie une URL data en base64 : c’est ce que l’agent IA « voit » pendant une tâche entre guillemets. Un appel direct en CLI affiche volontairement le **chemin du fichier** à la place, pour que `co browser take_screenshot` n’inonde jamais votre terminal de base64. Ouvrez le fichier enregistré ou passez-le dans un pipe quand vous voulez l’image elle-même.

## Scripts

La sortie va, propre, sur stdout, et les erreurs sur stderr. Le code de sortie est `0` en cas de réussite / `1` quand l’action a échoué (un sélecteur sans correspondance, un script manquant, un index de page inexistant ou une commande qui a dépassé son délai de 120 secondes) / `2` pour une erreur d’utilisation (de mauvais arguments pour une fonction, ou une adresse `go_to` qui n’est pas une URL web) / `3` quand il n’y a rien sur quoi agir (aucun navigateur ouvert, ou un onglet `-t` inconnu) / `4` quand un autre agent occupe l’onglet / `5` quand une tâche entre guillemets n’a ni compte ni identifiants pour faire tourner son modèle (`co auth`) / `6` quand le daemon en cours est lié à un autre moteur. Les commandes se combinent donc comme n’importe quel outil Unix :

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## Partager le navigateur avec d’autres agents

Une machine, un navigateur, et souvent plusieurs agents. Ils évitent de se gêner grâce à des onglets nommés, et en disant combien de temps ils pensent en avoir besoin.

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` accepte `30s`, `10m` ou `2h`. Ce n’est pas un verrou : c’est l’estimation que lisent les autres agents avant de toucher à votre onglet :

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**Pendant cette durée, n’y touchez pas** : ouvrez plutôt votre propre onglet. **Une fois la durée écoulée, l’onglet est libre**, et le fermer est une politesse : si l’estimation est dépassée et que l’onglet est toujours ouvert, c’est que cet agent a planté, pas qu’il travaille encore.

Un onglet ouvert sans `--needs` se libère après ~2 minutes de silence, ce qui n’est pas adapté quand vous attendez une page lente ou un humain. Indiquez la durée.

Les onglets nommés délimitent aussi l’exécution en parallèle. Le daemon possède un seul runtime de navigateur asyncio : deux opérations sur `scrape` font la queue l’une derrière l’autre, tandis que `scrape` et `inbox` peuvent tourner en même temps. Un verrou de registre départage les réservations simultanées avant qu’une des deux opérations ne touche une page : le parallélisme ne signifie donc jamais que deux agents partagent un onglet sans le savoir.

Définissez `CO_WHO` pour que vos commandes portent votre identité :

```bash
export CO_WHO=alice
```

## Mode headless ou visible

Par défaut, le navigateur est **visible** (une vraie fenêtre Chrome que vous pouvez regarder). Ajoutez `--headless` pour les scripts et la CI :

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

Le mode est fixé au démarrage du daemon (la première commande qui en a besoin ; une lecture comme `get_current_url` sans rien en cours répond avec le code 3 sans le démarrer). Un `--headless` qui atteint un daemon dont la fenêtre est déjà visible affiche une note sur stderr au lieu d’être ignoré. Pour changer de mode, lancez d’abord `co browser close`, puis redémarrez dans le mode voulu.

## Agent en langage naturel

Une tâche entre guillemets lance l’agent de navigateur IA complet sur le navigateur ouvert et affiche sa réponse finale :

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

Cette voie utilise des clés gérées : lancez `co auth` une fois si un message d’authentification s’affiche.

## Installation

**Rien à faire (1.2.1+).** La bibliothèque Patchright est livrée avec connectonion, et la première commande qui pilote une page installe automatiquement un navigateur s’il n’y en a aucun : un téléchargement unique, annoncé dans votre terminal, dans votre dossier utilisateur (sans droits d’administrateur). Si un Google Chrome de bureau est installé à l’emplacement standard, il est détecté et utilisé à la place, sans aucun téléchargement.

Solution manuelle (anciennes versions, machines isolées du réseau ou installation automatique en échec) :

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## Sessions et profil

- Un seul runtime de navigateur asynchrone par machine, adossé à un profil persistant dans `~/.co/browser_profile/` : les connexions survivent donc aux redémarrages.
- Le point d’accès du daemon : un socket Unix à `/tmp/co-<user>/browser.sock` sous Linux et à `<per-user temp dir>/co-<user>/browser.sock` sous macOS, le même quelle que soit la façon dont vous avez ouvert votre session, puisqu’aucune variable de session ne le déplace ; et un named pipe par utilisateur sous Windows (natif, 1.2.1+, sans WSL). Remplacez-le avec `$CO_BROWSER_SOCK`. Un daemon démarré par une version plus ancienne à `$XDG_RUNTIME_DIR/co/`, `/run/user/<uid>/co/` ou `$TMPDIR/co-<user>/` est toujours retrouvé jusqu’à sa fermeture.
- Le travail des clients est limité : requêtes de 1 Mio au plus, délais de 120 secondes pour la lecture et la réponse, délai de 120 secondes pour la commande elle-même (annulée au-delà, ce qui libère son onglet), 32 connexions admises (au-delà, une commande apprend que le daemon a atteint sa capacité de connexions, sauf `status`, `close`, `tab ls` et `tab close`, qui ont huit connexions réservées) et huit workers de transport bloquants sous Windows. Un client qui se déconnecte emporte sa commande avec lui. La vérification d’activité qui suit la réponse s’exécute une fois la connexion fermée et laisse 3 secondes à Chrome ; une absence de réponse n’est jamais interprétée comme un navigateur mort.
- Le client attend 30 secondes pour `status`/`tab ls` et, pour les autres commandes, le délai du daemon lui-même (120 secondes, ou un `--timeout` plus long, augmenté de 15), puis 10 secondes de plus pour l’arrivée de la réponse. Une lecture (`get_current_url`, `list_pages`, `cookies`, `save_state`, ...) interroge `status` toutes les 10 secondes pendant qu’elle attend : face à un daemon figé, elle abandonne donc aussi vite que le ferait `status`, tandis qu’une lecture en file derrière une commande lente sur un daemon vivant continue d’attendre. Un daemon qui ne dit rien (arrêté, bloqué) est signalé comme ne répondant pas, et `co browser close` l’arrête de force et supprime le socket, le `.pid` et le `.lock` qu’il a laissés.
- Sans daemon en cours, les lectures (`get_current_url`, `list_pages`, `cookies`, `save_state`, `tab ls`, `tab close`, `status`) répondent qu’aucun navigateur n’est ouvert et ne démarrent rien : une commande `--headless` ultérieure décide donc encore du mode de la fenêtre.
- Sous Windows, `co browser close` ne rend la main qu’après la fin du daemon : une commande lancée aussitôt après peut donc démarrer un nouveau daemon sans risque.
- Pour une exécution automatisée isolée, définissez `$CO_BROWSER_PROFILE_DIR` sur un dossier absolu dédié et `$CO_BROWSER_SOCK` sur un socket dédié. Gardez le vrai `$HOME` ; le remplacer peut casser des comportements du navigateur et des identifiants gérés par le système. Le moteur Onion payant en tient compte aussi : son profil va dans `$CO_BROWSER_PROFILE_DIR/onion` au lieu du profil de l’application, `~/Library/Application Support/WTF Browser/profile` sous macOS (un dossier distinct, car c’est une version de Chromium différente du Chrome système que le moteur gratuit ouvre dans le dossier lui-même).
- Un superviseur peut définir `$CO_BROWSER_DAEMON_PID` sur le PID positif de son daemon local déjà en cours. Les commandes échouent alors si ce propriétaire enregistré manque, a été remplacé ou est indisponible ; elles ne démarrent jamais de daemon et n’installent jamais de navigateur. Les sondes de moteur, les reconnexions et les vérifications d’activité des lectures gardent le même lien. Une fermeture ne poursuit jamais un propriétaire de remplacement pour un nettoyage forcé. Gardez cet environnement local à la tâche supervisée et utilisez un point d’accès et un profil privés ; le PID est une contrainte de cycle de vie, pas une authentification ni un ID de session payante. Les cibles privées explicites du Host ignorent ce lien local. Sans lui, la première commande ordinaire démarre le daemon comme avant. Les commandes ordinaires liées à un PID sautent aussi l’installation automatique du client payant ; une commande `install-onion` explicite reste une demande d’installation.

## Importer les connexions depuis Chrome

Un nouveau profil de navigateur n’est connecté à rien au départ, et se reconnecter depuis un nouveau navigateur est exactement ce que certains sites signalent comme inhabituel. `co browser import` transfère plutôt la session que vous avez déjà dans Google Chrome vers le profil du navigateur de co :

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` accepte le nom de dossier de Chrome (`Default`, `Profile 1`) ou le nom que Chrome affiche pour le profil (`openonion`). Par défaut : `Default`.
- `--domain` ne garde qu’un site et ses sous-domaines ; répétez-la pour en ajouter. Sans elle, tous les sites du profil sont importés.
- `--engine` choisit la cible. Sans elle, l’import va vers le moteur que désigne `co browser config`, sinon vers le WTF Browser payant, puisque c’est ce profil qui démarre vide. Un import réel démarre une session de navigateur, et une session WTF Browser est facturée.
- `--dry-run` liste seulement les sites et le nombre de cookies : ni Trousseau, ni navigateur.
- `--yes` saute l’unique confirmation ; sans terminal, elle est obligatoire.
- Un site auquel le navigateur cible est déjà connecté est laissé tel quel et signalé comme « already signed in in the target », avec le nom du cookie de connexion trouvé : un import ne change donc jamais un compte que la cible utilise. « Connecté » suppose un cookie de connexion, pas n’importe quel cookie : `user_session` sur github.com, `li_at` sur linkedin.com, `SID`/`__Secure-1PSID` sur google.com, `auth_token` sur x.com, `c_user` sur facebook.com, `_aat` sur airbnb.com ; sur les autres sites, un cookie Secure et HttpOnly au nom de session (session/auth/token/sid) que le profil de Chrome possède aussi. Les cookies anonymes d’une visite antérieure ne comptent pas : l’import se poursuit et indique combien il en a remplacé. `--replace` importe par-dessus une vraie connexion ; les cookies de même nom, domaine et chemin sont écrasés et les autres restent.

Fonctionnement : la commande lit une copie privée de la base de cookies de Chrome (Chrome verrouille le fichier pendant qu’il tourne, et le profil source n’est jamais modifié), la déchiffre avec la clé « Chrome Safe Storage » du Trousseau macOS comme le fait Chrome, puis écrit chaque site par l’API de cookies du navigateur cible lui-même (`add_cookies` de Playwright). La cible les chiffre donc selon son propre mode de stockage, y compris avec un trousseau factice. Les valeurs des cookies ne sont jamais affichées. Le rapport nomme chaque cookie sauté et la raison : expiré, partitionné (il appartient à un seul site intégrateur), impossible à déchiffrer ou rejeté par le navigateur cible.

Limites de cette première version :

- **macOS et Google Chrome uniquement.** Les autres navigateurs et plateformes ne sont pas encore lus.
- **Cookies uniquement.** Le stockage local, les mots de passe enregistrés, l’historique et les extensions ne sont pas importés ; les mots de passe enregistrés ne sont jamais lus.
- **La fenêtre du Trousseau.** macOS peut demander si `security` peut lire « Chrome Safe Storage ». C’est la clé avec laquelle Chrome chiffre ses cookies ; choisissez Autoriser. Si vous refusez, rien n’est importé.
- **Sessions liées à l’appareil.** Un site qui lie sa session à l’appareil (Google, certaines banques) peut tout de même vous demander de vous connecter. Vérifiez avec `co browser --engine wtf go_to https://<site>`.
- Playwright ne sait pas créer de cookies limités à un hôte : un cookie que Chrome gardait pour un hôte exact est donc défini comme cookie de domaine pour cet hôte ; un cookie `__Host-` peut être rejeté pour la même raison, et il est alors signalé comme tel.

## Messages d’erreur

`go_to` renvoie le code de sortie `1` avec `BrowserNavigationError` quand le proxy rejette l’authentification ou que Chromium renvoie une erreur réseau à la place du document de destination. Le code est `NAVIGATION_PROXY_AUTH_FAILED` pour un 407 observé ou une erreur d’authentification explicite, et `NAVIGATION_NETWORK_ERROR` pour les autres échecs réseau de Chromium (y compris les défis rejetés que le pilote présente ainsi). Ces messages omettent les URL et les logs du pilote qui pourraient contenir des identifiants. Une page vide ordinaire ou un document HTTP 404 reste lisible et n’est pas traité comme un échec de transport.

Une adresse qui ne peut pas du tout se charger est refusée avant tout démarrage, avec le code de sortie `2` : un schéma autre que `http`, `https`, `file`, `data`, `about` ou `chrome`, ou un texte qui n’est pas un nom d’hôte.

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

Les erreurs s’affichent sur **stderr** et sortent avec un code non nul (`1` pour une action en échec ; voir Scripts pour les autres). Chacune vous indique l’étape suivante, ce qui est pratique quand un agent IA pilote la CLI et doit se corriger lui-même.

**Fonction inconnue**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

Le premier mot ne correspond à aucune fonction du navigateur. Listez-les avec `co browser help`, ou mettez une tâche complète entre guillemets : `co browser "<instruction>"`.

**Mauvais arguments**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

La fonction existe, mais les arguments ne conviennent pas : elle sort donc avec le code `2` (utilisation) sans s’exécuter. La ligne `usage:` montre la signature exacte ; passez l’argument manquant : `co browser go_to example.com`. Une valeur du mauvais type (`wait abc`) est le même genre d’erreur.

**Délai dépassé**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

Chaque commande reçoit une réponse dans les 120 secondes, ou dans le délai de son propre `--timeout`, s’il est plus long, augmenté de 15 ; le client abandonne 10 secondes après si un daemon arrêté ne répond jamais. Un dépassement de délai du pilote se lit de la même façon (`go_to timed out: Timeout 30000ms exceeded.`), avec une étape suivante, pas un nom d’exception et un journal d’appels.

**Authentification requise** (uniquement pour une tâche de navigateur entre guillemets)

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

L’agent en langage naturel utilise des clés gérées. Lancez `co auth` une fois. Les appels directs de fonctions n’en ont pas besoin.

**Patchright n’est pas installé**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## Dépannage

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## Voir aussi

- [`co auth`](/cli/auth) : les clés gérées pour l’agent de tâches du navigateur
- [Bibliothèque d’outils de navigateur](/useful-tools/browser-tools) : `BrowserAutomation` dans vos propres agents
- [Modèles de projet](/tutorials/templates) : créez un projet dont l’agent pilote cette CLI

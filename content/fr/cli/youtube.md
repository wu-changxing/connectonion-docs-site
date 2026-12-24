---
title: "CLI YouTube : publier et modifier des vidéos (co youtube) | ConnectOnion"
description: "Une CLI YouTube pour les mises en ligne, les titres et les descriptions. Connectez-vous une fois avec Google, vérifiez l’aperçu, puis confirmez. Avec Claude Code et Codex."
heading: "CLI YouTube (`co youtube`)"
source: "ab3bd16d5e71"
anchors: ["read-results","confirmed-writes","limits"]
---

Utilisez l’API officielle YouTube Data avec votre connexion Google enregistrée, comme `co gmail`. Listez les vidéos récentes, lisez des chaînes et des vidéos, et affichez l’aperçu d’une mise en ligne ou d’une modification de métadonnées. Les écritures exigent l’empreinte exacte de l’aperçu actuel.

```bash
co auth google
co youtube
co youtube --help
co youtube channel @YouTube --json
co youtube list @YouTube -n 20
co youtube video 1 --json
co youtube put clip.mp4 --title "Demo #Shorts" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run --json
co youtube update 1 --title "A clearer title" --dry-run --json
```

Connectez-vous une fois avec `co auth google`. Cette commande ajoute l’autorisation YouTube au parcours OAuth habituel de Google ; les commandes suivantes utilisent la connexion enregistrée et renouvellent les jetons avec le même backend que Gmail. Les jetons ne sont jamais passés en argument ni collés à chaque commande. Les opérations YouTube appellent directement l’API.

Il faut pour cela la version correspondante du service oo-api pour identifiants locaux. Par défaut, la connexion Google demande YouTube en plus de Gmail, d’Agenda et de Drive ; utilisez `--scopes` pour restreindre la demande. Les scopes réellement accordés sont enregistrés en local, pas dans une colonne de base de données. Si l’autorisation est refusée, expirée ou absente, reconnectez-vous avec la commande affichée. La CLI accepte un accès en lecture seule pour lire, mais vérifie les autorisations de mise en ligne et de gestion avant une écriture confirmée.

L’opérateur doit activer YouTube Data API pour le projet OAuth Google existant et satisfaire aux exigences de validation d’application de Google. L’autorisation passe par la page de consentement habituelle de Google ; elle n’automatise pas de page web YouTube. Dans cette PR, l’acceptation locale n’utilise que des identifiants fictifs et du HTTP simulé.

## Lire les résultats

`co youtube` seul liste les vidéos récentes de la chaîne autorisée. `list` accepte aussi un ID de chaîne, un @handle ou une URL de chaîne. La commande parcourt la playlist des vidéos mises en ligne, conserve l’ordre, lit les métadonnées par lots et limite les demandes à 200 éléments et dix pages de playlist. Elle ne consomme pas de quota de recherche.

`video` lit les métadonnées et les compteurs ; la commande ne télécharge ni vidéo ni audio. Elle accepte un ID de 11 caractères, une URL watch, Shorts ou youtu.be, ou un numéro de la dernière liste de l’API. Ce numéro n’est résolu que par `~/.co/youtube_last_list.json`, un fichier atomique en mode 0600 qui ne contient que la correspondance entre numéros et ID. Une liste vide conserve la correspondance précédente. Un numéro absent ou corrompu échoue sans récupérer de nouvelle liste. Préférez un ID de vidéo complet après un changement d’autorisations ; une modification vérifie de nouveau le véritable propriétaire.

Dans un terminal, la sortie est un tableau. Dans un pipe, les listes séparent par des tabulations le numéro de ligne, l’ID complet, le titre, la visibilité et les vues. Chaque exécution se termine par une seule commande suivante, écrite telle quelle. `--json` produit un seul objet, avec `ok` et `next_command`. Les compteurs sont des entiers ou null : une valeur absente ne peut donc pas devenir un faux zéro. Les vidéos absentes sont signalées comme « non renvoyées », sans supposer qu’elles sont supprimées ou privées. Le nombre d’abonnés est la valeur de l’API, qui peut être arrondie.

## Écritures confirmées

L’aperçu d’une mise en ligne se fait hors ligne : la commande contrôle un fichier ordinaire, non vide et au nom de vidéo, calcule l’empreinte de ses octets et inclut la chaîne prévue, le titre, la description, la catégorie, la confidentialité et le réglage des notifications. Contrôler l’extension du fichier ne valide ni le codec ni le média. `--privacy` vaut `private` par défaut ; les notifications aux abonnés sont désactivées. Aucun fichier n’est envoyé pendant la préparation du plan.

L’aperçu d’une modification lit la vidéo choisie et vérifie qu’elle appartient à la chaîne du jeton. Il contient l’ancien snippet, le snippet proposé et l’ETag. Seuls le titre et la description peuvent changer ; les champs de snippet omis sont conservés et la partie status n’est jamais envoyée.

Une fois que l’utilisateur a relu et approuvé le plan concret, relancez la même commande avec `--confirm <plan.confirmation>`. Il n’existe pas d’option générale `--yes`. Un changement dans les octets du fichier, les métadonnées, la chaîne ou l’ETag invalide l’empreinte. Une mise en ligne confirmée crée une copie temporaire privée des octets exacts et envoie une seule requête reprenable, avec la progression par blocs sur stderr. Elle a besoin d’espace disque pour cette copie. Une modification confirmée envoie If-Match, pour ne pas écraser des changements simultanés.

Avant une écriture, un reçu local exclusif dans `~/.co/youtube_operations/<digest>.json` consomme le plan. Seuls son empreinte et l’état de la tentative sont conservés, jamais le contenu ni les jetons. Un plantage, un délai dépassé ou une réponse ambiguë ne libère pas ce reçu. Examinez le compte avant toute nouvelle action ; c’est volontairement qu’il n’y a ni nouvelle tentative automatique ni commande pour réinitialiser un reçu. Que le serveur accepte une mise en ligne ne prouve ni son traitement ni sa visibilité publique. Indiquez la visibilité renvoyée et « traitement non vérifié ».

L’ancienne estimation de #261, 1 600 unités de quota par mise en ligne, est obsolète. La page officielle actuelle indique, pour les mises en ligne, une réserve distincte de 100 appels par jour par défaut ; une modification de métadonnées coûte 50 unités. L’aperçu local ne peut pas consulter le quota restant du projet. Les mises en ligne de projets non validés peuvent être limitées à la visibilité privée. Voir [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert), [videos.update](https://developers.google.com/youtube/v3/docs/videos/update) et la [protection des mises à jour par ETag](https://developers.google.com/youtube/v3/getting-started#using-etags).

## Limites

Cette version n’inclut ni recherche, ni statistiques, ni sous-titres, ni commentaires, ni modification de playlists, ni suppression, ni programmation, ni téléchargement de médias. TikTok est exclu de cette version réservée à Google et reste reporté ; voir #1426 et la préversion dans #1439.

Le code de sortie 0 correspond à un résultat de lecture, d’aperçu ou d’écriture ; le code 1 à un échec de l’opération, avec une cause nettoyée et une commande suivante ; le code 2 à une erreur d’usage de Typer. Le mode aperçu est toujours explicite dans la sortie. Le corps des erreurs du fournisseur, les URL et les variables locales contenant des jetons ne sont jamais affichés.

Chaque aperçu d’écriture affiche un `next_command` complet, avec les arguments exacts et l’empreinte de confirmation. Après avoir approuvé ce plan, utilisez la commande affichée. Elle reste visible quand la sortie passe dans un pipe.

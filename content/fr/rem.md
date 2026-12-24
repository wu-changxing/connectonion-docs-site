---
title: "Carnet de notes IA personnel : e-mails et sessions de code | ConnectOnion"
description: "Avec REM, transformez en notes locales les e-mails et les sessions de code que vous approuvez. Explorez un exemple de projet, remontez d’une décision à sa source et créez votre premier carnet."
heading: "Créez votre carnet personnel."
source: "6bdd2ff8b609"
anchors: ["experience-title","truth-title","start","sources-and-storage","stable-channel"]
---

co rem transforme vos e-mails et vos sessions de code en notes locales sur les personnes, les projets et les décisions, chacune reliée à sa source. Il les construit avec votre seul quota Codex. Open source et gratuit.

[Explorer un exemple de carnet](/rem/demo) [Commencer](#start)

Le lecteur du matin Instantané local · carnet inventé

![Le lecteur co rem affiche le point du matin, un souvenir plus ancien à retrouver et les sujets ouverts](/rem/reader-desktop.png)![Le lecteur du matin co rem au format téléphone, avec le contexte du jour et les sujets ouverts](/rem/reader-phone.png)

Une vue du lecteur de la version stable 1.9.0. Les noms et les sources de l’image sont inventés pour la présentation.

[Ouvrir l’exemple de lecteur en taille réelle →](/rem/demo)

La boucle

## La mémoire doit avancer avec vous.

co rem est pensé pour le retour au travail, le moment où le contexte redevient utile.

1. 01 / Pendant la nuit
   ### Gardez le fil.
   Un passage planifié lit les sources que vous avez approuvées et met à jour les pages locales des personnes et des projets.
2. 02 / Le matin
   ### Voyez ce qui a continué.
   Le lecteur distingue les changements de faits sourcés des réécritures de pages, puis montre ce qui attend votre réponse et ce qui reste lié.
3. 03 / Quand cela compte
   ### Essayez de vous souvenir.
   Une page plus ancienne devient une question. Marquez une pause avant de révéler la réponse que co rem a déjà écrite.

À quoi vous pouvez vous fier

## Un souvenir doit montrer sur quoi il repose.

Une carte du matin renvoie à sa page et à ses sources. Le lecteur étiquette différemment les liens directs, les mentions citées et les rétroliens. La mention d’un nom aide à naviguer ; ce n’est pas une relation vérifiée.

Avant l’enregistrement d’une page, chaque citation doit correspondre mot pour mot à la source citée, et un second modèle contrôle les affirmations sourcées. Ce qui échoue repart deux fois chez le rédacteur ; ensuite, seules les phrases réfutées sont supprimées. Un numéro de téléphone ou une adresse e-mail n’est conservé que si les e-mails montrent qu’il appartient bien à la personne ; sinon, la page indique Unknown.

Une fois terminés, les passages nocturnes peuvent comparer les champs Facts et Contact sourcés avant et après l’exécution. Les autres changements de texte ne sont suivis qu’au niveau de la page, et les anciens journaux d’exécution n’ont pas de comparaison par champ. Une page réécrite n’est pas à elle seule un fait nouveau, et révéler une ancienne réponse ne mesure pas la mémorisation. Ces limites sont suivies dans l’[audit produit](https://github.com/openonion/connectonion/blob/main/docs/design-evidence/rem-product-audit-2026-10-01.md).

Commencez avec votre propre carnet

## Essayez co rem sur votre machine.

Le lecteur est un instantané local. Les installations ordinaires reçoivent désormais la version stable 1.9.8.

`co rem init` explore les sources approuvées avec le modèle que vous avez configuré. Les pages de projet rédigées commencent par les constats étayés et renvoient à leurs preuves. Le [guide de la CLI](/cli/rem) explique le contrôle des sources, la progression, les limites nocturnes et `co rem status`.

Terminal 1.9.8

```
python -m pip install --upgrade connectonion
co rem init
co rem open
```

Connectez d’abord une boîte mail avec `co auth google` ou `co auth microsoft`. Sur macOS, `co rem start` affiche les sources et demande votre accord avant de planifier. Sur Linux et Windows, lancez `co rem sync` à la main quand vous voulez une mise à jour ; la planification en arrière-plan n’existe que sur macOS.

**Sources, stockage et limites de la version**

## Sources et stockage

co rem peut utiliser les e-mails Gmail et Outlook connectés, ainsi que les sessions locales de Codex et de Claude Code. Les discussions WhatsApp sont facultatives et se choisissent une par une. Le carnet se trouve sur votre machine, dans `~/.co/rem` ; ses pages lisibles sont en Markdown, et les sources brutes restent dans l’état privé du carnet. Les pages renvoient aux sources enregistrées, pour que vous puissiez voir pourquoi co rem a écrit une affirmation. La référence de la CLI décrit [les réglages exacts des sources, de la relecture et du budget](/cli/rem).

## Canal stable

Le canal par défaut, `pip install connectonion`, correspond à la version stable 1.9.2 et inclut `co rem`. Lisez les [canaux de publication](/releases) et les [notes de la 1.9.1](/releases/1.9.1) pour connaître le périmètre testé et les limites restantes.

[Installer REM](https://rem.openonion.ai/) [Lire la référence de la CLI](/cli/rem) [Comparer les canaux de publication](/releases)

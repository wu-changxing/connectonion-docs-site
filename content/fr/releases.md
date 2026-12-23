---
title: "Versions de ConnectOnion : stable et préversions"
description: "Les versions stables, en stabilisation et préliminaires de ConnectOnion, avec les commandes d’installation exactes."
heading: "Canaux de publication"
lead: "Installez la version stable et parcourez les versions précédentes."
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

Recommandée · Stable

## ConnectOnion 1.9.8

La version par défaut pour un usage quotidien. Les préversions ne la remplacent jamais lors des mises à jour normales.

`python -m pip install --upgrade connectonion`

[Lire les notes de la version stable](/releases/1.9.8)

Sur option · Dernière préversion

## ConnectOnion 1.9.9a2

Un numéro de version exact donne accès à un travail encore en cours de test. Nécessite Python 3.11 ou une version plus récente.

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[Lire les notes de la préversion](/releases/1.9.9a2) [Toutes les versions](/releases/archive)

## Versions précédentes

Parcourez les anciennes préversions, les preuves de publication et la politique de versions dans l’archive complète.

- [Historique complet des versions](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · Lecteur REM](/releases/1.9.0a10)
- [1.9.7 · Version stable précédente](/releases/1.9.7)
- [1.9.0a9 · Premier lecteur REM](/releases/1.9.0a9)

**Comment fonctionnent les canaux de publication**

Indiquer un numéro de version exact vous fait passer à une préversion sans changer les installations stables normales. Une version est promue après des tests sur le paquet publié et dans un vrai navigateur.

- **Alpha** : X.Y.ZaN Travail de développement incomplet, à activer explicitement.
- **Bêta** : X.Y.ZbN Fonctionnalités complètes ; les tests continuent.
- **Release candidate** : X.Y.ZrcN Il ne reste que les corrections bloquantes pour la publication.
- **Stable / LTS** : X.Y.Z Recommandée pour les installations normales.

[Lire la politique de publication](/releases/archive)

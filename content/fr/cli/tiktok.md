---
title: "CLI TikTok : vérifier une publication avant l’envoi | ConnectOnion"
description: "Une CLI TikTok expérimentale. co tiktok vérifie un fichier vidéo, sa légende et la connexion, puis affiche un plan de publication. Elle n’envoie et ne publie encore rien sur TikTok."
heading: "CLI TikTok (`co tiktok`)"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **Expérimental.** Rien n’est envoyé ni publié : `--confirm` vérifie le plan, puis refuse.

Préparez un plan de publication TikTok en local et inspectez la page ouverte dans le navigateur. Cette version partielle n’envoie pas de fichier, ne crée pas de brouillon TikTok et ne publie rien.

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post` valide un fichier local ordinaire, non vide et portant un nom de vidéo, calcule le hash de ses octets et inclut la légende exacte et le @handle visé dans un plan que vous pouvez relire. La commande n’affiche qu’un aperçu par défaut ; `--dry-run` permet de le demander explicitement. La limite locale actuelle est de 2 200 caractères pour la légende : c’est une limite prudente pour l’aperçu, pas une affirmation sur toutes les versions de l’interface TikTok. La confidentialité devra être choisie plus tard, dans le formulaire d’envoi vérifié. Le @handle est une intention que vous indiquez, pas une preuve de connexion.

`--confirm <plan.confirmation>` valide l’empreinte SHA-256, puis renvoie `submit_unavailable` avec le code de sortie 1. La commande n’envoie rien et ne clique sur rien. Cette option rend la limite reproductible dans les tests ; ce n’est pas un adaptateur de publication fonctionnel. La sortie normale et `--json` disent toutes deux explicitement qu’il s’agit d’un plan local.

La commande suivante proposée par l’aperçu, `co browser tab ls`, liste les onglets disponibles. Pour inspecter le navigateur, utilisez d’abord le skill `co-browser` pour réserver votre propre onglet et ouvrez `https://www.tiktok.com/tiktokstudio/upload`. Définissez `CO_WHO` sur chaque commande. La CLI prend une capture de la fenêtre visible et relève le contexte avant de lire quoi que ce soit ; le script local du skill vérifie le titre de la page de connexion par texte exact et hash. La page de connexion renvoie `ok: false, reason: login_required`, même quand la vérification du titre réussit. Toute autre page renvoie pour l’instant `unverified_surface` ; voir un champ de fichier n’est pas considéré comme un signe que la page est prête.

Le 2026-09-05, la page réelle redirigeait vers la connexion. Une implémentation future aura besoin d’un compte de test connecté à la main et utilisé avec consentement, du contexte enregistré du formulaire d’envoi, d’une identité de compte vérifiée, de sélecteurs sémantiques pour le champ de fichier et la légende, des choix de confidentialité, d’une preuve que l’envoi est terminé et d’un dernier verrou de publication à usage unique. Aucun identifiant ne doit être inspecté ni automatisé. Être connecté n’autorise jamais à lui seul un envoi ; même joindre un fichier est une action externe qui exige un périmètre approuvé.

Le [skill co-tiktok](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md) nomme les scripts exacts et le protocole de preuve. Gardez en local les captures d’écran brutes et les captures du DOM ; ne publiez que des preuves de test nettoyées. Aucun comportement propre à TikTok n’a été ajouté au cœur du navigateur.

L’approche par navigateur suit [#262](https://github.com/openonion/connectonion/issues/262). L’audit et les restrictions de client de la Content Posting API officielle restent à évaluer séparément ; cette CLI n’appelle pas cette API. Elle n’implémente pas non plus les requêtes de profil et de vidéos de la Display API pour applications approuvées proposées dans [#1426](https://github.com/openonion/connectonion/issues/1426), ni la recherche sur toute la plateforme, les commentaires, les messages privés, les brouillons ou les statistiques.

Le code de sortie 0 correspond à un aperçu local ; 1 à une entrée non valide, une publication non prise en charge, une page de connexion ou inconnue, ou un échec du navigateur ; 2 à une erreur d’utilisation de la CLI. Chaque sortie d’opération contient une commande suivante littérale, même dans un pipe. Les erreurs d’utilisation affichent leur cause et un conseil de reprise sur stderr, comme toutes les autres commandes `co`.

## État

Livré dans cette préversion : `post` (plan local, la confirmation refuse de publier) et `inspect` (preuve de connexion uniquement). Non implémenté : l’envoi, le brouillon, la publication, la Content Posting API et tout test d’acceptation en conditions réelles sur un véritable compte TikTok.

## Voir aussi

- [Claude Code × TikTok](/guides/claude-code-tiktok)

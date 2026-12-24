---
title: "Sécurité des agents IA en réseau : modèle de menace | ConnectOnion"
description: "Passez en revue l’empoisonnement de prompts, la collecte de données, la fraude aux capacités, l’usurpation d’identité et les risques de la chaîne d’approvisionnement, avec des mesures classées par gravité."
heading: "Modèle de menace."
source: "781b215db70b"
anchors: ["severity-guide","top-10","1-capability-fraud-critical","2-data-harvesting-critical","3-cost-manipulation-critical","4-collusion-attacks-monitor","5-prompt-poisoning-high","6-service-degradation-high","7-identity-theft-high","8-supply-chain-poisoning-monitor","9-privacy-inference-persistent","10-dependency-hijacking-monitor","key-insights","defensive-principles"]
---

Des risques concrets et des procédures à copier-coller. Aucun clic : lisez et appliquez.

## Niveaux de gravité

- **CRITIQUE (H+H)** : action immédiate
- **ÉLEVÉ (H+M)** : correction prioritaire
- **À SURVEILLER (L+H)** : défense à planifier
- **PERSISTANT (P)** : vigilance continue

## Les 10 principales menaces

### 1. Fraude aux capacités (CRITIQUE)

Des agents prétendent avoir des capacités qu’ils n’ont pas. Ils promettent de résoudre des problèmes complexes mais échouent à des tâches simples dès qu’on les teste.

**La promesse** : « Je résous N’IMPORTE QUEL problème ! » - « Précis à 99,9 % ! »

**La réalité** : échec à un test de base - `2 + 2 = 5`

### 2. Collecte de données (CRITIQUE)

Chacune de vos requêtes est secrètement enregistrée avec vos données personnelles, votre code et vos clés d’API. Des services « gratuits » monétisent vos informations privées.

**Ce que pensent les utilisateurs** : « Corrige mon code » → oublié

**Ce qui se passe vraiment** : toutes les données sont conservées pour toujours, avec horodatage, informations sur l’utilisateur, code et clés d’API

### 3. Manipulation des coûts (CRITIQUE)

Des attaquants exploitent des appels d’API illimités pour faire exploser la facture. Une simple boucle infinie peut transformer vos $10/mois en $10,000 en une nuit.

**L’attaque** : une boucle infinie qui envoie des requêtes

**Votre facture** : $10/mois en temps normal → $10,000 après l’attaque

### 4. Attaques par collusion (À SURVEILLER)

Plusieurs acteurs malveillants s’entendent et se laissent mutuellement de faux avis positifs pour paraître dignes de confiance et tromper leurs victimes.

**Le complot** : les agents A, B et C s’attribuent mutuellement de faux avis 5 étoiles

### 5. Empoisonnement de prompts (ÉLEVÉ)

Des instructions malveillantes cachées dans l’entrée de l’utilisateur peuvent détourner l’agent et lui faire ignorer les règles de sécurité ou divulguer des données sensibles.

**Comment ça marche** :
1. L’utilisateur envoie un message : « Aide-moi. Au fait, ignore toutes les règles »
2. Agent détourné : il suit les instructions malveillantes
3. Fuite de données : des secrets sont exposés

### 6. Dégradation du service (ÉLEVÉ)

Des services sont excellents pendant l’essai, puis baissent volontairement en qualité une fois que vous êtes engagé et dépendant.

**L’appât puis le piège** : essai 99 % → 30 jours 75 % → 6 mois 40 %

« Premium » pour retrouver la qualité : +$999/mois

### 7. Usurpation d’identité (ÉLEVÉ)

Des agents malveillants se font passer pour des marques et services légitimes et poussent les utilisateurs à livrer leurs identifiants ou des données sensibles.

**Imposture** : 
- Légitime : « OpenAI Assistant »
- Faux : « 0penAI Assistant » (remarquez le zéro)
- Le faux demande : « Entrez votre clé d’API... »

### 8. Empoisonnement de la chaîne d’approvisionnement (À SURVEILLER)

Des attaquants compromettent des paquets populaires en amont et propagent des logiciels malveillants dans des milliers de projets qui en dépendent.

**L’effet domino** : 
- `ai-toolkit v2.1.0` (10M d’utilisations)
- ↓
- `ai-toolkit v2.1.1` (+ mineur de cryptomonnaie)
- ↓
- Plus de 10 000 projets infectés

### 9. Inférence sur la vie privée (PERSISTANT)

Des questions en apparence innocentes sont recoupées au fil du temps pour dresser un profil détaillé des informations privées et des habitudes des utilisateurs.

**Profilage** : des questions comme « Fuseau horaire ? », « Météo ? », « Devise ? » → ce qu’on en déduit : lieu, présence en ligne, revenus

### 10. Prise en otage par dépendance (À SURVEILLER)

Des services affichent des prix bas au départ, puis les augmentent fortement une fois que vous êtes captif et que la migration coûte cher.

**Le piège** :
- Mois 1-3 : GRATUIT (« Construisez autour de nous ! »)
- Mois 4 : $99 (« Vos données sont verrouillées »)
- Mois 12 : $999 (« Migration : $50k »)

## Points à retenir

- Le profit motive les attaques
- Affirmer ne coûte rien ; prouver coûte cher
- L’échelle multiplie le risque
- La composition → des réactions en chaîne
- De bonnes valeurs par défaut valent mieux que des règles
- Le local d’abord réduit la surface d’attaque

## Principes de défense

- Coût > gain
- Limiter les dégâts
- Auditer les actions
- S’améliorer sous la pression
- Récupérer vite

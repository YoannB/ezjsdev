---
title: "Qwen 4 en local : un site dérivé d'Axons, codé sur mon PC de jeu"
slug: qwen-4-en-local-un-site-derive-d-axons
date: 2026-12-23
description: "Pendant 6 jours, Qwen 4 a codé un site dérivé d'Axons sur mon PC de jeu. Le cadre, les chiffres et ce qui a coincé."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageCard: /articles/qwen-atelier/vignette.webp
imageFrame: false
---

Pendant 6 jours, en décembre 2026, un modèle d'IA a écrit le code d'un site web. Il tournait sur la carte graphique de mon PC de jeu. Le modèle est Qwen 4 35B A3B. Il ne partait pas de zéro. Il a travaillé dans mon socle [Axons](https://github.com/YoannB/axons) (Next.js, version 0.21.0) pour en dériver le site vitrine d'un menuisier. L'artisan est fictif, mais le site est en ligne et le code est public :

- le site sur [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), avec un formulaire de rendez-vous en mode démo (rien n'est envoyé)
- le code sur [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

Cet article développe mon [post LinkedIn du 15 décembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Un post oblige à couper. Ici, je reprends le cadre du test, les chiffres, ce qui a marché et ce qui a coincé. J'ajoute des réponses aux questions que j'avais anticipées.

## Le matériel et le modèle

Le modèle est Qwen 4 35B A3B, quantifié en Q4_K_M. Il tournait sur une RTX 3080 Ti avec 12 Go de mémoire vidéo (VRAM), dans un PC qui a 32 Go de RAM. C'est possible parce que c'est un modèle MoE (mélange d'experts). Seule une petite partie du modèle travaille pour chaque token, et une partie des experts peut rester en RAM.

Le PC de jeu servait de serveur d'IA avec LM Studio. Je pilotais tout depuis mon PC de développement. Mes réglages LM Studio et quelques démos sont publiés sur [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Deux réglages ont compté :

- le contexte, réglé à 64k tokens. C'est mon choix, pas une limite du modèle. La VRAM et la RAM étaient presque pleines, et je voulais éviter de déborder sur le SSD pour garder la vitesse.
- le raisonnement en "high", le réglage par défaut du modèle dans LM Studio.

En génération, le modèle produisait environ 54 tokens par seconde.

## La maquette et le cahier des charges

Qwen 4 est un modèle de texte qui sait lire les images. Ce n'est pas un générateur d'images. La maquette vient donc d'ailleurs. J'ai donné le même prompt simple à ChatGPT Image et à Qwen Image, tous deux en ligne et en version gratuite. J'ai gardé celle de ChatGPT, un peu meilleure. Celle de Qwen Image avait des fautes dans les textes (par exemple "menoisier") et un filigrane. Voici le prompt.

```text
Desktop website mockup, full landing page, clean modern UI design, 1440px wide, high fidelity.
Site of a fictional French craftsman, a carpenter named "Atelier Chêne & Fil".
Top header: small wooden logo, menu "Réalisations", "Savoir-faire", "Contact", language switcher "FR", dark/light toggle.
Hero section: large photo of a handmade oak staircase in warm light, headline "Le bois, sur mesure", short subtitle, one primary button "Prendre rendez-vous".
Section "Réalisations": grid of 6 project cards with photos (kitchen, bookshelf, terrace, door, table, staircase), each with a short title and a date.
Section "Prendre rendez-vous": a contact form card with fields Nom, Email, Téléphone, Type de projet (dropdown), a small calendar date picker, a message area and a button "Envoyer la demande".
Footer: address in Nantes, "Mentions légales", "Confidentialité".
Style: warm natural palette (oak, cream, dark green accents), generous whitespace, rounded cards, soft shadows, elegant serif headings with a clean sans-serif body, realistic photos, crisp legible text, no lorem ipsum.
```

La maquette ne couvre que la page d'accueil. Aucune photo n'était fournie à part. Qwen a trouvé seul les coordonnées des photos dans la maquette. Il les a découpées avec la bibliothèque sharp pour en faire des images du site.

Le cahier des charges de départ a été écrit avec Claude, à partir de la maquette. Il dit que le texte l'emporte sur la maquette. Certains écarts sont voulus :

- des sections en plus
- un formulaire plus complet
- pas d'icônes de réseaux sociaux
- une mention "Site de démonstration"

Il demandait aussi l'accessibilité :

- des contrastes conformes WCAG AA dans les deux thèmes
- une galerie utilisable au clavier
- un formulaire avec de vrais labels
- un sélecteur de date utilisable au clavier

La maquette et le cahier des charges sont dans le dépôt, dans [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) et [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## L'environnement, OpenCode et mes agents

Qwen travaillait dans OpenCode, avec mes propres agents. Il y a un chef, un architecte, un développeur, un testeur, etc. Ils se passent les tâches à partir de specs et d'un fichier de statut. Les sous-agents sont lancés un par un.

J'avais pensé cet environnement de mai à septembre 2026 pour de petits modèles locaux, sans vrai succès. Il impose par exemple un seul outil à la fois, parce qu'aucun petit modèle n'y arrivait avant. Claude l'a repris et corrigé pour ce test.

## Ce que Qwen a fait

- 4 specs et 62 tâches planifiées
- les pages et le formulaire de rendez-vous
- le logo et le favicon, en SVG
- 13 images du site, découpées dans la maquette (l'escalier du haut de page, l'atelier, les réalisations de l'accueil, l'escalier suspendu et sa galerie)
- les textes en français et en anglais
- 9 commits, co-signés avec moi par le compte GitHub que je lui ai créé, [qwen4-local](https://github.com/qwen4-local)

Les 34 autres images du site ne sont pas des photos. Ce sont des aplats de couleur unie, faits par un script sharp, qui tiennent la place des images manquantes.

Par rapport à Axons v0.21.0, 195 fichiers ont été modifiés, avec 8 401 lignes ajoutées et 2 599 supprimées. Les 68 fichiers binaires (images et polices) ne comptent pas dans les lignes. C'était l'état au moment du post. Un dernier petit correctif de la CI a ajouté 33 lignes depuis, soit 8 434 au total.

## Ce qui ne vient pas de lui

Ce test n'est pas "100 % local". Trois choses viennent d'IA en ligne :

- la maquette, faite avec ChatGPT Image
- le cahier des charges de départ, écrit avec Claude
- le suivi, avec une session de Claude. Elle lisait les échanges de Qwen et m'aidait à rédiger mes consignes. Elle a parfois fourni la solution, que Qwen a ensuite appliquée (la liste des commits à faire, quelques correctifs de fin de projet).

Les specs détaillées et le code ont été écrits en local, par les agents qui tournaient sur Qwen.

## Le cadre et les chiffres

Le cadre du test :

- un contexte de 64k tokens (65 536)
- la compaction, c'est-à-dire le résumé de la conversation quand le contexte est plein. OpenCode la lançait tout seul à 49 152 tokens (65 536 moins 16 384 réservés), 336 fois au total.
- une seule spec retouchée en cours de route, pour uniformiser le menu
- des tâches découpées plus finement à partir du 3e jour sur 6, pour tenir dans le contexte

Les chiffres, tirés de la base de données d'OpenCode et de Git :

- 18 sessions principales, qui ont lancé 170 sous-agents
- 6 362 appels au modèle et 151 messages de ma part
- 7,9 millions de tokens générés par le modèle (5,67 millions de réflexion et 2,18 millions de sortie)
- 54 tokens par seconde en génération
- 60,8 heures de travail actif

Le temps se répartit ainsi.

| Poste                               | Durée       | Part  |
| ----------------------------------- | ----------- | ----- |
| Réflexion du modèle (thinking)      | 27,5 h      | 45 %  |
| Compaction                          | 10,4 h      | 17 %  |
| Lecture du prompt (prefill)         | 10,3 h      | 17 %  |
| Écriture (texte et appels d'outils) | environ 6 h | 9 %   |
| Commandes                           | 4,5 h       | 7,5 % |

La mesure exclut le temps des délégations, pour ne pas compter deux fois les sous-agents. L'écriture elle-même ne pèse qu'environ 6 heures (5,8 h sur l'infographie). Selon la façon de mesurer, on trouve entre 5,6 h et 7,7 h. L'essentiel du temps part dans la réflexion. Le reste part surtout à relire et à résumer ce qui ne tient pas dans 64k.

## Ce qui a marché, ce qui a coincé

C'était la première fois que j'allais aussi loin dans un test de code en local avec une IA. C'était aussi la première fois sur un socle existant. Mon environnement n'était pas encore assez travaillé pour les tests. Il manquait surtout la façon dont les agents les découpent et les pratiquent, et le bon volume pour chaque tâche.

Ce qui a bien marché :

- les tâches courtes, sur un seul fichier
- Qwen a souvent fait mieux que prévu. Par exemple, il a plusieurs fois lancé deux lectures de fichiers en parallèle sans souci. Mon environnement ne prévoyait pourtant qu'un outil à la fois.
- la traduction en anglais, rapide, puis la maintenance des deux fichiers de langue

Ce qui a coincé :

- **Les clés de traduction.** Elles ont été créées sans être traduites au fur et à mesure. Jusqu'à la phase 3 environ, les pages partaient en erreur en local faute de traductions. Remplir le fichier français d'un coup a obligé le modèle à relire chaque fichier de code pour retrouver les clés. Il y a eu beaucoup de compactions.
- **Les commits.** Ils ont été préparés en un seul bloc à la fin, pour être sûr que le projet se termine. Reconstituer l'ordre a demandé de relire tous les fichiers et des `git diff`, avec des compactions en chaîne. Claude a alors fourni la liste des commits, et Qwen les a faits sans problème.
- **Les images WebP.** LM Studio ne transmettait pas le WebP au modèle, même après avoir déclaré la lecture d'images dans `opencode.json`. Il a fallu faire une copie PNG de la maquette. Une session a aussi été perdue sur une erreur 400 en ouvrant un fichier `.webp`.
- **Les tests.** Avec 64k, charger Playwright et les fichiers utiles obligeait à compacter presque à chaque message. 5 specs de tests e2e étaient prévues. La première a fonctionné, mais il a fallu environ 5 h 30 pour l'écrire et la faire passer. Les 4 autres auraient sûrement pris plusieurs jours de plus, j'ai arrêté là. Je l'ai noté avec Claude.

Avec Claude, on a aussi constaté qu'on avait surestimé Qwen et les 64k sur certaines parties, et sous-estimé Qwen sur d'autres.

## Ce que j'en retiens

- Découper les tâches de façon atomique quand le contexte est petit.
- Traiter les clés de langue au fur et à mesure, pas à la fin.
- Faire les commits et les PR au fil de l'eau, comme dans un vrai projet.
- Axons est gros pour du front seul. Un contexte de 128k serait sûrement plus efficace que 64k.

## La maquette et le site livré

À gauche, la maquette. À droite, la page d'accueil du site en ligne, en thème clair. La maquette fait 1024 x 1536 pixels. La capture du site a été faite à 1440 pixels de large le 19 décembre 2026, puis réduite à la même largeur. Le site est plus long, à cause des sections ajoutées par le cahier des charges.

![À gauche, la maquette de la page d'accueil faite avec ChatGPT Image. À droite, la page d'accueil du site livré, capturée en thème clair. Même ambiance crème et vert, même escalier en photo, mêmes réalisations, avec deux sections en plus et un pied de page beige.](/articles/qwen-atelier/maquette-et-site.webp)

Ce qui est fidèle :

- l'ambiance, avec le crème, le vert foncé, le chêne et les titres à empattements
- le haut de page avec la photo de l'escalier, le même titre et le même bouton
- la grille de 6 réalisations en 3 x 2, avec les mêmes sujets et des photos bien découpées
- le bloc de rendez-vous, avec le panneau vert et le rabot à gauche

Les écarts :

- le logo et le nom bien plus petits
- le haut de page encadré et arrondi au lieu de prendre toute la largeur
- le titre coupé en "Le bois, sur / mesure"
- le bouton du haut de page en vert pâle, peu contrasté
- une grille plus étroite
- un formulaire moins soigné (la liste "Sélectionnez un ty..." tronquée, le texte d'exemple du message coupé, la case de consentement décalée)
- un pied de page beige au lieu de vert foncé, sans icônes de réseaux sociaux (ça, c'est voulu par le cahier des charges)

Les autres pages n'avaient pas de maquette, d'où leur affichage plus basique. Les photos ont été découpées en évitant le texte incrusté dans la maquette. Elles sont parfois petites et un peu pixelisées. Sur la page des réalisations, "Charger la suite" affiche deux réalisations de plus. Leur couverture est un simple aplat de couleur. La maquette ne les montrait pas, et Qwen n'a pas inventé de photo.

Il reste aussi une erreur technique, invisible pour un visiteur. C'est l'erreur React n° 418, dans la console du navigateur. La page est d'abord construite en HTML sur le serveur, puis React la reprend dans le navigateur. Quand les deux versions ne correspondent pas, React affiche cette erreur et reconstruit la partie concernée dans le navigateur. La page s'affiche quand même. L'erreur n'est pas corrigée.

Le post a aussi suscité des questions sur le design et l'accessibilité. Le design n'était pas le sujet du test. Je voulais voir comment un modèle local code et se débrouille face aux problèmes. Il devait faire évoluer un projet existant sans trahir ses choix techniques. Qwen 4 en local n'est pas un outil de design, et ce test ne dit pas qu'une IA remplace un designer.

Pour l'accessibilité, PageSpeed Insights donne 100 sur la page d'accueil le 19 décembre 2026, sur mobile comme sur ordinateur. C'est un contrôle automatique, qui ne voit qu'une partie des problèmes. Le socle Axons apporte déjà la navigation au clavier, un lien d'évitement, un sélecteur de langue accessible et le thème sombre. Le cahier des charges demandait en plus des contrastes WCAG AA. Mais le test axe avec Playwright faisait partie des tests e2e non lancés. Ce point n'a donc pas été vérifié. C'est justement ce test qui permet de valider les seuils et de les corriger. Une consigne seule ne suffit pas, même avec un gros modèle en ligne.

## Les questions que j'avais anticipées

### Pourquoi en local et pas avec une API ?

Pour voir jusqu'où va un modèle sur du matériel grand public, pour le code lui-même. Je teste ces modèles depuis mai 2026. C'est la première fois que ça va jusqu'à un site en ligne.

### Ça tourne vraiment sur une 3080 Ti de 12 Go ?

Oui, grâce au MoE. Une partie des experts reste en RAM (32 Go). La VRAM et la RAM étaient presque pleines, d'où mon choix de 64k de contexte.

### Pourquoi 64k et pas plus ?

Pour ne pas déborder sur le SSD et garder environ 54 tokens par seconde. Avec le recul, Axons est gros pour du front seul. 128k serait sûrement plus efficace.

### Pourquoi 60 heures pour un site vitrine ?

La génération est rapide. Mais 45 % du temps part dans la réflexion du modèle, et la compaction pèse à elle seule 10,4 heures. Avec 64k, le modèle devait souvent résumer la conversation et relire ses fichiers.

### Pourquoi un seul test e2e sur 5 ?

Avec 64k, charger Playwright et les fichiers utiles obligeait à compacter presque à chaque message. La première spec a fonctionné, mais il a fallu environ 5 h 30 pour l'écrire et la faire passer. Les 4 autres auraient sûrement pris plusieurs jours de plus. J'ai préféré m'arrêter là et mettre le site en ligne.

### Ça remplace Claude ou un modèle dans le cloud ?

Non, pas pour moi. Le cloud reste bien plus rapide et plus autonome. Mais voir un modèle local tenir un vrai projet pendant 6 jours sur mon PC de jeu, je ne l'imaginais pas avant ce test.

### Le code est-il propre ?

Il est public, chacun peut en juger sur [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). Les limites connues sont listées dans le README.

### Combien ça coûte ?

Pas d'abonnement pour le modèle. Mais je n'ai pas mesuré l'électricité, donc je n'ai pas de chiffre. Le modèle a occupé toute la carte graphique pendant 6 jours. Le PC de jeu a servi de radiateur d'appoint.

## Liens

- Le site sur [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- Le code sur [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- La maquette dans [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- Le cahier des charges dans [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- Le compte GitHub de Qwen, [github.com/qwen4-local](https://github.com/qwen4-local)
- Mes réglages LM Studio et mes démos sur [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- Le post LinkedIn d'origine, du [15 décembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

---
title: "Qwen 4 en local : un site dérivé d'Axons, codé sur mon PC de jeu"
slug: qwen-4-en-local-un-site-derive-d-axons
date: 2026-12-19
description: "Pendant 6 jours, Qwen 4 a codé un site dérivé d'Axons sur mon PC de jeu : le cadre, les chiffres, ce qui a coincé."
image: /articles/qwen-atelier/couverture.png
---

[Voir l'infographie en grand](/articles/qwen-atelier/infographie.png)

Pendant 6 jours, en décembre 2026, un modèle d'IA qui tournait sur la carte graphique de mon PC de jeu a écrit le code d'un site web. Le modèle est Qwen 4 35B A3B. Il ne partait pas de zéro : il a travaillé dans mon socle [Axons](https://github.com/YoannB/axons) (Next.js, version 0.21.0) pour en dériver le site vitrine d'un menuisier. L'artisan est fictif, mais le site est en ligne et le code est public :

- le site : [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/) (le formulaire de rendez-vous est en mode démo, rien n'est envoyé) ;
- le code : [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4).

Cet article développe mon [post LinkedIn du 15 décembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Un post oblige à couper ; ici, je reprends le cadre du test, les chiffres, ce qui a marché, ce qui a coincé, et les réponses aux questions qu'on m'a posées.

## Le matériel et le modèle

Le modèle est Qwen 4 35B A3B, quantifié en Q4_K_M. Il tournait sur une RTX 3080 Ti avec 12 Go de mémoire vidéo (VRAM), dans un PC qui a 32 Go de RAM. C'est possible parce que c'est un modèle MoE (mélange d'experts) : seule une petite partie du modèle travaille pour chaque token, et une partie des experts peut rester en RAM.

Le PC de jeu servait de serveur d'IA avec LM Studio, et je pilotais tout depuis mon PC de développement. Mes réglages LM Studio et quelques démos sont publiés ici : [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Deux réglages ont compté :

- le contexte, réglé à 64k tokens. C'est mon choix, pas une limite du modèle : la VRAM et la RAM étaient presque pleines, et je voulais éviter de déborder sur le SSD pour garder la vitesse ;
- le raisonnement en "high", le réglage par défaut du modèle dans LM Studio.

En génération, le modèle produisait environ 54 tokens par seconde.

## Le point de départ : la maquette et le cahier des charges

Qwen 4 est un modèle de texte qui sait lire les images, pas un générateur d'images. La maquette vient donc d'ailleurs. J'ai donné le même prompt simple à ChatGPT Image et à Qwen Image, tous deux en ligne et en version gratuite. J'ai gardé celle de ChatGPT, un peu meilleure : celle de Qwen Image avait des fautes dans les textes (par exemple "menoisier") et un filigrane. Le prompt :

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

La maquette ne couvre que la page d'accueil. Aucune photo n'était fournie à part : Qwen a trouvé seul les coordonnées des photos dans la maquette et les a découpées avec la bibliothèque sharp pour en faire les images du site.

Le cahier des charges de départ a été écrit avec Claude, à partir de la maquette. Il dit que le texte l'emporte sur la maquette, avec des écarts voulus : des sections en plus, un formulaire plus complet, pas d'icônes de réseaux sociaux, et une mention "Site de démonstration". Il demandait aussi l'accessibilité : des contrastes conformes WCAG AA dans les deux thèmes, une galerie utilisable au clavier, un formulaire avec de vrais labels et un sélecteur de date utilisable au clavier.

La maquette et le cahier des charges sont dans le dépôt : [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) et [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## L'environnement : OpenCode et mes agents

Qwen travaillait dans OpenCode, avec mes propres agents : un chef, un architecte, un développeur, un testeur, etc. Ils se passent les tâches à partir de specs et d'un fichier de statut, et les sous-agents sont lancés un par un.

J'avais pensé cet environnement de mai à septembre 2026 pour de petits modèles locaux, sans vrai succès. Comme aucun petit modèle n'y arrivait, il impose par exemple un seul outil à la fois. Claude l'a repris et corrigé pour ce test.

## Ce que Qwen a fait

- 4 specs et 62 tâches planifiées ;
- les pages et le formulaire de rendez-vous ;
- le logo et le favicon, en SVG ;
- les photos du site, découpées dans la maquette ;
- les textes en français et en anglais ;
- 9 commits, co-signés avec moi par le compte GitHub que je lui ai créé : [qwen4-local](https://github.com/qwen4-local).

Au total, 195 fichiers modifiés et 8 401 lignes ajoutées par rapport au socle Axons.

## Ce qui ne vient pas de lui

Ce test n'est pas "100 % local". Trois choses viennent d'IA en ligne :

- la maquette, faite avec ChatGPT Image ;
- le cahier des charges de départ, écrit avec Claude ;
- le suivi, avec une session de Claude qui lisait les échanges de Qwen, m'aidait à rédiger mes consignes et a parfois fourni la solution, que Qwen a ensuite appliquée : la liste des commits à faire, quelques correctifs de fin de projet.

Les specs détaillées et le code ont été écrits en local, par les agents qui tournaient sur Qwen.

## Le cadre et les chiffres

Le cadre du test :

- un contexte de 64k tokens (65 536) ;
- la compaction, c'est-à-dire le résumé de la conversation quand le contexte est plein, lancée automatiquement par OpenCode à 49 152 tokens (65 536 moins 16 384 réservés) : 336 fois au total ;
- une seule spec retouchée en cours de route, pour uniformiser le menu ;
- des tâches découpées plus finement à partir du 3e jour sur 6, pour tenir dans le contexte.

Les chiffres, tirés de la base de données d'OpenCode et de Git :

- 18 sessions principales, qui ont lancé 170 sous-agents ;
- 6 362 appels au modèle et 151 messages de ma part ;
- 7,9 millions de tokens générés par le modèle ;
- 54 tokens par seconde en génération ;
- 60,8 heures de travail actif.

Le temps se répartit ainsi :

| Poste                               | Durée  | Part |
| ----------------------------------- | ------ | ---- |
| Réflexion du modèle (thinking)      | 27,5 h | 45 % |
| Compaction                          | 10,4 h | 17 % |
| Lecture du prompt (prefill)         | 10,3 h | 17 % |
| Écriture (texte et appels d'outils) | 5,8 h  | 10 % |
| Commandes                           | 4,5 h  | 7 %  |

Ces 5 postes font 58,5 heures sur 60,8. L'écriture elle-même ne pèse que 5,8 heures. L'essentiel du temps part dans la réflexion, et dans le fait de relire et de résumer ce qui ne tient pas dans 64k.

## Ce qui a marché, ce qui a coincé

C'était la première fois que j'allais aussi loin dans un test de code en local avec une IA, et la première fois sur un socle existant. Mon environnement prévoyait tout, mais il n'avait jamais été testé jusque-là.

Ce qui a bien marché :

- les tâches courtes, sur un seul fichier ;
- Qwen a souvent fait mieux que prévu. Par exemple, on l'a vu plusieurs fois lancer deux lectures de fichiers en parallèle sans souci, alors que mon environnement ne prévoyait qu'un outil à la fois ;
- la traduction en anglais, rapide, puis la maintenance des deux fichiers de langue.

Ce qui a coincé :

- **Les clés de traduction.** Elles ont été créées sans être traduites au fur et à mesure. Jusqu'à la phase 3 environ, les pages partaient en erreur en local faute de traductions. Remplir le fichier français d'un coup a obligé le modèle à relire chaque fichier de code pour retrouver les clés, avec beaucoup de compactions.
- **Les commits.** Ils ont été préparés en un seul bloc à la fin, pour être sûr que le projet se termine. Reconstituer l'ordre a demandé de relire tous les fichiers et des `git diff`, avec des compactions en chaîne. Claude a alors fourni la liste des commits, et Qwen les a faits sans problème.
- **Les tests.** Avec 64k, charger Playwright et les fichiers utiles obligeait à compacter presque à chaque message. La première spec de tests e2e a fonctionné, mais elle a pris une journée entière. Il en restait 4 sur les 5 prévues, et je n'ai pas voulu y passer sûrement 4 jours de plus : j'ai arrêté là, et je l'ai noté avec Claude.

Avec Claude, nous avons aussi constaté que nous avions surestimé Qwen et les 64k sur certaines parties, et sous-estimé Qwen sur d'autres.

## Ce que j'en retiens

- Découper les tâches de façon atomique quand le contexte est petit.
- Traiter les clés de langue au fur et à mesure, pas à la fin.
- Faire les commits et les PR au fil de l'eau, comme dans un vrai projet.
- Axons est gros pour du front seul : un contexte de 128k serait sûrement plus efficace que 64k.

## La maquette et le site livré

À gauche la maquette, à droite la page d'accueil du site en ligne, en thème clair. La maquette fait 1024 x 1536 pixels ; la capture du site a été faite à 1440 pixels de large le 19 décembre 2026, puis réduite à la même largeur. Le site est plus long, à cause des sections ajoutées par le cahier des charges.

[![À gauche, la maquette de la page d'accueil faite avec ChatGPT Image. À droite, la page d'accueil du site livré, capturée en thème clair : même ambiance crème et vert, même escalier en photo, mêmes réalisations, avec deux sections en plus et un pied de page beige.](/articles/qwen-atelier/maquette-et-site.webp)](/articles/qwen-atelier/maquette-et-site.webp)

Ce qui est fidèle :

- l'ambiance : crème, vert foncé, chêne, titres à empattements ;
- le haut de page avec la photo de l'escalier, le même titre et le même bouton ;
- la grille de 6 réalisations en 3 x 2, avec les mêmes sujets et des photos bien découpées ;
- le bloc de rendez-vous, avec le panneau vert et le rabot à gauche.

Les écarts :

- le logo et le nom bien plus petits ;
- le haut de page encadré et arrondi au lieu de prendre toute la largeur, et le titre coupé en "Le bois, sur / mesure" ;
- le bouton du haut de page en vert pâle, peu contrasté ;
- une grille plus étroite ;
- un formulaire moins soigné : la liste "Sélectionnez un ty..." tronquée, le texte d'exemple du message coupé, la case de consentement décalée ;
- un pied de page beige au lieu de vert foncé, sans icônes de réseaux sociaux (ça, c'est voulu par le cahier des charges).

Les autres pages n'avaient pas de maquette, d'où leur affichage plus basique. Les photos, découpées en évitant le texte incrusté dans la maquette, sont parfois petites et un peu pixelisées. Et sur la page des réalisations, après "Charger la suite", deux cases restent sans image : la maquette ne les montrait pas, et Qwen n'en a pas inventé.

Il reste aussi une erreur technique, invisible pour un visiteur : l'erreur React n° 418 dans la console du navigateur. La page est d'abord construite en HTML sur le serveur, puis React la reprend dans le navigateur. Quand les deux versions ne correspondent pas, React affiche cette erreur et reconstruit la partie concernée dans le navigateur. La page s'affiche quand même. L'erreur n'est pas corrigée.

Le post a aussi suscité des questions sur le design et l'accessibilité. Sur le design : ce n'était pas le sujet du test. Je voulais voir comment un modèle local code et se débrouille face aux problèmes, en faisant évoluer un projet existant sans trahir ses choix techniques. Qwen 4 en local n'est pas un outil de design, et ce test ne dit pas qu'une IA remplace un designer.

Sur l'accessibilité, le 19 décembre 2026, PageSpeed Insights donne 100 en accessibilité sur la page d'accueil, sur mobile comme sur ordinateur. Mais c'est un contrôle automatique, qui ne voit qu'une partie des problèmes. Le socle Axons apporte la navigation au clavier, un lien d'évitement et un sélecteur de langue accessible. En revanche, le test axe avec Playwright, prévu par le cahier des charges, faisait partie des tests e2e non lancés. Le travail de Qwen sur l'accessibilité n'a donc pas été vérifié, et le contraste, par exemple, n'a pas été travaillé. Le site a aussi un thème sombre.

## Questions fréquentes

### Pourquoi en local et pas avec une API ?

Pour voir jusqu'où va un modèle sur du matériel grand public, pour le code lui-même. Je teste ces modèles depuis mai 2026, et c'est la première fois que ça va jusqu'à un site en ligne.

### Ça tourne vraiment sur une 3080 Ti de 12 Go ?

Oui, grâce au MoE : une partie des experts reste en RAM (32 Go). La VRAM et la RAM étaient presque pleines, d'où mon choix de 64k de contexte.

### Pourquoi 64k et pas plus ?

Pour ne pas déborder sur le SSD et garder environ 54 tokens par seconde. Avec le recul, Axons est gros pour du front seul, et 128k serait sûrement plus efficace.

### Pourquoi 60 heures pour un site vitrine ?

La génération est rapide, mais 45 % du temps part dans la réflexion du modèle, et la compaction pèse à elle seule 10,4 heures. Avec 64k, le modèle devait souvent résumer la conversation et relire ses fichiers.

### Pourquoi un seul test e2e sur 5 ?

Le premier test e2e a fonctionné, mais il a pris une journée : avec 64k, charger Playwright et les fichiers utiles obligeait à compacter presque à chaque message. Les 4 autres auraient sûrement pris 4 jours de plus. J'ai préféré m'arrêter là et mettre le site en ligne.

### Ça remplace Claude ou un modèle dans le cloud ?

Non, pas pour moi. Le cloud reste bien plus rapide et plus autonome. Mais voir un modèle local tenir un vrai projet pendant 6 jours, sur mon PC de jeu, je ne l'imaginais pas avant ce test.

### Le code est-il propre ?

Il est public, chacun peut en juger : [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). Les limites connues sont listées dans le README.

### Combien ça coûte ?

Pas d'abonnement pour le modèle. Mais je n'ai pas mesuré l'électricité, donc je n'ai pas de chiffre. Le modèle occupait toute la carte graphique pendant 6 jours, et le PC de jeu a servi de radiateur d'appoint.

## Liens

- Le site : [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- Le code : [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- La maquette : [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- Le cahier des charges : [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- Le compte GitHub de Qwen : [github.com/qwen4-local](https://github.com/qwen4-local)
- Mes réglages LM Studio et mes démos : [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- Le post LinkedIn d'origine : [15 décembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

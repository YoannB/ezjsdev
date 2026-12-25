---
title: "Qwen 4 in locale: un sito derivato da Axons, programmato sul mio PC da gioco"
slug: qwen-4-in-locale-un-sito-derivato-da-axons
date: 2026-12-23
description: "Per 6 giorni, Qwen 4 ha programmato un sito derivato da Axons sul mio PC da gioco. Il contesto, i numeri e ciò che si è inceppato."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageCard: /articles/qwen-atelier/vignette.webp
imageFrame: false
---

Per 6 giorni, a dicembre 2026, un modello di IA ha scritto il codice di un sito web. Girava sulla scheda grafica del mio PC da gioco. Il modello è Qwen 4 35B A3B. Non partiva da zero. Ha lavorato dentro la mia base [Axons](https://github.com/YoannB/axons) (Next.js, versione 0.21.0) per derivarne il sito vetrina di un falegname. L'artigiano è inventato, ma il sito è online e il codice è pubblico:

- il sito su [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), con un modulo di appuntamento in modalità demo (non viene inviato nulla)
- il codice su [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

Questo articolo sviluppa il mio [post LinkedIn del 15 dicembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Un post obbliga a tagliare. Qui riprendo il contesto del test, i numeri, ciò che ha funzionato e ciò che si è inceppato. Aggiungo le risposte alle domande che avevo previsto. Le immagini sono in francese.

## L'hardware e il modello

Il modello è Qwen 4 35B A3B, quantizzato in Q4_K_M. Girava su una RTX 3080 Ti con 12 GB di memoria video (VRAM), in un PC con 32 GB di RAM. È possibile perché è un modello MoE (mixture of experts). Per ogni token lavora solo una piccola parte del modello, e una parte degli esperti può restare in RAM.

Il PC da gioco faceva da server di IA con LM Studio. Pilotavo tutto dal mio PC di sviluppo. Le mie impostazioni di LM Studio e alcune demo sono pubblicate su [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Due impostazioni hanno contato:

- il contesto, impostato a 64k token. È stata una mia scelta, non un limite del modello. La VRAM e la RAM erano quasi piene, e volevo evitare di sconfinare sull'SSD per mantenere la velocità.
- il ragionamento in "high", l'impostazione predefinita del modello in LM Studio.

In generazione, il modello produceva circa 54 token al secondo.

## Il mockup e il capitolato

Qwen 4 è un modello di testo che sa leggere le immagini. Non è un generatore di immagini. Il mockup viene quindi da altrove. Ho dato lo stesso prompt semplice a ChatGPT Image e a Qwen Image, entrambi online e in versione gratuita. Ho tenuto quello di ChatGPT, un po' migliore. Quello di Qwen Image aveva errori nei testi in francese (per esempio "menoisier") e una filigrana. Ecco il prompt.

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

Il mockup copre solo la home page. Non è stata fornita nessuna foto a parte. Qwen ha trovato da solo le coordinate delle foto nel mockup. Le ha ritagliate con la libreria sharp per farne immagini del sito.

Il capitolato iniziale è stato scritto con Claude, a partire dal mockup. Dice che il testo prevale sul mockup. Alcune differenze sono volute:

- sezioni in più
- un modulo più completo
- nessuna icona dei social network
- una dicitura "sito dimostrativo"

Chiedeva anche l'accessibilità:

- contrasti conformi a WCAG AA nei due temi
- una galleria utilizzabile da tastiera
- un modulo con vere etichette
- un selettore di data utilizzabile da tastiera

Il mockup e il capitolato sono nel repository, in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) e [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## L'ambiente, OpenCode e i miei agenti

Qwen lavorava in OpenCode, con i miei agenti. C'è un capo, un architetto, uno sviluppatore, un tester, ecc. Si passano i compiti a partire da specifiche e da un file di stato. I sotto-agenti vengono lanciati uno alla volta.

Avevo pensato questo ambiente da maggio a settembre 2026 per piccoli modelli locali, senza vero successo. Per esempio impone un solo strumento alla volta, perché nessun piccolo modello ci riusciva prima. Claude lo ha ripreso e corretto per questo test.

## Cosa ha fatto Qwen

- 4 specifiche e 62 compiti pianificati
- le pagine e il modulo di appuntamento
- il logo e la favicon, in SVG
- 13 immagini del sito, ritagliate dal mockup (la scala in cima alla pagina, il laboratorio, i lavori della home page, la scala sospesa e la sua galleria)
- i testi in francese e in inglese
- 9 commit, firmati insieme a me dall'account GitHub che gli ho creato, [qwen4-local](https://github.com/qwen4-local)

Le altre 34 immagini del sito non sono foto. Sono campiture di colore uniforme, fatte da uno script sharp, che prendono il posto delle immagini mancanti.

Rispetto ad Axons v0.21.0, sono stati modificati 195 file, con 8.401 righe aggiunte e 2.599 tolte. I 68 file binari (immagini e font) non contano nelle righe. Era lo stato al momento del post. Un'ultima piccola correzione della CI ha aggiunto 33 righe da allora, per 8.434 in totale.

## Cosa non viene da lui

Questo test non è "100 % locale". Tre cose vengono da IA online:

- il mockup, fatto con ChatGPT Image
- il capitolato iniziale, scritto con Claude
- il monitoraggio, con una sessione di Claude. Leggeva gli scambi di Qwen e mi aiutava a scrivere le mie istruzioni. A volte ha fornito la soluzione, che Qwen ha poi applicato (la lista dei commit da fare, alcune correzioni di fine progetto).

Le specifiche dettagliate e il codice sono stati scritti in locale, dagli agenti che giravano su Qwen.

## Il contesto e i numeri

Il contesto del test:

- un contesto di 64k token (65.536)
- la compattazione, cioè il riassunto della conversazione quando il contesto è pieno. OpenCode la avviava da solo a 49.152 token (65.536 meno 16.384 riservati), 336 volte in tutto.
- una sola specifica ritoccata strada facendo, per uniformare il menu
- compiti suddivisi più finemente dal terzo giorno su 6, per stare nel contesto

I numeri, presi dal database di OpenCode e da Git:

- 18 sessioni principali, che hanno lanciato 170 sotto-agenti
- 6.362 chiamate al modello e 151 messaggi da parte mia
- 7,9 milioni di token generati dal modello (5,67 milioni di ragionamento e 2,18 milioni di output)
- 54 token al secondo in generazione
- 60,8 ore di lavoro attivo

Il tempo si ripartisce così.

| Voce                                      | Durata    | Quota |
| ----------------------------------------- | --------- | ----- |
| Ragionamento del modello (thinking)       | 27,5 h    | 45 %  |
| Compattazione                             | 10,4 h    | 17 %  |
| Lettura del prompt (prefill)              | 10,3 h    | 17 %  |
| Scrittura (testo e chiamate di strumenti) | circa 6 h | 9 %   |
| Comandi                                   | 4,5 h     | 7,5 % |

La misura esclude il tempo delle deleghe, per non contare due volte i sotto-agenti. La scrittura vera e propria pesa solo circa 6 ore (5,8 h sull'infografica). A seconda del modo di misurare, si ottiene tra 5,6 h e 7,7 h. La maggior parte del tempo va nel ragionamento. Il resto va soprattutto nel rileggere e riassumere ciò che non sta in 64k.

## Cosa ha funzionato, cosa si è inceppato

Era la prima volta che arrivavo così lontano in un test di codice in locale con un'IA. Era anche la prima volta su una base esistente. Il mio ambiente non era ancora abbastanza curato per i test. Mancava soprattutto il modo in cui gli agenti li suddividono e li eseguono, e il volume giusto per ogni compito.

Cosa ha funzionato bene:

- i compiti brevi, su un solo file
- Qwen ha spesso fatto meglio del previsto. Per esempio, ha lanciato più volte due letture di file in parallelo senza problemi. Eppure il mio ambiente prevedeva un solo strumento alla volta.
- la traduzione in inglese, rapida, e poi la manutenzione dei due file di lingua

Cosa si è inceppato:

- **Le chiavi di traduzione.** Sono state create senza essere tradotte man mano. Fino alla fase 3 circa, le pagine andavano in errore in locale per mancanza di traduzioni. Riempire il file francese tutto in una volta ha costretto il modello a rileggere ogni file di codice per ritrovare le chiavi. Ci sono state molte compattazioni.
- **I commit.** Sono stati preparati in un unico blocco alla fine, per essere sicuri che il progetto finisse. Ricostruire l'ordine ha richiesto di rileggere tutti i file e di fare `git diff`, con compattazioni a catena. Claude ha allora fornito la lista dei commit, e Qwen li ha fatti senza problemi.
- **Le immagini WebP.** LM Studio non passava il WebP al modello, nemmeno dopo aver dichiarato la lettura delle immagini in `opencode.json`. Ho dovuto fare una copia PNG del mockup. Una sessione è andata anche persa per un errore 400 aprendo un file `.webp`.
- **I test.** Con 64k, caricare Playwright e i file utili costringeva a compattare quasi a ogni messaggio. Erano previste 5 specifiche di test e2e. La prima ha funzionato, ma ci sono volute circa 5 h 30 per scriverla e farla passare. Le altre 4 avrebbero sicuramente richiesto parecchi giorni in più, quindi mi sono fermato lì. L'ho annotato con Claude.

Con Claude abbiamo anche constatato di aver sopravvalutato Qwen e i 64k in alcune parti, e sottovalutato Qwen in altre.

## Cosa ne ricavo

- Suddividere i compiti in modo atomico quando il contesto è piccolo.
- Gestire le chiavi di lingua man mano, non alla fine.
- Fare i commit e le PR strada facendo, come in un vero progetto.
- Axons è grande per un solo front-end. Un contesto di 128k sarebbe sicuramente più efficace di 64k.

## Il mockup e il sito consegnato

A sinistra, il mockup. A destra, la home page del sito online, in tema chiaro. Il mockup misura 1024 x 1536 pixel. La cattura del sito è stata fatta a 1440 pixel di larghezza il 19 dicembre 2026, poi ridotta alla stessa larghezza. Il sito è più lungo, a causa delle sezioni aggiunte dal capitolato.

![A sinistra, il mockup della home page fatto con ChatGPT Image. A destra, la home page del sito consegnato, catturata in tema chiaro. Stessa atmosfera crema e verde, stessa scala in foto, stessi lavori, con due sezioni in più e un piè di pagina beige.](/articles/qwen-atelier/maquette-et-site.webp)

Cosa è fedele:

- l'atmosfera, con il crema, il verde scuro, la quercia e i titoli con grazie
- la parte alta della pagina con la foto della scala, lo stesso titolo e lo stesso pulsante
- la griglia di 6 lavori in 3 x 2, con gli stessi soggetti e foto ben ritagliate
- il blocco degli appuntamenti, con il pannello verde e la pialla a sinistra

Le differenze:

- il logo e il nome molto più piccoli
- la parte alta della pagina incorniciata e arrotondata invece che a tutta larghezza
- il titolo spezzato in "Le bois, sur / mesure"
- il pulsante in alto in verde pallido, poco contrastato
- una griglia più stretta
- un modulo meno curato (la lista "Sélectionnez un ty..." troncata, il testo di esempio del messaggio tagliato, la casella del consenso spostata)
- un piè di pagina beige invece che verde scuro, senza icone dei social network (questo è voluto dal capitolato)

Le altre pagine non avevano un mockup, da qui il loro aspetto più semplice. Le foto sono state ritagliate evitando il testo incorporato nel mockup. A volte sono piccole e un po' sgranate. Nella pagina dei lavori, "Charger la suite" (carica altri) mostra due lavori in più. La loro copertina è una semplice campitura di colore. Il mockup non li mostrava, e Qwen non ha inventato nessuna foto.

Resta anche un errore tecnico, invisibile per un visitatore. È l'errore React n. 418, nella console del browser. La pagina viene prima costruita in HTML sul server, poi React la riprende nel browser. Quando le due versioni non corrispondono, React mostra questo errore e ricostruisce la parte interessata nel browser. La pagina si visualizza comunque. L'errore non è corretto.

Il post ha suscitato anche domande sul design e sull'accessibilità. Il design non era l'argomento del test. Volevo vedere come un modello locale programma e se la cava di fronte ai problemi. Doveva far evolvere un progetto esistente senza tradirne le scelte tecniche. Qwen 4 in locale non è uno strumento di design, e questo test non dice che un'IA sostituisce un designer.

Per l'accessibilità, PageSpeed Insights dà 100 sulla home page il 19 dicembre 2026, sia da mobile sia da computer. È un controllo automatico, che vede solo una parte dei problemi. La base Axons porta già la navigazione da tastiera, un link per saltare al contenuto, un selettore di lingua accessibile e il tema scuro. Il capitolato chiedeva in più contrasti WCAG AA. Ma il test axe con Playwright faceva parte dei test e2e non lanciati. Questo punto quindi non è stato verificato. È proprio questo test che permette di validare le soglie e di correggerle. Un'istruzione da sola non basta, nemmeno con un grande modello online.

## Le domande che avevo previsto

### Perché in locale e non con un'API?

Per vedere fin dove arriva un modello su hardware di consumo, per il codice stesso. Provo questi modelli da maggio 2026. È la prima volta che si arriva fino a un sito online.

### Gira davvero su una 3080 Ti da 12 GB?

Sì, grazie al MoE. Una parte degli esperti resta in RAM (32 GB). La VRAM e la RAM erano quasi piene, da qui la mia scelta di 64k di contesto.

### Perché 64k e non di più?

Per non sconfinare sull'SSD e mantenere circa 54 token al secondo. Col senno di poi, Axons è grande per un solo front-end. 128k sarebbe sicuramente più efficace.

### Perché 60 ore per un sito vetrina?

La generazione è rapida. Ma il 45 % del tempo va nel ragionamento del modello, e la compattazione da sola pesa 10,4 ore. Con 64k, il modello doveva spesso riassumere la conversazione e rileggere i suoi file.

### Perché un solo test e2e su 5?

Con 64k, caricare Playwright e i file utili costringeva a compattare quasi a ogni messaggio. La prima specifica ha funzionato, ma ci sono volute circa 5 h 30 per scriverla e farla passare. Le altre 4 avrebbero sicuramente richiesto parecchi giorni in più. Ho preferito fermarmi lì e mettere il sito online.

### Sostituisce Claude o un modello nel cloud?

No, non per me. Il cloud resta molto più rapido e più autonomo. Ma vedere un modello locale reggere un vero progetto per 6 giorni sul mio PC da gioco, non lo immaginavo prima di questo test.

### Il codice è pulito?

È pubblico, ognuno può giudicarlo su [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). I limiti noti sono elencati nel README.

### Quanto costa?

Nessun abbonamento per il modello. Ma non ho misurato l'elettricità, quindi non ho una cifra. Il modello ha occupato tutta la scheda grafica per 6 giorni. Il PC da gioco ha fatto da stufetta.

## Link

- Il sito su [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- Il codice su [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- Il mockup in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- Il capitolato in [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- L'account GitHub di Qwen, [github.com/qwen4-local](https://github.com/qwen4-local)
- Le mie impostazioni di LM Studio e le mie demo su [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- Il post LinkedIn originale, del [15 dicembre 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

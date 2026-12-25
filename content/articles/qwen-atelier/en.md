---
title: "Qwen 4 locally: a site derived from Axons, coded on my gaming PC"
slug: qwen-4-locally-a-site-derived-from-axons
date: 2026-12-23
description: "For 6 days, Qwen 4 coded a site derived from Axons on my gaming PC. The setup, the figures and what got stuck."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageCard: /articles/qwen-atelier/vignette.webp
imageFrame: false
---

For 6 days, in December 2026, an AI model wrote the code of a website. It ran on the graphics card of my gaming PC. The model is Qwen 4 35B A3B. It did not start from scratch. It worked inside my [Axons](https://github.com/YoannB/axons) base (Next.js, version 0.21.0) to derive the showcase site of a carpenter. The craftsman is fictional, but the site is online and the code is public:

- the site at [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), with an appointment form in demo mode (nothing is sent)
- the code at [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

This article expands on my [LinkedIn post of 15 December 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). A post forces you to cut. Here, I go over the setup of the test, the figures, what worked and what got stuck. I also add answers to the questions I had anticipated. The images are in French.

## The hardware and the model

The model is Qwen 4 35B A3B, quantized in Q4_K_M. It ran on an RTX 3080 Ti with 12 GB of video memory (VRAM), in a PC with 32 GB of RAM. This works because it is an MoE model (mixture of experts). Only a small part of the model works for each token, and part of the experts can stay in RAM.

The gaming PC served as an AI server with LM Studio. I drove everything from my development PC. My LM Studio settings and a few demos are published at [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Two settings mattered:

- the context, set to 64k tokens. This was my choice, not a limit of the model. VRAM and RAM were almost full, and I wanted to avoid spilling over to the SSD to keep the speed.
- reasoning set to "high", the model's default setting in LM Studio.

In generation, the model produced about 54 tokens per second.

## The mockup and the specification

Qwen 4 is a text model that can read images. It is not an image generator. So the mockup comes from elsewhere. I gave the same simple prompt to ChatGPT Image and to Qwen Image, both online and in their free version. I kept the ChatGPT one, slightly better. The Qwen Image one had typos in its French text (for example "menoisier") and a watermark. Here is the prompt.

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

The mockup only covers the home page. No photo was provided separately. Qwen found the coordinates of the photos in the mockup by itself. It cropped them with the sharp library to turn them into images for the site.

The initial specification was written with Claude, from the mockup. It says the text takes precedence over the mockup. Some differences are intended:

- extra sections
- a more complete form
- no social network icons
- a "demo site" notice

It also asked for accessibility:

- WCAG AA compliant contrast in both themes
- a gallery usable with the keyboard
- a form with real labels
- a date picker usable with the keyboard

The mockup and the specification are in the repository, in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) and [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## The environment, OpenCode and my agents

Qwen worked in OpenCode, with my own agents. There is a lead, an architect, a developer, a tester, etc. They pass tasks to each other based on specs and a status file. Sub-agents are launched one at a time.

I had designed this environment from May to September 2026 for small local models, without real success. For example, it enforces a single tool at a time, because no small model managed it before. Claude took it over and fixed it for this test.

## What Qwen did

- 4 specs and 62 planned tasks
- the pages and the appointment form
- the logo and the favicon, in SVG
- 13 images of the site, cropped from the mockup (the staircase at the top of the page, the workshop, the projects on the home page, the floating staircase and its gallery)
- the texts in French and in English
- 9 commits, co-signed with me by the GitHub account I created for it, [qwen4-local](https://github.com/qwen4-local)

The other 34 images of the site are not photos. They are plain solid colour fills, made by a sharp script, that stand in for the missing images.

Compared with Axons v0.21.0, 195 files were changed, with 8,401 lines added and 2,599 removed. The 68 binary files (images and fonts) do not count in the lines. That was the state at the time of the post. A last small CI fix has added 33 lines since, for 8,434 in total.

## What does not come from it

This test is not "100% local". Three things come from online AI:

- the mockup, made with ChatGPT Image
- the initial specification, written with Claude
- the follow-up, with a Claude session. It read Qwen's exchanges and helped me write my instructions. It sometimes provided the solution, which Qwen then applied (the list of commits to make, a few end-of-project fixes).

The detailed specs and the code were written locally, by the agents running on Qwen.

## The setup and the figures

The setup of the test:

- a context of 64k tokens (65,536)
- compaction, that is, summarizing the conversation when the context is full. OpenCode triggered it by itself at 49,152 tokens (65,536 minus 16,384 reserved), 336 times in total.
- a single spec revised along the way, to make the menu consistent
- tasks split more finely from day 3 of 6, to fit in the context

The figures, taken from the OpenCode database and from Git:

- 18 main sessions, which launched 170 sub-agents
- 6,362 calls to the model and 151 messages from me
- 7.9 million tokens generated by the model (5.67 million of reasoning and 2.18 million of output)
- 54 tokens per second in generation
- 60.8 hours of active work

The time breaks down as follows.

| Item                          | Duration  | Share |
| ----------------------------- | --------- | ----- |
| Model reasoning (thinking)    | 27.5 h    | 45%   |
| Compaction                    | 10.4 h    | 17%   |
| Prompt reading (prefill)      | 10.3 h    | 17%   |
| Writing (text and tool calls) | about 6 h | 9%    |
| Commands                      | 4.5 h     | 7.5%  |

The measurement excludes the time of delegations, so as not to count sub-agents twice. The writing itself only takes about 6 hours (5.8 h on the infographic). Depending on how you measure, you get between 5.6 h and 7.7 h. Most of the time goes into reasoning. The rest goes mostly into rereading and summarizing what does not fit in 64k.

## What worked, what got stuck

It was the first time I went this far in a local coding test with an AI. It was also the first time on an existing base. My environment was not yet worked out enough for tests. What was missing above all was how the agents split them up and carry them out, and the right size for each task.

What worked well:

- short tasks, on a single file
- Qwen often did better than expected. For example, it launched two file reads in parallel several times without any problem. Yet my environment only allowed one tool at a time.
- the English translation, fast, then the upkeep of both language files

What got stuck:

- **Translation keys.** They were created without being translated along the way. Until about phase 3, the pages failed locally for lack of translations. Filling the French file in one go forced the model to reread each code file to find the keys. There were many compactions.
- **Commits.** They were prepared in a single block at the end, to make sure the project would finish. Rebuilding the order meant rereading all the files and running `git diff`, with compactions one after another. Claude then provided the list of commits, and Qwen made them without any problem.
- **WebP images.** LM Studio did not pass WebP on to the model, even after declaring image reading in `opencode.json`. I had to make a PNG copy of the mockup. A session was also lost on a 400 error when opening a `.webp` file.
- **Tests.** With 64k, loading Playwright and the useful files forced a compaction almost at every message. 5 e2e test specs were planned. The first one worked, but it took about 5 h 30 min to write it and get it to pass. The other 4 would surely have taken several more days, so I stopped there. I noted it with Claude.

With Claude, we also found that we had overestimated Qwen and the 64k on some parts, and underestimated Qwen on others.

## What I take away

- Split tasks atomically when the context is small.
- Handle language keys along the way, not at the end.
- Make commits and PRs as you go, as in a real project.
- Axons is big for a front end alone. A 128k context would surely be more efficient than 64k.

## The mockup and the delivered site

On the left, the mockup. On the right, the home page of the live site, in light theme. The mockup is 1024 x 1536 pixels. The screenshot of the site was taken at 1440 pixels wide on 19 December 2026, then scaled down to the same width. The site is longer, because of the sections added by the specification.

![On the left, the home page mockup made with ChatGPT Image. On the right, the home page of the delivered site, captured in light theme. Same cream and green mood, same staircase photo, same projects, with two extra sections and a beige footer.](/articles/qwen-atelier/maquette-et-site.webp)

What is faithful:

- the mood, with the cream, the dark green, the oak and the serif headings
- the top of the page with the staircase photo, the same headline and the same button
- the grid of 6 projects in 3 x 2, with the same subjects and well-cropped photos
- the appointment block, with the green panel and the plane on the left

The differences:

- the logo and the name much smaller
- the top of the page framed and rounded instead of full width
- the headline broken as "Le bois, sur / mesure"
- the button at the top of the page in pale green, with little contrast
- a narrower grid
- a less polished form (the "Sélectionnez un ty..." list cut off, the example text of the message cut, the consent box out of line)
- a beige footer instead of dark green, without social network icons (that part is intended by the specification)

The other pages had no mockup, hence their more basic look. The photos were cropped while avoiding the text embedded in the mockup. They are sometimes small and a bit pixelated. On the projects page, "Charger la suite" (load more) shows two more projects. Their cover is a plain colour fill. The mockup did not show them, and Qwen did not make up a photo.

There is also a technical error left, invisible to a visitor. It is React error #418, in the browser console. The page is first built as HTML on the server, then React takes it over in the browser. When the two versions do not match, React shows this error and rebuilds the affected part in the browser. The page still displays. The error is not fixed.

The post also raised questions about design and accessibility. Design was not the subject of the test. I wanted to see how a local model codes and copes with problems. It had to evolve an existing project without betraying its technical choices. Qwen 4 running locally is not a design tool, and this test does not say that an AI replaces a designer.

For accessibility, PageSpeed Insights gives 100 on the home page on 19 December 2026, on mobile as on desktop. It is an automatic check, which only sees part of the problems. The Axons base already brings keyboard navigation, a skip link, an accessible language switcher and the dark theme. The specification also asked for WCAG AA contrast. But the axe test with Playwright was part of the e2e tests that were not run. So this point was not checked. It is precisely this test that makes it possible to validate the thresholds and fix them. An instruction alone is not enough, even with a large online model.

## The questions I had anticipated

### Why locally and not with an API?

To see how far a model goes on consumer hardware, for the code itself. I have been testing these models since May 2026. It is the first time it goes all the way to a site online.

### Does it really run on a 12 GB 3080 Ti?

Yes, thanks to MoE. Part of the experts stays in RAM (32 GB). VRAM and RAM were almost full, hence my choice of a 64k context.

### Why 64k and not more?

To avoid spilling over to the SSD and keep about 54 tokens per second. Looking back, Axons is big for a front end alone. 128k would surely be more efficient.

### Why 60 hours for a showcase site?

Generation is fast. But 45% of the time goes into the model's reasoning, and compaction alone takes 10.4 hours. With 64k, the model often had to summarize the conversation and reread its files.

### Why only one e2e test out of 5?

With 64k, loading Playwright and the useful files forced a compaction almost at every message. The first spec worked, but it took about 5 h 30 min to write it and get it to pass. The other 4 would surely have taken several more days. I preferred to stop there and put the site online.

### Does it replace Claude or a cloud model?

No, not for me. The cloud remains much faster and more autonomous. But seeing a local model hold a real project for 6 days on my gaming PC is something I did not imagine before this test.

### Is the code clean?

It is public, everyone can judge at [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). The known limits are listed in the README.

### How much does it cost?

No subscription for the model. But I did not measure the electricity, so I have no figure. The model took up the whole graphics card for 6 days. The gaming PC served as an extra heater.

## Links

- The site at [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- The code at [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- The mockup in [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- The specification in [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- Qwen's GitHub account, [github.com/qwen4-local](https://github.com/qwen4-local)
- My LM Studio settings and my demos at [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- The original LinkedIn post, from [15 December 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

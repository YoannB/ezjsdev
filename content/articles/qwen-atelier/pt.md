---
title: "Qwen 4 em local: um site derivado do Axons, programado no meu PC de jogos"
slug: qwen-4-em-local-um-site-derivado-do-axons
date: 2026-12-23
description: "Durante 6 dias, o Qwen 4 programou um site derivado do Axons no meu PC de jogos. O enquadramento, os números e o que encravou."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageFrame: false
---

Durante 6 dias, em dezembro de 2026, um modelo de IA escreveu o código de um site. Corria na placa gráfica do meu PC de jogos. O modelo é o Qwen 4 35B A3B. Não partiu do zero. Trabalhou dentro da minha base [Axons](https://github.com/YoannB/axons) (Next.js, versão 0.21.0) para dela derivar o site de apresentação de um carpinteiro. O artesão é fictício, mas o site está online e o código é público:

- o site em [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), com um formulário de marcação em modo demo (nada é enviado)
- o código em [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

Este artigo desenvolve a minha [publicação no LinkedIn de 15 de dezembro de 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Uma publicação obriga a cortar. Aqui retomo o enquadramento do teste, os números, o que funcionou e o que encravou. Acrescento respostas às perguntas que tinha previsto. As imagens estão em francês.

## O hardware e o modelo

O modelo é o Qwen 4 35B A3B, quantizado em Q4_K_M. Corria numa RTX 3080 Ti com 12 GB de memória de vídeo (VRAM), num PC com 32 GB de RAM. É possível porque é um modelo MoE (mistura de especialistas). Só uma pequena parte do modelo trabalha em cada token, e uma parte dos especialistas pode ficar na RAM.

O PC de jogos servia de servidor de IA com o LM Studio. Eu controlava tudo a partir do meu PC de desenvolvimento. As minhas definições do LM Studio e algumas demos estão publicadas em [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Duas definições contaram:

- o contexto, definido em 64k tokens. Foi escolha minha, não um limite do modelo. A VRAM e a RAM estavam quase cheias, e eu queria evitar transbordar para o SSD para manter a velocidade.
- o raciocínio em "high", a definição por omissão do modelo no LM Studio.

Em geração, o modelo produzia cerca de 54 tokens por segundo.

## A maqueta e o caderno de encargos

O Qwen 4 é um modelo de texto que sabe ler imagens. Não é um gerador de imagens. A maqueta vem, portanto, de outro lado. Dei o mesmo prompt simples ao ChatGPT Image e ao Qwen Image, ambos online e na versão gratuita. Fiquei com a do ChatGPT, um pouco melhor. A do Qwen Image tinha erros nos textos em francês (por exemplo "menoisier") e uma marca de água. Eis o prompt.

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

A maqueta só cobre a página inicial. Não foi fornecida nenhuma fotografia à parte. O Qwen encontrou sozinho as coordenadas das fotografias na maqueta. Recortou-as com a biblioteca sharp para fazer delas imagens do site.

O caderno de encargos inicial foi escrito com o Claude, a partir da maqueta. Diz que o texto prevalece sobre a maqueta. Algumas diferenças são intencionais:

- secções a mais
- um formulário mais completo
- sem ícones de redes sociais
- uma menção "site de demonstração"

Pedia também acessibilidade:

- contrastes conformes à WCAG AA nos dois temas
- uma galeria utilizável com o teclado
- um formulário com verdadeiras etiquetas
- um seletor de data utilizável com o teclado

A maqueta e o caderno de encargos estão no repositório, em [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) e [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## O ambiente, o OpenCode e os meus agentes

O Qwen trabalhava no OpenCode, com os meus próprios agentes. Há um chefe, um arquiteto, um programador, um testador, etc. Passam as tarefas uns aos outros a partir de specs e de um ficheiro de estado. Os subagentes são lançados um de cada vez.

Tinha pensado este ambiente de maio a setembro de 2026 para pequenos modelos locais, sem verdadeiro sucesso. Por exemplo, impõe uma só ferramenta de cada vez, porque nenhum modelo pequeno o conseguia antes. O Claude retomou-o e corrigiu-o para este teste.

## O que o Qwen fez

- 4 specs e 62 tarefas planeadas
- as páginas e o formulário de marcação
- o logótipo e o favicon, em SVG
- 13 imagens do site, recortadas da maqueta (a escada do topo da página, a oficina, os trabalhos da página inicial, a escada suspensa e a sua galeria)
- os textos em francês e em inglês
- 9 commits, coassinados comigo pela conta GitHub que lhe criei, [qwen4-local](https://github.com/qwen4-local)

As outras 34 imagens do site não são fotografias. São blocos de cor lisa, feitos por um script sharp, que ocupam o lugar das imagens em falta.

Em relação ao Axons v0.21.0, foram modificados 195 ficheiros, com 8401 linhas acrescentadas e 2599 removidas. Os 68 ficheiros binários (imagens e tipos de letra) não contam nas linhas. Era o estado no momento da publicação. Uma última pequena correção da CI acrescentou 33 linhas desde então, 8434 no total.

## O que não vem dele

Este teste não é "100 % local". Três coisas vêm de IA online:

- a maqueta, feita com o ChatGPT Image
- o caderno de encargos inicial, escrito com o Claude
- o acompanhamento, com uma sessão do Claude. Lia as trocas do Qwen e ajudava-me a redigir as minhas instruções. Por vezes forneceu a solução, que o Qwen depois aplicou (a lista dos commits a fazer, algumas correções de fim de projeto).

As specs detalhadas e o código foram escritos em local, pelos agentes que corriam no Qwen.

## O enquadramento e os números

O enquadramento do teste:

- um contexto de 64k tokens (65 536)
- a compactação, ou seja, o resumo da conversa quando o contexto está cheio. O OpenCode lançava-a sozinho aos 49 152 tokens (65 536 menos 16 384 reservados), 336 vezes no total.
- uma só spec retocada pelo caminho, para uniformizar o menu
- tarefas divididas mais finamente a partir do terceiro dia de 6, para caberem no contexto

Os números, tirados da base de dados do OpenCode e do Git:

- 18 sessões principais, que lançaram 170 subagentes
- 6362 chamadas ao modelo e 151 mensagens minhas
- 7,9 milhões de tokens gerados pelo modelo (5,67 milhões de raciocínio e 2,18 milhões de saída)
- 54 tokens por segundo em geração
- 60,8 horas de trabalho ativo

O tempo reparte-se assim.

| Rubrica                                  | Duração      | Parte |
| ---------------------------------------- | ------------ | ----- |
| Raciocínio do modelo (thinking)          | 27,5 h       | 45 %  |
| Compactação                              | 10,4 h       | 17 %  |
| Leitura do prompt (prefill)              | 10,3 h       | 17 %  |
| Escrita (texto e chamadas a ferramentas) | cerca de 6 h | 9 %   |
| Comandos                                 | 4,5 h        | 7,5 % |

A medição exclui o tempo das delegações, para não contar duas vezes os subagentes. A escrita propriamente dita só pesa cerca de 6 horas (5,8 h na infografia). Consoante a forma de medir, obtém-se entre 5,6 h e 7,7 h. A maior parte do tempo vai para o raciocínio. O resto vai sobretudo para reler e resumir o que não cabe em 64k.

## O que funcionou, o que encravou

Foi a primeira vez que fui tão longe num teste de código em local com uma IA. Foi também a primeira vez sobre uma base existente. O meu ambiente ainda não estava suficientemente trabalhado para os testes. Faltava sobretudo a forma como os agentes os dividem e os praticam, e o volume certo para cada tarefa.

O que funcionou bem:

- as tarefas curtas, num só ficheiro
- o Qwen fez muitas vezes melhor do que o previsto. Por exemplo, lançou várias vezes duas leituras de ficheiros em paralelo sem problema. No entanto, o meu ambiente só previa uma ferramenta de cada vez.
- a tradução para inglês, rápida, e depois a manutenção dos dois ficheiros de língua

O que encravou:

- **As chaves de tradução.** Foram criadas sem serem traduzidas à medida. Até à fase 3, mais ou menos, as páginas davam erro em local por falta de traduções. Preencher o ficheiro francês de uma vez obrigou o modelo a reler cada ficheiro de código para encontrar as chaves. Houve muitas compactações.
- **Os commits.** Foram preparados num único bloco no fim, para ter a certeza de que o projeto terminava. Reconstituir a ordem obrigou a reler todos os ficheiros e a fazer `git diff`, com compactações em cadeia. O Claude forneceu então a lista dos commits, e o Qwen fê-los sem problema.
- **As imagens WebP.** O LM Studio não passava o WebP ao modelo, mesmo depois de declarar a leitura de imagens em `opencode.json`. Tive de fazer uma cópia PNG da maqueta. Uma sessão perdeu-se também num erro 400 ao abrir um ficheiro `.webp`.
- **Os testes.** Com 64k, carregar o Playwright e os ficheiros úteis obrigava a compactar quase a cada mensagem. Estavam previstas 5 specs de testes e2e. A primeira funcionou, mas foram precisas cerca de 5 h 30 para a escrever e a fazer passar. As outras 4 teriam certamente levado vários dias a mais, por isso parei aí. Anotei-o com o Claude.

Com o Claude, constatámos também que tínhamos sobrestimado o Qwen e os 64k em certas partes, e subestimado o Qwen noutras.

## O que retiro daqui

- Dividir as tarefas de forma atómica quando o contexto é pequeno.
- Tratar as chaves de língua à medida, não no fim.
- Fazer os commits e os PR ao longo do caminho, como num projeto real.
- O Axons é grande para um front-end sozinho. Um contexto de 128k seria certamente mais eficaz do que 64k.

## A maqueta e o site entregue

À esquerda, a maqueta. À direita, a página inicial do site online, em tema claro. A maqueta tem 1024 x 1536 píxeis. A captura do site foi feita com 1440 píxeis de largura a 19 de dezembro de 2026, e depois reduzida à mesma largura. O site é mais comprido, por causa das secções acrescentadas pelo caderno de encargos.

[![À esquerda, a maqueta da página inicial feita com o ChatGPT Image. À direita, a página inicial do site entregue, capturada em tema claro. O mesmo ambiente creme e verde, a mesma escada em fotografia, os mesmos trabalhos, com duas secções a mais e um rodapé bege.](/articles/qwen-atelier/maquette-et-site.webp)](/articles/qwen-atelier/maquette-et-site.webp)

O que é fiel:

- o ambiente, com o creme, o verde-escuro, o carvalho e os títulos com serifa
- o topo da página com a fotografia da escada, o mesmo título e o mesmo botão
- a grelha de 6 trabalhos em 3 x 2, com os mesmos temas e fotografias bem recortadas
- o bloco de marcação, com o painel verde e a plaina à esquerda

As diferenças:

- o logótipo e o nome muito mais pequenos
- o topo da página emoldurado e arredondado em vez de ocupar toda a largura
- o título partido em "Le bois, sur / mesure"
- o botão do topo da página em verde pálido, pouco contrastado
- uma grelha mais estreita
- um formulário menos cuidado (a lista "Sélectionnez un ty..." truncada, o texto de exemplo da mensagem cortado, a caixa de consentimento desalinhada)
- um rodapé bege em vez de verde-escuro, sem ícones de redes sociais (isso é intencional no caderno de encargos)

As outras páginas não tinham maqueta, daí o seu aspeto mais básico. As fotografias foram recortadas evitando o texto incrustado na maqueta. Por vezes são pequenas e um pouco pixelizadas. Na página dos trabalhos, "Charger la suite" (carregar mais) mostra mais dois trabalhos. A sua capa é um simples bloco de cor. A maqueta não os mostrava, e o Qwen não inventou nenhuma fotografia.

Resta também um erro técnico, invisível para um visitante. É o erro React número 418, na consola do navegador. A página é primeiro construída em HTML no servidor, e depois o React retoma-a no navegador. Quando as duas versões não correspondem, o React mostra este erro e reconstrói a parte em causa no navegador. A página aparece na mesma. O erro não está corrigido.

A publicação também suscitou perguntas sobre o design e a acessibilidade. O design não era o tema do teste. Eu queria ver como um modelo local programa e se desenrasca perante os problemas. Tinha de fazer evoluir um projeto existente sem trair as suas escolhas técnicas. O Qwen 4 em local não é uma ferramenta de design, e este teste não diz que uma IA substitui um designer.

Quanto à acessibilidade, o PageSpeed Insights dá 100 na página inicial a 19 de dezembro de 2026, tanto em telemóvel como em computador. É um controlo automático, que só vê uma parte dos problemas. A base Axons já traz a navegação com o teclado, uma ligação para saltar para o conteúdo, um seletor de língua acessível e o tema escuro. O caderno de encargos pedia além disso contrastes WCAG AA. Mas o teste axe com o Playwright fazia parte dos testes e2e não lançados. Este ponto não foi, portanto, verificado. É precisamente este teste que permite validar os limiares e corrigi-los. Uma instrução sozinha não chega, nem mesmo com um grande modelo online.

## As perguntas que eu tinha previsto

### Porquê em local e não com uma API?

Para ver até onde vai um modelo em hardware de consumo, para o próprio código. Testo estes modelos desde maio de 2026. É a primeira vez que se chega até um site online.

### Corre mesmo numa 3080 Ti de 12 GB?

Sim, graças ao MoE. Uma parte dos especialistas fica na RAM (32 GB). A VRAM e a RAM estavam quase cheias, daí a minha escolha de 64k de contexto.

### Porquê 64k e não mais?

Para não transbordar para o SSD e manter cerca de 54 tokens por segundo. Em retrospetiva, o Axons é grande para um front-end sozinho. 128k seria certamente mais eficaz.

### Porquê 60 horas para um site de apresentação?

A geração é rápida. Mas 45 % do tempo vai para o raciocínio do modelo, e a compactação pesa sozinha 10,4 horas. Com 64k, o modelo tinha muitas vezes de resumir a conversa e reler os seus ficheiros.

### Porquê um só teste e2e em 5?

Com 64k, carregar o Playwright e os ficheiros úteis obrigava a compactar quase a cada mensagem. A primeira spec funcionou, mas foram precisas cerca de 5 h 30 para a escrever e a fazer passar. As outras 4 teriam certamente levado vários dias a mais. Preferi parar aí e pôr o site online.

### Substitui o Claude ou um modelo na nuvem?

Não, não para mim. A nuvem continua a ser muito mais rápida e mais autónoma. Mas ver um modelo local aguentar um projeto real durante 6 dias no meu PC de jogos é algo que eu não imaginava antes deste teste.

### O código é limpo?

É público, cada um pode julgar em [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). Os limites conhecidos estão listados no README.

### Quanto custa?

Nenhuma assinatura para o modelo. Mas não medi a eletricidade, por isso não tenho número. O modelo ocupou a placa gráfica inteira durante 6 dias. O PC de jogos serviu de aquecedor de apoio.

## Ligações

- O site em [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- O código em [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- A maqueta em [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- O caderno de encargos em [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- A conta GitHub do Qwen, [github.com/qwen4-local](https://github.com/qwen4-local)
- As minhas definições do LM Studio e as minhas demos em [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- A publicação original no LinkedIn, de [15 de dezembro de 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

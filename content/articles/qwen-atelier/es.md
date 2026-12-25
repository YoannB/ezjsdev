---
title: "Qwen 4 en local: un sitio derivado de Axons, programado en mi PC de juegos"
slug: qwen-4-en-local-un-sitio-derivado-de-axons
date: 2026-12-23
description: "Durante 6 días, Qwen 4 programó un sitio derivado de Axons en mi PC de juegos. El marco, las cifras y lo que se atascó."
image: /articles/qwen-atelier/couverture.png
imageFull: /articles/qwen-atelier/infographie.png
imageFrame: false
---

Durante 6 días, en diciembre de 2026, un modelo de IA escribió el código de un sitio web. Funcionaba en la tarjeta gráfica de mi PC de juegos. El modelo es Qwen 4 35B A3B. No partía de cero. Trabajó dentro de mi base [Axons](https://github.com/YoannB/axons) (Next.js, versión 0.21.0) para derivar de ella el sitio de presentación de un carpintero. El artesano es ficticio, pero el sitio está en línea y el código es público:

- el sitio en [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/), con un formulario de cita en modo demo (no se envía nada)
- el código en [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)

Este artículo amplía mi [publicación de LinkedIn del 15 de diciembre de 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/). Una publicación obliga a recortar. Aquí retomo el marco de la prueba, las cifras, lo que funcionó y lo que se atascó. Añado respuestas a las preguntas que había previsto. Las imágenes están en francés.

## El hardware y el modelo

El modelo es Qwen 4 35B A3B, cuantizado en Q4_K_M. Funcionaba en una RTX 3080 Ti con 12 GB de memoria de vídeo (VRAM), en un PC con 32 GB de RAM. Es posible porque es un modelo MoE (mezcla de expertos). Solo una pequeña parte del modelo trabaja para cada token, y una parte de los expertos puede quedarse en la RAM.

El PC de juegos hacía de servidor de IA con LM Studio. Yo lo controlaba todo desde mi PC de desarrollo. Mis ajustes de LM Studio y algunas demos están publicados en [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/).

Dos ajustes contaron:

- el contexto, fijado en 64k tokens. Fue mi elección, no un límite del modelo. La VRAM y la RAM estaban casi llenas, y quería evitar desbordar al SSD para mantener la velocidad.
- el razonamiento en "high", el ajuste por defecto del modelo en LM Studio.

En generación, el modelo producía unos 54 tokens por segundo.

## La maqueta y el pliego de condiciones

Qwen 4 es un modelo de texto que sabe leer imágenes. No es un generador de imágenes. Por eso la maqueta viene de otro sitio. Di el mismo prompt sencillo a ChatGPT Image y a Qwen Image, ambos en línea y en versión gratuita. Me quedé con la de ChatGPT, un poco mejor. La de Qwen Image tenía faltas en los textos en francés (por ejemplo "menoisier") y una marca de agua. Este es el prompt.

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

La maqueta solo cubre la página de inicio. No se entregó ninguna foto aparte. Qwen encontró solo las coordenadas de las fotos en la maqueta. Las recortó con la biblioteca sharp para convertirlas en imágenes del sitio.

El pliego de condiciones inicial se escribió con Claude, a partir de la maqueta. Dice que el texto prevalece sobre la maqueta. Algunas diferencias son intencionadas:

- secciones de más
- un formulario más completo
- sin iconos de redes sociales
- una mención "sitio de demostración"

También pedía accesibilidad:

- contrastes conformes a WCAG AA en los dos temas
- una galería utilizable con el teclado
- un formulario con etiquetas reales
- un selector de fecha utilizable con el teclado

La maqueta y el pliego de condiciones están en el repositorio, en [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png) y [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md).

## El entorno, OpenCode y mis agentes

Qwen trabajaba en OpenCode, con mis propios agentes. Hay un jefe, un arquitecto, un desarrollador, un tester, etc. Se pasan las tareas a partir de specs y de un archivo de estado. Los subagentes se lanzan uno a uno.

Había diseñado este entorno de mayo a septiembre de 2026 para modelos locales pequeños, sin verdadero éxito. Por ejemplo, impone una sola herramienta a la vez, porque ningún modelo pequeño lo conseguía antes. Claude lo retomó y lo corrigió para esta prueba.

## Lo que hizo Qwen

- 4 specs y 62 tareas planificadas
- las páginas y el formulario de cita
- el logo y el favicon, en SVG
- 13 imágenes del sitio, recortadas de la maqueta (la escalera de la cabecera, el taller, los trabajos de la página de inicio, la escalera suspendida y su galería)
- los textos en francés y en inglés
- 9 commits, firmados conmigo por la cuenta de GitHub que le creé, [qwen4-local](https://github.com/qwen4-local)

Las otras 34 imágenes del sitio no son fotos. Son bloques de color liso, hechos con un script de sharp, que ocupan el lugar de las imágenes que faltan.

Respecto a Axons v0.21.0, se modificaron 195 archivos, con 8401 líneas añadidas y 2599 eliminadas. Los 68 archivos binarios (imágenes y fuentes) no cuentan en las líneas. Era el estado en el momento de la publicación. Una última pequeña corrección de la CI ha añadido 33 líneas desde entonces, 8434 en total.

## Lo que no viene de él

Esta prueba no es "100 % local". Tres cosas vienen de IA en línea:

- la maqueta, hecha con ChatGPT Image
- el pliego de condiciones inicial, escrito con Claude
- el seguimiento, con una sesión de Claude. Leía los intercambios de Qwen y me ayudaba a redactar mis instrucciones. A veces dio la solución, que Qwen aplicó después (la lista de commits que hacer, algunas correcciones de final de proyecto).

Las specs detalladas y el código se escribieron en local, por los agentes que funcionaban con Qwen.

## El marco y las cifras

El marco de la prueba:

- un contexto de 64k tokens (65 536)
- la compactación, es decir, el resumen de la conversación cuando el contexto está lleno. OpenCode la lanzaba solo a los 49 152 tokens (65 536 menos 16 384 reservados), 336 veces en total.
- una sola spec retocada por el camino, para unificar el menú
- tareas divididas más finamente a partir del tercer día de 6, para caber en el contexto

Las cifras, sacadas de la base de datos de OpenCode y de Git:

- 18 sesiones principales, que lanzaron 170 subagentes
- 6362 llamadas al modelo y 151 mensajes míos
- 7,9 millones de tokens generados por el modelo (5,67 millones de razonamiento y 2,18 millones de salida)
- 54 tokens por segundo en generación
- 60,8 horas de trabajo activo

El tiempo se reparte así.

| Concepto                                    | Duración | Parte |
| ------------------------------------------- | -------- | ----- |
| Razonamiento del modelo (thinking)          | 27,5 h   | 45 %  |
| Compactación                                | 10,4 h   | 17 %  |
| Lectura del prompt (prefill)                | 10,3 h   | 17 %  |
| Escritura (texto y llamadas a herramientas) | unas 6 h | 9 %   |
| Comandos                                    | 4,5 h    | 7,5 % |

La medida excluye el tiempo de las delegaciones, para no contar dos veces los subagentes. La escritura en sí solo pesa unas 6 horas (5,8 h en la infografía). Según la forma de medir, se obtiene entre 5,6 h y 7,7 h. La mayor parte del tiempo se va en el razonamiento. El resto se va sobre todo en releer y resumir lo que no cabe en 64k.

## Lo que funcionó, lo que se atascó

Era la primera vez que llegaba tan lejos en una prueba de código en local con una IA. También era la primera vez sobre una base existente. Mi entorno aún no estaba lo bastante trabajado para las pruebas. Faltaba sobre todo la forma en que los agentes las dividen y las practican, y el volumen adecuado para cada tarea.

Lo que funcionó bien:

- las tareas cortas, sobre un solo archivo
- Qwen a menudo lo hizo mejor de lo previsto. Por ejemplo, lanzó varias veces dos lecturas de archivos en paralelo sin problema. Sin embargo, mi entorno solo preveía una herramienta a la vez.
- la traducción al inglés, rápida, y luego el mantenimiento de los dos archivos de idioma

Lo que se atascó:

- **Las claves de traducción.** Se crearon sin traducirlas sobre la marcha. Hasta la fase 3 más o menos, las páginas daban error en local por falta de traducciones. Rellenar el archivo francés de golpe obligó al modelo a releer cada archivo de código para encontrar las claves. Hubo muchas compactaciones.
- **Los commits.** Se prepararon en un solo bloque al final, para asegurarse de que el proyecto terminara. Reconstruir el orden exigió releer todos los archivos y hacer `git diff`, con compactaciones en cadena. Claude dio entonces la lista de commits, y Qwen los hizo sin problema.
- **Las imágenes WebP.** LM Studio no pasaba el WebP al modelo, ni siquiera después de declarar la lectura de imágenes en `opencode.json`. Tuve que hacer una copia PNG de la maqueta. También se perdió una sesión por un error 400 al abrir un archivo `.webp`.
- **Las pruebas.** Con 64k, cargar Playwright y los archivos útiles obligaba a compactar casi en cada mensaje. Había 5 specs de pruebas e2e previstas. La primera funcionó, pero hicieron falta unas 5 h 30 para escribirla y hacerla pasar. Las otras 4 seguramente habrían llevado varios días más, así que paré ahí. Lo anoté con Claude.

Con Claude, también vimos que habíamos sobrestimado a Qwen y los 64k en algunas partes, y subestimado a Qwen en otras.

## Lo que me llevo

- Dividir las tareas de forma atómica cuando el contexto es pequeño.
- Tratar las claves de idioma sobre la marcha, no al final.
- Hacer los commits y las PR sobre la marcha, como en un proyecto real.
- Axons es grande para solo un front. Un contexto de 128k sería seguramente más eficaz que 64k.

## La maqueta y el sitio entregado

A la izquierda, la maqueta. A la derecha, la página de inicio del sitio en línea, en tema claro. La maqueta mide 1024 x 1536 píxeles. La captura del sitio se hizo a 1440 píxeles de ancho el 19 de diciembre de 2026, y luego se redujo al mismo ancho. El sitio es más largo, por las secciones añadidas por el pliego de condiciones.

[![A la izquierda, la maqueta de la página de inicio hecha con ChatGPT Image. A la derecha, la página de inicio del sitio entregado, capturada en tema claro. El mismo ambiente crema y verde, la misma escalera en foto, los mismos trabajos, con dos secciones de más y un pie de página beis.](/articles/qwen-atelier/maquette-et-site.webp)](/articles/qwen-atelier/maquette-et-site.webp)

Lo que es fiel:

- el ambiente, con el crema, el verde oscuro, el roble y los títulos con serifa
- la cabecera con la foto de la escalera, el mismo título y el mismo botón
- la cuadrícula de 6 trabajos en 3 x 2, con los mismos temas y fotos bien recortadas
- el bloque de cita, con el panel verde y el cepillo de carpintero a la izquierda

Las diferencias:

- el logo y el nombre mucho más pequeños
- la cabecera enmarcada y redondeada en lugar de ocupar todo el ancho
- el título cortado en "Le bois, sur / mesure"
- el botón de la cabecera en verde pálido, con poco contraste
- una cuadrícula más estrecha
- un formulario menos cuidado (la lista "Sélectionnez un ty..." truncada, el texto de ejemplo del mensaje cortado, la casilla de consentimiento descolocada)
- un pie de página beis en lugar de verde oscuro, sin iconos de redes sociales (eso sí es intencionado según el pliego de condiciones)

Las otras páginas no tenían maqueta, de ahí su aspecto más básico. Las fotos se recortaron evitando el texto incrustado en la maqueta. A veces son pequeñas y algo pixeladas. En la página de trabajos, "Charger la suite" (cargar más) muestra dos trabajos más. Su portada es un simple bloque de color. La maqueta no los mostraba, y Qwen no se inventó ninguna foto.

Queda también un error técnico, invisible para un visitante. Es el error de React número 418, en la consola del navegador. La página se construye primero en HTML en el servidor, y luego React la retoma en el navegador. Cuando las dos versiones no coinciden, React muestra este error y reconstruye la parte afectada en el navegador. La página se muestra igualmente. El error no está corregido.

La publicación también suscitó preguntas sobre el diseño y la accesibilidad. El diseño no era el tema de la prueba. Quería ver cómo un modelo local programa y se las arregla ante los problemas. Tenía que hacer evolucionar un proyecto existente sin traicionar sus decisiones técnicas. Qwen 4 en local no es una herramienta de diseño, y esta prueba no dice que una IA sustituya a un diseñador.

En cuanto a la accesibilidad, PageSpeed Insights da 100 en la página de inicio el 19 de diciembre de 2026, tanto en móvil como en ordenador. Es un control automático, que solo ve una parte de los problemas. La base Axons ya aporta la navegación con el teclado, un enlace para saltar al contenido, un selector de idioma accesible y el tema oscuro. El pliego de condiciones pedía además contrastes WCAG AA. Pero la prueba axe con Playwright formaba parte de las pruebas e2e no lanzadas. Por tanto, este punto no se verificó. Es justamente esta prueba la que permite validar los umbrales y corregirlos. Una instrucción sola no basta, ni siquiera con un gran modelo en línea.

## Las preguntas que había previsto

### Por qué en local y no con una API?

Para ver hasta dónde llega un modelo en hardware de consumo, para el propio código. Pruebo estos modelos desde mayo de 2026. Es la primera vez que se llega hasta un sitio en línea.

### Funciona de verdad en una 3080 Ti de 12 GB?

Sí, gracias al MoE. Una parte de los expertos se queda en la RAM (32 GB). La VRAM y la RAM estaban casi llenas, de ahí mi elección de un contexto de 64k.

### Por qué 64k y no más?

Para no desbordar al SSD y mantener unos 54 tokens por segundo. Visto con perspectiva, Axons es grande para solo un front. 128k sería seguramente más eficaz.

### Por qué 60 horas para un sitio de presentación?

La generación es rápida. Pero el 45 % del tiempo se va en el razonamiento del modelo, y la compactación pesa ella sola 10,4 horas. Con 64k, el modelo tenía que resumir a menudo la conversación y releer sus archivos.

### Por qué una sola prueba e2e de 5?

Con 64k, cargar Playwright y los archivos útiles obligaba a compactar casi en cada mensaje. La primera spec funcionó, pero hicieron falta unas 5 h 30 para escribirla y hacerla pasar. Las otras 4 seguramente habrían llevado varios días más. Preferí parar ahí y poner el sitio en línea.

### Sustituye a Claude o a un modelo en la nube?

No, no para mí. La nube sigue siendo mucho más rápida y más autónoma. Pero ver un modelo local sostener un proyecto real durante 6 días en mi PC de juegos es algo que no imaginaba antes de esta prueba.

### Es limpio el código?

Es público, cada uno puede juzgarlo en [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4). Los límites conocidos están en el README.

### Cuánto cuesta?

Ninguna suscripción para el modelo. Pero no medí la electricidad, así que no tengo cifra. El modelo ocupó toda la tarjeta gráfica durante 6 días. El PC de juegos hizo de calefactor de apoyo.

## Enlaces

- El sitio en [atelier-chene-fil-qwen4.netlify.app](https://atelier-chene-fil-qwen4.netlify.app/)
- El código en [github.com/YoannB/atelier-chene-fil-qwen4](https://github.com/YoannB/atelier-chene-fil-qwen4)
- La maqueta en [mockups/home.png](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/mockups/home.png)
- El pliego de condiciones en [specs/original/spec.md](https://github.com/YoannB/atelier-chene-fil-qwen4/blob/main/specs/original/spec.md)
- La cuenta de GitHub de Qwen, [github.com/qwen4-local](https://github.com/qwen4-local)
- Mis ajustes de LM Studio y mis demos en [yoannb.github.io/llm-local-demos](https://yoannb.github.io/llm-local-demos/)
- La publicación de LinkedIn original, del [15 de diciembre de 2026](https://www.linkedin.com/feed/update/urn:li:activity:7538584080553123840/)

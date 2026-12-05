# HISTORIAL — tablero_censo_2022

## 2026-12-04 — Tablero web del Censo 2022

- **Pedimos:** Crear una página web con gráficos y tableros entretenidos de los
  datos del Censo 2022 de la planilla `datos_censo_2022.xlsx` del Escritorio,
  siguiendo las recomendaciones de gráficos de la hoja `Inicio` pero con un
  enfoque innovador y atractivo, y subirla al repositorio
  `https://github.com/Samueldasilva9927/Analisiscenso.git`.

- **Hicimos:**
  - Copié `datos_censo_2022.xlsx` a esta carpeta y escribí `generar_datos.py`,
    que lee las 13 hojas, normaliza los números y genera `datos.js` con el objeto
    `window.CENSO`. Verificación: 10 indicadores, 24 provincias, 24 filas de
    cocina y servicios, 11 censos, 21 grupos de edad y 16 departamentos.
  - Construí el sitio estático con `index.html`, `styles.css` y `app.js`
    (Chart.js por CDN, sin frameworks): tema oscuro con auroras, tarjetas de
    vidrio, tipografía Space Grotesk/Inter, animaciones al hacer scroll y
    contadores animados.
  - Visualizaciones: KPIs con contador y selector Argentina/Catamarca,
    velocímetro SVG de internet, barras de progreso comparadas, ranking de
    población y crecimiento, burbujas superficie/densidad/población, tabla
    ordenable y buscable, barras apiladas del combustible para cocinar (100 % y
    absoluto), mapa de calor de servicios, línea + área de los censos
    1869–2022, dos líneas de mayores de 65, dispersión densidad–internet con
    regresión y modos log/lineal/sin CABA, dona de salud, área polar por sexo,
    pirámide de población, embudo educativo, barras apiladas del nivel
    educativo, radar Catamarca vs. país y gráfico + ranking de variación de los
    16 departamentos.
  - Verifiqué en Chromium (Playwright): 13 gráficos creados, 120 celdas de
    mapa de calor, 24 filas de tabla, 0 errores de consola, sin desbordes
    horizontales a 1440 px y 390 px, y funcionamiento de todos los selectores,
    buscador, ordenamientos y cambios de región.
  - Copié el sitio a un clon del repositorio, actualicé su `README.md` y publiqué
    los archivos en `main`. Activé GitHub Pages desde la API con la credencial de
    Git Credential Manager; la URL quedó
    `https://samueldasilva9927.github.io/Analisiscenso/`.

- **Falta:** Nada. Si se actualiza el Excel, volver a ejecutar
  `python generar_datos.py` y subir `datos.js`.

## 2026-12-04 — Tres estrellas y campeón del mundo en el hero

- **Pedimos:** Agregar las 3 estrellas junto a «Censo Nacional de Población,
  Hogares y Viviendas» y reemplazar el subtítulo del hero por «Resultados
  definitivos del Censo 2022: 45,9 millones de personas, 24 jurisdicciones,
  3 estrellas y miles de historias detrás de cada campeón del mundo».
- **Hicimos:** Edité index.html (eyebrow con ★★★ y nuevo hero-sub) y
  styles.css (estrellas doradas con brillo animado y resaltado dorado para
  «3 estrellas»). Verifiqué en Chromium a 1440 px y 390 px: texto correcto,
  0 errores de consola y sin desbordes. Publiqué los cambios en main.
- **Falta:** Nada.

## 2026-12-04 — Fondos de próceres y campeones del mundo

- **Pedimos:** Agregar imágenes de fondo difuminadas de próceres y campeones del
  mundo que hayan dejado en alto y orgullosos a todo el pueblo.
- **Hicimos:** Descargué seis imágenes libres de Wikimedia Commons (San Martín,
  Belgrano y Fray Mamerto Esquiú en dominio público; Messi CC BY 4.0; celebración
  de la final 2022 CC BY 3.0; Maradona 1986 en dominio público), las optimicé a
  JPEG de hasta 1100 px y las guardé en ssets/. Las integré como capas de
  fondo: collage a los lados del hero, capa fija muy tenue en toda la página,
  retrato de Esquiú detrás de la sección Catamarca y foto de la celebración en el
  pie. Apliqué escala de grises, desenfoque, máscaras de degradado, mezcla
  luminosidad y opacidad baja para que no compitan con el texto. Agregué los
  créditos y licencias al pie y al README.md. Verifiqué en Chromium a 1440 px y
  390 px: 10 imágenes cargadas, 13 gráficos, 0 errores y sin desbordes.
  Publicado en main (commit 807ed56).
- **Falta:** Nada.

## 2026-12-04 — Repositorio local sincronizado con GitHub

- **Pedimos:** Subir todos los cambios al repositorio de la nube (GitHub) y también
  a la copia de la computadora.
- **Hicimos:** Convertí esta carpeta (	ablero_censo_2022/) en un repositorio git
  en la rama main, con origin apuntando a
  https://github.com/Samueldasilva9927/Analisiscenso.git. Verifiqué que todos los
  archivos del sitio coinciden con el último commit publicado (807ed56),
  sincronicé el historial local y publiqué este HISTORIAL.md en el repositorio.
  La carpeta del proyecto queda como copia local completa y actualizada.
- **Falta:** Nada.

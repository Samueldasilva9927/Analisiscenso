# 🇦🇷 Censo 2022 — Argentina en datos

Tablero web interactivo con los resultados definitivos del **Censo Nacional de Población, Hogares y Viviendas 2022** del INDEC.

> **Sitio:** https://samueldasilva9927.github.io/Analisiscenso/

## ¿Qué incluye?

Una página estática, sin frameworks, con 13 visualizaciones y datos precargados:

| Sección | Visualizaciones |
|---|---|
| **Números clave** | KPIs con contador animado, velocímetro (internet), barras de progreso comparadas |
| **Provincias** | Ranking de población (barras), burbujas superficie/densidad, crecimiento 2010–2022, tabla ordenable y buscable |
| **Hogares** | Barras apiladas al 100 % del combustible para cocinar, mapa de calor de servicios |
| **Tendencias** | Línea + área de los censos 1869–2022 con crecimiento entre censos, dos líneas de mayores de 65, dispersión densidad–internet con regresión |
| **Personas** | Dona de cobertura de salud, área polar por sexo, pirámide de población |
| **Educación** | Embudo educativo animado, barras apiladas del nivel educativo |
| **Catamarca** | Radar Catamarca vs. país, población por departamento y variación 2010–2022 |

## Estructura

```
index.html          Página y secciones
styles.css          Tema visual (dark, glass, aurora)
app.js              Gráficos Chart.js, interacciones y animaciones
datos.js            Datos del censo (generado, no editar a mano)
generar_datos.py    Script que lee el Excel y escribe datos.js
datos_censo_2022.xlsx  Planilla original (INDEC)
assets/             Retratos y fotos de fondo (Wikimedia Commons)
```

## Reproducir los datos

```bash
python generar_datos.py
```

El script detecta `datos_censo_2022.xlsx` en la misma carpeta (o en el Escritorio),
lee las 13 hojas y regenera `datos.js`.

## Tecnologías

- HTML + CSS + JavaScript vanilla
- [Chart.js 4](https://www.chartjs.org/) (CDN)
- Tipografías Space Grotesk e Inter (Google Fonts)
- GitHub Pages

## Fuente

INDEC, *Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos*.
https://censo.gob.ar/index.php/datos_definitivos/

Los datos son agregados y públicos. Hecho con fines educativos.

## Créditos de las imágenes

Las imágenes de fondo se usan con licencias libres, vía Wikimedia Commons:

- José de San Martín, Manuel Belgrano y Fray Mamerto Esquiú: dominio público.
- Lionel Messi, foto de Hossein Zohrevand: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0).
- Celebración de la final 2022, foto de Sebas: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0).
- Diego Maradona en 1986 (El Gráfico): dominio público.

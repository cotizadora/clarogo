# Generador de reel "Pórtate a Claro" · Instrucciones para Claude Code

Este archivo explica la sección `reel/` del repositorio ClaroGo!. Léelo antes de tocar cualquier archivo de esta carpeta. Las reglas generales del proyecto siguen en el `CLAUDE.md` de la raíz (textos en español, datos comerciales, cierre de sesión).

## 1. Qué es

Página de una sola pieza (`reel/index.html`, todo incrustado: fuentes, logo, música, fotos y librería MP4) donde cada ejecutivo o ejecutiva de portabilidad escribe su nombre y su WhatsApp y descarga un reel MP4 para historias.

- Enlace para compartir (con miniatura para WhatsApp): https://cotizadora.github.io/clarogo/reel/
- Video: SIEMPRE liviano (pedido de Eduardo, 09-12-2026: el de 1080x1920 no lo aceptaban las historias de WhatsApp). 720x1280, 30 fps, H.264 Main 3.1, audio AAC 128k, sin grano, bitrate calculado para quedar cerca de 4,5 MB (5 MB en el video más largo). Si el navegador no tiene AAC, avisa en vez de exportar. `exportMp4(true)` sigue existiendo para 1080x1920 pero no tiene botón.
- Opciones que elige cada ejecutivo (se guardan en su navegador): estilo (Noche premium, Rojo total, Blanco retail), tipografía de títulos (Bebas Neue, Anton, Archivo Black, Playfair Display), música (6 canciones de Eduardo) y velocidad (Auto 30 s, Rápida, Media, Pausada; máximo 59 s). Por defecto: Noche premium, Bebas Neue, Massive Supersaw Anthem, Auto 30 s.
- Eduardo pidió un resultado de agencia, nada que parezca una presentación escolar. La página debe verse completa sin scroll en un PC (3 columnas: datos y descarga, vista previa, opciones; el stock va en una ventana aparte).
- Es una herramienta no oficial de Eduardo Pérez (ClaroGo!). Debe seguir diciéndolo en la página.

## 2. Cómo funciona

1. Al abrir, lee `../datos/stock.csv` (el mismo que publica "Actualizar stock"). Formato: `sku;marca;modelo;stock;pie;cuotas`.
2. Filtra equipos con pie $0 y stock de 60 o más (el mínimo se cambia en la página). Junta los colores del mismo modelo. Calcula total = cuota x 18.
3. Si no puede leer el CSV (por ejemplo abriendo el archivo local), usa `fuente/stock.txt`.
4. Orden del video: intro "¿Todavía pagas de más?", logo y "Pórtate a Claro", tarjeta por marca, un equipo por pulso con precio animado, y cierre "Contáctame al WhatsApp" con "Tu ejecutivo/ejecutiva Claro", el nombre y el teléfono. El cierre es obligatorio en todos los videos.
5. La exportación se hace en el navegador, sin servidor. Primero intenta WebCodecs con AAC y `mp4-muxer` (rápido: computador y Android con Chrome). Si el navegador no tiene eso (por ejemplo iPhone), graba en tiempo real con MediaRecorder en MP4 (dura lo mismo que el video; la pantalla debe quedar encendida, se pide Wake Lock). En el celular, al terminar aparecen "Compartir en WhatsApp" (Web Share con el archivo) y "Guardar video"; en computador se descarga solo.
6. Versión para celular (pedido de Eduardo: lo usan en el metro): bajo 1000 px de ancho las tarjetas se apilan con la vista previa arriba y el botón Crear video fijo abajo. Probar siempre en 390x844 además de PC.
7. Modelos sin foto aparecen en rojo en "Actualizar stock". Se puede subir una foto ahí mismo (queda solo en ese navegador, en localStorage).

## 3. Archivos

```
reel/
  index.html          <- página publicada (se genera, no editar a mano)
  miniatura.jpg       <- vista previa 1200x630 para WhatsApp (og:image)
  musica/             <- canciones cortadas (m4a); la primera también va incrustada en index.html
  README.md           <- guía corta para ejecutivos
  CLAUDE.md           <- este archivo
  fuente/
    build.py          <- arma la página: python3 build.py -> claro_reel.html
    miniatura.py      <- arma miniatura.jpg
    musica.py         <- corta las canciones y escribe musica.json (pulso medido e inicio)
    src/reel.js       <- motor de animación (canvas 2D, al pulso de la canción; THEMES, FONTS y SPEEDS)
    src/template.html <- interfaz y etiquetas de vista previa (og:)
    src/mp4-muxer.js  <- librería MP4 incrustada (sin CDN)
    fotos/            <- PNG con fondo transparente, uno por modelo
    fotos/fotos.json  <- relación id de modelo -> archivo de foto
    assets/           <- logo blanco, glifo WhatsApp, fuentes .ttf
    stock.txt         <- stock de respaldo
    config.json       <- nombre y teléfono por defecto (vacíos a propósito)
```

## 4. Tareas típicas

**Volver a armar la página después de cualquier cambio en `fuente/`:**
```
cd reel/fuente
python3 build.py
cp claro_reel.html ../index.html && rm claro_reel.html
```

**Agregar la foto de un modelo nuevo:** conseguir la imagen oficial del fabricante, dejarla en PNG con fondo transparente en `fuente/fotos/`, agregar la línea en `fotos/fotos.json` con el id que muestra la página en rojo y volver a armar.
- Desde la nube los sitios de fabricantes suelen estar bloqueados. Lo que funcionó: abrir la imagen en el navegador del PC de Eduardo, dibujarla sobre fondo blanco y negro, capturar ambas y calcular la transparencia por diferencia. Fuentes que sirvieron: samsung.com/cl, mi.com/cl, motorola.com.br (motorola.com/cl da error 500), honor.com/cl y /co; para ZTE, tiendas del retail.
- La foto del Edge 70 es verde aunque el stock dice gris (no se encontró la gris oficial).

**Cambiar la miniatura de WhatsApp:** editar `fuente/miniatura.py`, correr `python3 miniatura.py` y publicar. WhatsApp guarda la vista previa en caché: para verla nueva, compartir el enlace con `?v=2` al final.

**Agregar o cambiar música:** solo canciones de Eduardo (las crea él). Nunca música generada ni cumbia o ritmos tropicales. Agregar la canción a la lista `SONGS` de `fuente/musica.py` con su pulso en segundos (60 / BPM, medido) y el segundo donde parte el tramo fuerte, correr `python3 musica.py` y volver a armar. Cada tramo dura unos 61 s para cubrir la velocidad Pausada; si el video no alcanza, la página retrocede compases completos. Se dejó fuera "Patagonia's Silent Breath" por ser ambiental.

**Agregar un estilo o tipografía:** estilos en `THEMES` de `reel.js` (colores de fondo, textos, insignia, panel de marca, cortina); tipografías en `FONTS` (el .ttf en `assets/`, su `@font-face` en `template.html` y su reemplazo en `build.py`; `k` iguala el tamaño visual con Bebas).

**Probar la exportación:** abrir la página publicada en Chrome, escribir un nombre y teléfono de prueba y descargar. Tarda cerca de un minuto y pesa unos 4,5 MB.

## 5. Reglas propias de esta sección

- No cambiar precios ni stock a mano: vienen de `datos/stock.csv`. Si hay que corregir algo, la fuente es el Excel de Stock Diario de Eduardo.
- No inventar ofertas ni textos legales. La línea legal del cierre se mantiene.
- No poner el nombre ni el teléfono de Eduardo como valor por defecto: cada ejecutivo pone los suyos.
- Los textos para clientes nunca mencionan las herramientas con que se hizo el video.
- Al terminar: anotar el cambio en el Historial del `README.md` de la raíz, commit y push a `main`, y confirmar que GitHub Pages se actualizó.

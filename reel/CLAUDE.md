# Generador de reel "Pórtate a Claro" · Instrucciones para Claude Code

Este archivo explica la sección `reel/` del repositorio ClaroGo!. Léelo antes de tocar cualquier archivo de esta carpeta. Las reglas generales del proyecto siguen en el `CLAUDE.md` de la raíz (textos en español, datos comerciales, cierre de sesión).

## 1. Qué es

Página de una sola pieza (`reel/index.html`, todo incrustado: fuentes, logo, música, fotos y librería MP4) donde cada ejecutivo o ejecutiva de portabilidad escribe su nombre y su WhatsApp y descarga un reel MP4 para historias.

- Enlace para compartir (con miniatura para WhatsApp): https://cotizadora.github.io/clarogo/reel/
- Video: 1080x1920, 30 fps, 29,5 s, H.264 alta calidad, audio AAC (Opus si el navegador no tiene AAC).
- Estilo elegido por Eduardo: "Noche premium" (fondo negro, rojo Claro #DA291C, tipografías Bebas Neue y Space Grotesk). Eduardo pidió un resultado de agencia, nada que parezca una presentación escolar.
- Es una herramienta no oficial de Eduardo Pérez (ClaroGo!). Debe seguir diciéndolo en la página.

## 2. Cómo funciona

1. Al abrir, lee `../datos/stock.csv` (el mismo que publica "Actualizar stock"). Formato: `sku;marca;modelo;stock;pie;cuotas`.
2. Filtra equipos con pie $0 y stock de 60 o más (el mínimo se cambia en la página). Junta los colores del mismo modelo. Calcula total = cuota x 18.
3. Si no puede leer el CSV (por ejemplo abriendo el archivo local), usa `fuente/stock.txt`.
4. Orden del video: intro "¿Todavía pagas de más?", logo y "Pórtate a Claro", tarjeta por marca, un equipo por pulso con precio animado, y cierre "Contáctame al WhatsApp" con "Tu ejecutivo/ejecutiva Claro", el nombre y el teléfono. El cierre es obligatorio en todos los videos.
5. La exportación se hace en el navegador con WebCodecs (Chrome o Edge de computador) y `mp4-muxer`. No hay servidor.
6. Modelos sin foto aparecen en rojo en "Actualizar stock". Se puede subir una foto ahí mismo (queda solo en ese navegador, en localStorage).

## 3. Archivos

```
reel/
  index.html          <- página publicada (se genera, no editar a mano)
  miniatura.jpg       <- vista previa 1200x630 para WhatsApp (og:image)
  README.md           <- guía corta para ejecutivos
  CLAUDE.md           <- este archivo
  fuente/
    build.py          <- arma la página: python3 build.py -> claro_reel.html
    miniatura.py      <- arma miniatura.jpg
    src/reel.js       <- motor de animación (canvas 2D, sincronizado a 130 BPM)
    src/template.html <- interfaz y etiquetas de vista previa (og:)
    src/mp4-muxer.js  <- librería MP4 incrustada (sin CDN)
    fotos/            <- PNG con fondo transparente, uno por modelo
    fotos/fotos.json  <- relación id de modelo -> archivo de foto
    assets/           <- logo blanco, glifo WhatsApp, fuentes .ttf, musica.m4a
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

**Cambiar la música:** solo canciones de Eduardo (las crea él). Nunca música generada ni cumbia o ritmos tropicales. Reemplazar `assets/musica.m4a` con un tramo de 29,5 s; si el BPM no es 130 hay que ajustar `B` en `reel.js` (segundos por pulso).

**Probar la exportación:** abrir la página publicada en Chrome, escribir un nombre y teléfono de prueba y descargar. Tarda cerca de un minuto y pesa unos 35 MB.

## 5. Reglas propias de esta sección

- No cambiar precios ni stock a mano: vienen de `datos/stock.csv`. Si hay que corregir algo, la fuente es el Excel de Stock Diario de Eduardo.
- No inventar ofertas ni textos legales. La línea legal del cierre se mantiene.
- No poner el nombre ni el teléfono de Eduardo como valor por defecto: cada ejecutivo pone los suyos.
- Los textos para clientes nunca mencionan las herramientas con que se hizo el video.
- Al terminar: anotar el cambio en el Historial del `README.md` de la raíz, commit y push a `main`, y confirmar que GitHub Pages se actualizó.

# Generador de reel "Pórtate a Claro"

Página para que cada ejecutivo o ejecutiva descargue su propio reel de historias (MP4 liviano de 720x1280, cerca de 5 MB, apto para historias de WhatsApp) con los equipos en stock y su nombre y WhatsApp al final.

- Enlace para compartir: https://cotizadora.github.io/clarogo/reel/
- Se elige estilo (Noche premium, Rojo total o Blanco retail), tipografía de títulos, música (canciones de Eduardo) y velocidad. Todo se ve en una sola pantalla, sin scroll.
- Funciona en Chrome o Edge de computador. Se escribe el nombre, el WhatsApp, se elige Ejecutivo o Ejecutiva y se presiona "Descargar MP4".
- El stock se carga solo desde `datos/stock.csv` (el mismo que publica "Actualizar stock ClaroGo"): equipos con pie $0 y stock de 60 o más. Los colores del mismo modelo se juntan. El total se calcula como cuota x 18.
- Si llega un modelo nuevo sin foto, aparece en rojo en "Actualizar stock". Se puede subir la foto ahí mismo (queda guardada solo en ese navegador). Para que la vea todo el equipo, agregar el PNG en `fuente/fotos/`, anotarlo en `fuente/fotos/fotos.json` y volver a armar la página.

## Cómo volver a armar la página

```
cd reel/fuente
python3 musica.py              # solo si cambian las canciones
python3 build.py              # crea claro_reel.html
cp claro_reel.html ../index.html
```

Archivos: `src/reel.js` (animación), `src/template.html` (página), `fotos/` (fotos oficiales de los fabricantes con fondo transparente), `assets/` (logo, fuentes, música propia de Eduardo ya cortada a 130 BPM), `stock.txt` (stock de respaldo si no se puede leer `datos/stock.csv`).

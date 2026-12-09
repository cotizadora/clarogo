#!/usr/bin/env python3
"""Arma claro_reel.html (un solo archivo) desde src/ + fotos/ + assets/."""
import base64, json, io, os, sys
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__))
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
def img_data(p, max_h=None, fmt='WEBP', q=90):
    im = Image.open(p).convert('RGBA')
    if max_h and im.height > max_h: im = im.resize((round(im.width * max_h / im.height), max_h), Image.LANCZOS)
    bio = io.BytesIO(); im.save(bio, fmt, quality=q, method=6) if fmt == 'WEBP' else im.save(bio, fmt, optimize=True)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(bio.getvalue()).decode()
fotos = json.load(open(os.path.join(R, 'fotos', 'fotos.json'), encoding='utf-8'))
phones = {k: img_data(os.path.join(R, 'fotos', v), 1000) for k, v in fotos.items()}
cfg = json.load(open(os.path.join(R, 'config.json'), encoding='utf-8'))
stock = open(os.path.join(R, 'stock.txt'), encoding='utf-8').read().strip()
html = open(os.path.join(R, 'src', 'template.html'), encoding='utf-8').read()
# canciones: la primera va incrustada (funciona sin internet), las demás se leen desde ../musica/
songs = json.load(open(os.path.join(R, 'musica.json'), encoding='utf-8'))
for i, sg in enumerate(songs):
    sg['src'] = ('data:audio/mp4;base64,' + b64(os.path.join(R, '..', sg['archivo']))) if i == 0 else sg['archivo']
rep = {
 '__FONT_BEBAS__': b64(os.path.join(R, 'assets', 'bebas-neue-400-normal.ttf')),
 '__FONT_GROTESK__': b64(os.path.join(R, 'assets', 'space-grotesk-500-normal.ttf')),
 '__FONT_GROTESK_B__': b64(os.path.join(R, 'assets', 'space-grotesk-700-normal.ttf')),
 '__LOGO__': img_data(os.path.join(R, 'assets', 'claro_logo_blanco.png'), fmt='PNG'),
 '__WA__': img_data(os.path.join(R, 'assets', 'whatsapp_glifo.png'), fmt='PNG'),
 '__FONT_ANTON__': b64(os.path.join(R, 'assets', 'anton-400-normal.ttf')),
 '__FONT_ARCHIVO__': b64(os.path.join(R, 'assets', 'archivo-black-400-normal.ttf')),
 '__FONT_PLAYFAIR__': b64(os.path.join(R, 'assets', 'playfair-display-900-normal.ttf')),
 '__SONGS__': json.dumps(songs, ensure_ascii=False),
 '__MUXER__': open(os.path.join(R, 'src', 'mp4-muxer.js'), encoding='utf-8').read(),
 '__REEL__': open(os.path.join(R, 'src', 'reel.js'), encoding='utf-8').read(),
 '__STOCK__': json.dumps(stock, ensure_ascii=False),
 '__PHONES__': json.dumps(phones),
 '__NOMBRE__': cfg.get('nombre', ''), '__TELEFONO__': cfg.get('telefono', ''),
 '__GEN_M__': '' if cfg.get('genero') == 'f' else 'checked', '__GEN_F__': 'checked' if cfg.get('genero') == 'f' else '',
}
for k, v in rep.items(): html = html.replace(k, v)
out = os.path.join(R, 'claro_reel.html'); open(out, 'w', encoding='utf-8').write(html)
print(out, round(len(html) / 1048576, 2), 'MB')

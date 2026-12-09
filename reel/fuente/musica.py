#!/usr/bin/env python3
"""Prepara las canciones de Eduardo para el generador: python3 musica.py
Fuente: sus canciones subidas al proyecto (/mnt/project-files/uploads/hearth/). Deja ../musica/*.m4a y musica.json."""
import json, math, os, subprocess, glob
R = os.path.dirname(os.path.abspath(__file__))
UP = '/mnt/project-files/uploads/hearth/'
# id de subida, nombre, estilo, segundos por pulso (medido), inicio preferido (pulso fuerte, en s)
SONGS = [
 ('massive', '78030f5e', 'Massive Supersaw Anthem', 'Electrónica con energía', 0.4608, 32.53),
 ('neon', 'b8c56fd9', 'Neon Impact', 'Electrónica moderna', 0.45785, 40.6),
 ('cowbell', '4823392d', 'Dark Cowbell Drive', 'Intensa y rápida', 0.40013, 50.3904),
 ('sunny', 'a398e320', 'Sunny Horizons', 'Alegre y luminosa', 0.48544, 48.6131),
 ('bright', '79246619', 'Bright New Day', 'Optimista', 0.54820, 42.5907),
 ('smoky', '26036eab', 'Smoky Corner Table', 'Elegante y relajada', 0.36147, 22.245),
]
MAXV = 60.0
out = []
for key, uid, name, mood, B, P in SONGS:
    src = glob.glob(UP + uid + '*')[0]
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
    bar = 4 * B
    s0 = P
    while s0 + MAXV + 0.5 > dur and s0 - bar >= 0: s0 -= bar   # retrocede compases si no alcanza
    while P - s0 < 0: s0 -= bar
    end = min(dur, max(P, s0) + MAXV + 1.5)
    # incluye un tramo antes del inicio preferido para videos largos
    pre = 0
    while P - (s0 - (pre + 1) * bar) <= 0: pre += 1
    s_file = s0
    if P + MAXV + 0.5 > dur:
        s_file = s0  # ya retrocedido
    length = end - s_file
    dst = os.path.join(R, '..', 'musica', key + '.m4a')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s_file:.4f}', '-t', f'{length:.4f}', '-i', src, '-vn', '-ac', '2', '-ar', '48000',
                    '-af', 'loudnorm=I=-12:TP=-1:LRA=9,afade=t=in:d=0.02', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', dst], check=True)
    out.append(dict(id=key, nombre=name, estilo=mood, bpm=round(60 / B, 1), B=B, inicio=round(P - s_file, 4), largo=round(length, 3), archivo='musica/' + key + '.m4a'))
    print(key, round(s_file, 2), round(length, 1), 'inicio en archivo', round(P - s_file, 2))
json.dump(out, open(os.path.join(R, 'musica.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

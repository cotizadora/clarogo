# Arma la miniatura de vista previa (WhatsApp, Facebook) para reel/: python3 miniatura.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
H = os.path.dirname(os.path.abspath(__file__))
W, Hh = 1200, 630
S = 2  # supermuestreo
w, h = W*S, Hh*S
bg = Image.new("RGB", (w, h), (8, 8, 11))
# brillo rojo de fondo
glow = Image.new("L", (w, h), 0); g = ImageDraw.Draw(glow)
g.ellipse((w*0.48, -h*0.35, w*1.25, h*1.15), fill=255)
glow = glow.filter(ImageFilter.GaussianBlur(170*S))
bg = Image.composite(Image.new("RGB", (w, h), (150, 18, 12)), bg, glow.point(lambda v: int(v*0.75)))
glow2 = Image.new("L", (w, h), 0); ImageDraw.Draw(glow2).ellipse((-w*0.3, h*0.55, w*0.45, h*1.6), fill=255)
glow2 = glow2.filter(ImageFilter.GaussianBlur(160*S))
bg = Image.composite(Image.new("RGB", (w, h), (40, 8, 10)), bg, glow2.point(lambda v: int(v*0.8)))
bg = bg.convert("RGBA")
# líneas diagonales sutiles
lines = Image.new("RGBA", (w, h), (0,0,0,0)); ld = ImageDraw.Draw(lines)
for x in range(-h, w, 46*S):
    ld.line((x, h, x+h, 0), fill=(255,255,255,7), width=S)
bg = Image.alpha_composite(bg, lines)

def phone(name, height):
    im = Image.open(os.path.join(H, "fotos", name)).convert("RGBA")
    bb = im.getbbox(); im = im.crop(bb)
    r = height/im.height
    return im.resize((int(im.width*r), int(height)), Image.LANCZOS)

def place(im, cx, by, rot=0):
    global bg
    if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    x, y = int(cx - im.width/2), int(by - im.height)
    sh = Image.new("RGBA", bg.size, (0,0,0,0))
    a = im.split()[3].point(lambda v: int(v*0.65))
    blk = Image.new("RGBA", im.size, (0,0,0,255)); blk.putalpha(a)
    sh.paste(blk, (x+14*S, y+24*S), blk)
    sh = sh.filter(ImageFilter.GaussianBlur(22*S))
    bg = Image.alpha_composite(bg, sh)
    lay = Image.new("RGBA", bg.size, (0,0,0,0)); lay.paste(im, (x, y), im)
    bg = Image.alpha_composite(bg, lay)

place(phone("motorola_edge_60.png", 400*S), 800*S, 560*S, 10)
place(phone("xiaomi_redmi_note_17_5g.png", 400*S), 1090*S, 560*S, -10)
place(phone("samsung_a57_5g.png", 450*S), 945*S, 600*S, 0)

# degradado para que el texto se lea
fade = Image.new("L", (w, 1), 0)
for x in range(w):
    t = max(0, min(1, (x - w*0.42)/(w*0.16)))
    fade.putpixel((x, 0), int(235*(1-t)))
fade = fade.resize((w, h))
bg = Image.composite(Image.new("RGBA", (w, h), (8,8,11,255)), bg, fade.point(lambda v: int(v*0.55)))

d = ImageDraw.Draw(bg)
F = lambda f, s: ImageFont.truetype(os.path.join(H, "assets", f), s*S)
bebas, gb, gm = "bebas-neue-400-normal.ttf", "space-grotesk-700-normal.ttf", "space-grotesk-500-normal.ttf"
logo = Image.open(os.path.join(H, "assets", "claro_logo_blanco.png")).convert("RGBA")
lr = 64*S/logo.height; logo = logo.resize((int(logo.width*lr), 64*S), Image.LANCZOS)
bg.alpha_composite(logo, (70*S, 62*S)); d = ImageDraw.Draw(bg)
d.text((70*S, 160*S), "PÓRTATE", font=F(bebas, 132), fill=(255,255,255))
d.text((70*S, 278*S), "A CLARO", font=F(bebas, 132), fill=(218,41,28))
# chip pie $0
chip = "PIE $0 · STOCK DE HOY"
cf = F(gb, 25); tw = d.textlength(chip, font=cf)
d.rounded_rectangle((70*S, 425*S, 70*S+tw+44*S, 425*S+52*S), radius=26*S, fill=(218,41,28))
d.text((92*S, 437*S), chip, font=cf, fill=(255,255,255))
d.text((70*S, 505*S), "Crea tu reel para historias con", font=F(gm, 25), fill=(215,215,222))
d.text((70*S, 540*S), "tu nombre y tu WhatsApp", font=F(gm, 25), fill=(215,215,222))
d.rectangle((0, h-8*S, w, h), fill=(218,41,28))
out = bg.convert("RGB").resize((W, Hh), Image.LANCZOS)
out.save(os.path.join(H, "..", "miniatura.jpg"), quality=88, optimize=True, progressive=True)
print("ok", os.path.getsize(os.path.join(H, "..", "miniatura.jpg")))

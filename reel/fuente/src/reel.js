// Motor del reel "Pórtate a Claro" · 1080x1920 · estilos Noche premium, Rojo total y Blanco retail
// renderFrame(ctx, A, plan, cfg, t) dibuja el cuadro del segundo t.
const W = 1080, H = 1920, FPS = 30;
let B = 0.4608;                             // un pulso de la canción elegida (s)
let INTRO = 6, OUTRO = 10, TOTAL = 64;      // en pulsos (se recalculan en buildPlan)
let DUR = TOTAL * B;
const RED = '#DA291C', RED2 = '#FF3B2F', INK = '#07070A';
// ---------------- estilos ----------------
const THEMES = {
  noche: { nombre: 'Noche premium', bg: INK, glow: '230,40,28', glow2: '140,14,9', orb: '255,70,40', streak: '255,80,60', floor: '#ff5a48', vig: 'rgba(0,0,0,0.82)', part: [255, 90, 70], partK: 1,
    hi: '#fff', acc: RED2, mut: '#bdbdc4', mut2: '#9a9aa3', badge: RED, badgeTxt: '#fff', panel: RED, panelTxt: '#fff', wipe: RED, phoneGlow: 'rgba(255,45,25,0.5)', txtGlow: 'rgba(255,40,20,0.85)', logoGlow: 'rgba(255,60,40,0.85)',
    card: 'rgba(18,18,24,0.8)', cardEdge: ['rgba(255,70,50,0.95)', 'rgba(255,255,255,0.12)', 'rgba(255,70,50,0.7)'], ring: '255,70,50', flash: '255,255,255', pill: 'rgba(255,255,255,0.35)', track: 'rgba(255,255,255,0.15)', legal: '#77777f', noise: 12, topBand: false, priceCard: false },
  rojo: { nombre: 'Rojo total', bg: '#C11E12', glow: '255,92,70', glow2: '232,44,30', orb: '255,140,110', streak: '255,255,255', floor: '#ffffff', vig: 'rgba(70,0,0,0.55)', part: [255, 235, 230], partK: 1,
    hi: '#fff', acc: '#fff', mut: 'rgba(255,255,255,0.85)', mut2: 'rgba(255,255,255,0.75)', badge: '#fff', badgeTxt: RED, panel: '#7A0C05', panelTxt: '#fff', wipe: '#fff', phoneGlow: 'rgba(80,0,0,0.45)', txtGlow: 'rgba(90,0,0,0.45)', logoGlow: 'rgba(90,0,0,0.4)',
    card: 'rgba(120,10,5,0.55)', cardEdge: ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.25)', 'rgba(255,255,255,0.8)'], ring: '255,255,255', flash: '255,255,255', pill: 'rgba(255,255,255,0.6)', track: 'rgba(255,255,255,0.3)', legal: 'rgba(255,255,255,0.7)', noise: 10, topBand: false, priceCard: true },
  blanco: { nombre: 'Blanco retail', bg: '#F5F5F7', glow: '255,255,255', glow2: '255,226,222', orb: '218,41,28', streak: '218,41,28', floor: '#DA291C', vig: 'rgba(40,0,0,0.10)', part: [218, 41, 28], partK: 0.9,
    hi: '#111114', acc: RED, mut: '#4d4d56', mut2: '#6b6b74', badge: RED, badgeTxt: '#fff', panel: RED, panelTxt: '#111114', wipe: RED, phoneGlow: 'rgba(0,0,0,0.22)', txtGlow: null, logoGlow: null,
    card: '#ffffff', cardEdge: ['rgba(218,41,28,0.95)', 'rgba(218,41,28,0.2)', 'rgba(218,41,28,0.8)'], ring: '218,41,28', flash: '255,255,255', pill: 'rgba(17,17,20,0.3)', track: 'rgba(17,17,20,0.12)', legal: '#7a7a84', noise: 7, topBand: true, priceCard: false },
};
let T = THEMES.noche;
// tipografías para títulos (k ajusta el tamaño para que todas se vean parejas)
const FONTS = {
  bebas: { nombre: 'Bebas Neue (moderna)', fam: 'D_bebas', k: 1 },
  anton: { nombre: 'Anton (impacto)', fam: 'D_anton', k: 0.8 },
  archivo: { nombre: 'Archivo Black (contundente)', fam: 'D_archivo', k: 0.86 },
  playfair: { nombre: 'Playfair Display (elegante)', fam: 'D_playfair', k: 0.86 },
};
let DF = 'D_bebas', DK = 1;
let LITE = false; // exportación liviana para WhatsApp: sin grano (el grano encarece mucho el video)
// velocidad: segundos que se ve cada equipo (0 = ajustar todo a 30 s)
const SPEEDS = { auto: { nombre: 'Auto 30 s', sec: 0 }, rapida: { nombre: 'Rápida', sec: 0.75 }, media: { nombre: 'Media', sec: 1.2 }, pausada: { nombre: 'Pausada', sec: 1.7 } };
function setStyle(o) { T = THEMES[o.estilo] || THEMES.noche; const f = FONTS[o.fuente] || FONTS.bebas; DF = f.fam; DK = f.k; }
const BRAND_ORDER = ['SAMSUNG', 'XIAOMI', 'MOTOROLA', 'HONOR', 'ZTE'];
const BRAND_NAME = { SAMSUNG: 'Samsung', XIAOMI: 'Xiaomi', MOTOROLA: 'Motorola', HONOR: 'Honor', ZTE: 'ZTE' };

// ---------------- stock ----------------
function parseStock(txt) {
  const items = [];
  for (const blk of txt.split(/-{3,}/)) {
    const g = k => { const m = blk.match(new RegExp(k + '\\s*:\\s*(.+)', 'i')); return m ? m[1].trim() : ''; };
    const marca = g('Marca').toUpperCase().trim(), modelo = g('Modelo');
    if (!marca || !modelo) continue;
    const num = s => parseInt((s || '0').replace(/[^0-9]/g, '') || '0', 10);
    const stockTxt = g('Stock');
    items.push({ sku: g('SKU'), marca, modelo, pie: num(g('Pie')), cuota: num(g('Cuota')), total: num(g('Total')), stock: stockTxt === '' ? 1 : num(stockTxt) });
  }
  return items;
}
function splitModel(modelo) {
  const m = modelo.match(/^(.*?)\s*(\d+\s*(GB|TB))/i);
  const base = (m ? m[1] : modelo).replace(/\s+/g, ' ').trim();
  const extra = /game ?pad/i.test(modelo) ? '+ Game Pad' : (/buds/i.test(modelo) ? '+ Buds' : '');
  return { base, gb: m ? m[2].replace(/\s/g, '').toUpperCase() : '', extra };
}
const idOf = (marca, base) => (marca + '|' + base).toLowerCase().replace(/\s+/g, ' ').trim();
function displayName(marca, base) {
  if (marca === 'SAMSUNG') return 'Galaxy ' + base;
  if (marca === 'MOTOROLA') return /^g\d/i.test(base) ? 'Moto ' + base : base;
  if (marca === 'ZTE') return /^(v|a)\d/i.test(base) ? 'Blade ' + base : base;
  return base;
}
function groupStock(items) {
  const map = new Map();
  for (const it of items) {
    if (it.stock <= 0) continue;
    const k = splitModel(it.modelo); const id = idOf(it.marca, k.base);
    let g = map.get(id);
    if (!g) { g = { id, marca: it.marca, base: k.base, gbs: [], extras: [], cuotas: new Set(), cuota: it.cuota, total: it.total, pie: it.pie }; map.set(id, g); }
    if (k.gb && !g.gbs.includes(k.gb)) g.gbs.push(k.gb);
    if (k.extra && !g.extras.includes(k.extra)) g.extras.push(k.extra);
    g.cuotas.add(it.cuota);
    if (it.cuota < g.cuota) { g.cuota = it.cuota; g.total = it.total; g.pie = it.pie; }
  }
  const out = [...map.values()];
  for (const g of out) { g.multi = g.cuotas.size > 1; g.gbs.sort((a, b) => parseInt(a) - parseInt(b)); g.name = displayName(g.marca, g.base); }
  const bo = m => { const i = BRAND_ORDER.indexOf(m); return i < 0 ? 99 : i; };
  out.sort((a, b) => bo(a.marca) - bo(b.marca) || a.marca.localeCompare(b.marca) || a.cuota - b.cuota);
  return out;
}
function buildPlan(groups, o = {}) {
  B = o.B || 0.4608;
  INTRO = Math.max(6, Math.round(2.75 / B)); OUTRO = Math.max(10, Math.round(4.6 / B));
  let brands = [...new Set(groups.map(g => g.marca))];
  const sp = SPEEDS[o.velocidad] || SPEEDS.auto;
  const maxT = Math.floor(59 / B);
  if (!sp.sec) TOTAL = Math.floor(29.6 / B);
  else TOTAL = Math.min(maxT, INTRO + OUTRO + brands.length + Math.max(groups.length, Math.round(groups.length * sp.sec / B)));
  DUR = TOTAL * B;
  const maxPhones = TOTAL - INTRO - OUTRO - brands.length; // al menos 1 pulso por equipo
  if (groups.length > maxPhones) { groups = groups.slice().sort((a, b) => a.cuota - b.cuota).slice(0, maxPhones); const bo = m => { const i = BRAND_ORDER.indexOf(m); return i < 0 ? 99 : i; }; groups.sort((a, b) => bo(a.marca) - bo(b.marca) || a.cuota - b.cuota); brands = [...new Set(groups.map(g => g.marca))]; }
  const avail = TOTAL - INTRO - OUTRO - brands.length;
  const slots = []; let beat = INTRO, acc = 0, idx = 0; const n = groups.length;
  for (const br of brands) {
    slots.push({ type: 'brand', marca: br, t0: beat * B, t1: (beat + 1) * B }); beat += 1;
    for (const g of groups.filter(x => x.marca === br)) {
      idx++; const end = Math.round(avail * idx / n); const len = end - acc; acc = end;
      slots.push({ type: 'phone', g, idx, n, t0: beat * B, t1: (beat + len) * B, dir: idx % 2 ? 1 : -1 }); beat += len;
    }
  }
  return { slots, groups, brands };
}

// ---------------- utilidades ----------------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eo5 = x => 1 - Math.pow(1 - clamp(x), 5);
const ei = x => Math.pow(clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eback = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const money = v => '$' + Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// 'Bebas' en el código significa "la tipografía de títulos elegida"
const famOf = fam => fam === 'Bebas' ? DF : fam;
function setFont(ctx, size, fam) { ctx.font = `${size}px ${famOf(fam)}`; }
function fit(ctx, s, fam, max, maxW) { let z = max; setFont(ctx, z * (fam === 'Bebas' ? DK : 1), fam); while (ctx.measureText(s).width > maxW && z > 16) { z -= 2; setFont(ctx, z * (fam === 'Bebas' ? DK : 1), fam); } return z; }
function txt(ctx, s, x, y, size, fam, color, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  if (fam === 'Bebas') { size *= DK; if (DF !== 'D_bebas' && o.align !== 'left') { setFont(ctx, size, fam); const mw = o.maxW || 1000, w0 = ctx.measureText(s).width + (o.ls || 0) * s.length; if (w0 > mw) size *= mw / w0; } }
  setFont(ctx, size, fam); ctx.fillStyle = color;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.glow && T.txtGlow !== null) { ctx.shadowColor = T.txtGlow || o.glow; ctx.shadowBlur = o.glowB || 30; }
  ctx.fillText(s, x, y); ctx.restore();
}
// texto que aparece subiendo detrás de una máscara
function reveal(ctx, s, x, y, size, fam, color, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); const h = size * 1.15; ctx.beginPath(); ctx.rect(0, y - h / 2, W, h); ctx.clip();
  txt(ctx, s, x, y + (1 - eo5(p)) * h, size, fam, color, o); ctx.restore();
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const beatPulse = t => Math.exp(-((t / B) % 1) * 6);
// en Blanco retail el logo blanco va sobre una franja roja
function logoPlate(ctx, x, y, w, h, alpha = 1) { if (!T.topBand) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = RED; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.restore(); }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------------- capas fijas ----------------
let _noise = null;
function noiseTex() {
  if (_noise) return _noise; const c = mk(256, 256); const x = c.getContext('2d');
  const d = x.createImageData(256, 256); let s = 1234567;
  for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = (s / 2147483647) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 12; }
  x.putImageData(d, 0, 0); return (_noise = c);
}
function background(ctx, t, k = 1, cx = 540, cy = 860) {
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  const p = beatPulse(t) * 0.16;
  let g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 840);
  g.addColorStop(0, `rgba(${T.glow},${(0.6 + p) * k})`); g.addColorStop(0.38, `rgba(${T.glow2},${0.36 * k})`); g.addColorStop(1, `rgba(${T.glow2},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const ox = 540 + Math.cos(t * 0.7) * 380, oy = 520 + Math.sin(t * 0.9) * 220;
  g = ctx.createRadialGradient(ox, oy, 10, ox, oy, 520); g.addColorStop(0, `rgba(${T.orb},${0.15 * k})`); g.addColorStop(1, `rgba(${T.orb},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = T.topBand ? 'source-over' : 'lighter'; ctx.setTransform(1, 0, -0.42, 1, 0, 0);
  for (let i = 0; i < 3; i++) {
    const x = ((t * 120 + i * 620) % 2300) - 200; const lg = ctx.createLinearGradient(x, 0, x + 220, 0);
    lg.addColorStop(0, `rgba(${T.streak},0)`); lg.addColorStop(.5, `rgba(${T.streak},${0.05 * k})`); lg.addColorStop(1, `rgba(${T.streak},0)`);
    ctx.fillStyle = lg; ctx.fillRect(x, 0, 220, H);
  }
  ctx.restore();
  // piso con líneas de perspectiva
  ctx.save(); ctx.strokeStyle = T.floor; ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i++) { const y = 1300 + Math.pow(i / 9, 1.7) * 620; ctx.globalAlpha = (0.04 + 0.09 * (1 - i / 10)) * k; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let i = -8; i <= 8; i++) { ctx.globalAlpha = 0.05 * k; ctx.beginPath(); ctx.moveTo(540 + i * 40, 1300); ctx.lineTo(540 + i * 260, H); ctx.stroke(); }
  ctx.restore();
  const v = ctx.createRadialGradient(540, 900, 420, 540, 900, 1280); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, T.vig);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
function particles(ctx, t, k = 1) {
  ctx.save(); ctx.globalCompositeOperation = T.topBand ? 'source-over' : 'lighter'; const [pr, pg, pb] = T.part; k *= T.partK;
  for (let i = 0; i < 40; i++) {
    const s = Math.sin(i * 91.7) * 43758.5453, r = s - Math.floor(s);
    const s2 = Math.sin(i * 12.9) * 9631.1, r2 = s2 - Math.floor(s2);
    const x = ((r * W + Math.sin(t * 0.4 + i) * 30) % W + W) % W; const y = H - ((t * (30 + r2 * 60) + r2 * H) % (H + 100));
    ctx.fillStyle = `rgba(${pr},${Math.min(255, pg + r * 80) | 0},${Math.min(255, pb + r * 40) | 0},${(0.12 + 0.25 * r2) * k})`;
    ctx.beginPath(); ctx.arc(x, y, 1 + r * 2.4, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}
function drawLogo(ctx, A, x, y, w, alpha = 1, glow = 0) {
  const im = A.logo; if (!im) return; const h = w * im.height / im.width;
  ctx.save(); ctx.globalAlpha *= alpha; if (glow && T.logoGlow) { ctx.shadowColor = T.logoGlow; ctx.shadowBlur = glow; }
  ctx.drawImage(im, x - w / 2, y - h / 2, w, h); ctx.restore();
}
function overlayUI(ctx, A, t, slot) {
  if (slot) {
    if (T.topBand) { ctx.fillStyle = RED; ctx.fillRect(0, 0, W, 230); }
    drawLogo(ctx, A, 150, 120, 190, 1);
    ctx.save(); ctx.strokeStyle = T.topBand ? 'rgba(255,255,255,0.7)' : T.pill; ctx.lineWidth = 2; rr(ctx, 742, 92, 270, 58, 29); ctx.stroke(); ctx.restore();
    txt(ctx, 'PORTABILIDAD', 877, 122, 30, 'Grotesk', T.topBand ? '#fff' : T.hi, { ls: 5 });
    if (slot.type === 'phone') {
      txt(ctx, String(slot.idx).padStart(2, '0'), 60, 1842, 44, 'Bebas', T.hi, { align: 'left' });
      txt(ctx, '/ ' + String(slot.n).padStart(2, '0'), 112 + (DK < 1 || DF !== 'D_bebas' ? 18 : 0), 1845, 30, 'Bebas', T.mut2, { align: 'left' });
    }
    const p = (t - INTRO * B) / ((TOTAL - OUTRO - INTRO) * B);
    ctx.fillStyle = T.track; ctx.fillRect(200, 1842, 820, 4); ctx.fillStyle = T.acc; ctx.fillRect(200, 1842, 820 * clamp(p), 4);
  }
  if (LITE) return;
  ctx.save(); const n = noiseTex(); ctx.globalAlpha = T.noise / 12; const ox = Math.floor(t * 977) % 256, oy = Math.floor(t * 613) % 256;
  ctx.fillStyle = ctx.createPattern(n, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.restore();
}
function placeholderPhone(ctx, w, h) {
  ctx.fillStyle = '#1b1b20'; rr(ctx, -w / 2, -h / 2, w, h, 60); ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2a3550'); g.addColorStop(1, '#0d1220');
  ctx.fillStyle = g; rr(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 48); ctx.fill();
  txt(ctx, 'SUBE LA FOTO', 0, 0, 56, 'Bebas', '#fff');
}
function phoneSize(im, maxH, maxW) { let h = maxH, w = h * im.width / im.height; if (w > maxW) { w = maxW; h = w * im.height / im.width; } return [w, h]; }
let _shc = null;
function drawPhone(ctx, A, g, cx, cy, maxH, maxW, o = {}) {
  const im = A.phones[g.id];
  if (!im) { ctx.save(); ctx.translate(cx, cy); placeholderPhone(ctx, maxH * 0.46, maxH * 0.9); ctx.restore(); return; }
  const [w, h] = phoneSize(im, maxH, maxW);
  // sombra de contacto
  ctx.save(); ctx.translate(cx, cy + h / 2 + 6); ctx.scale(1, 0.12); const sg = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.62);
  sg.addColorStop(0, 'rgba(0,0,0,0.75)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.fillRect(-w, -w, w * 2, w * 2); ctx.restore();
  const ref = A.refl[g.id];
  if (ref) { ctx.save(); ctx.globalAlpha *= 0.13; ctx.drawImage(ref, cx - w / 2, cy + h / 2 + 6, w, h * 0.22); ctx.restore(); }
  if (Math.abs(o.blur || 0) > 2) { ctx.save(); for (let i = 3; i >= 1; i--) { ctx.globalAlpha *= 0.55; ctx.drawImage(im, cx - w / 2 - o.blur * i * 0.4, cy - h / 2, w, h); } ctx.restore(); }
  ctx.save(); ctx.shadowColor = T.phoneGlow; ctx.shadowBlur = 80; ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); ctx.restore();
  ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
  // destello que recorre el equipo
  const sp = o.sheen; const sc = A.sheen[g.id];
  if (sc && sp > 0 && sp < 1) {
    if (!_shc) _shc = mk(sc.width, sc.height); if (_shc.width !== sc.width || _shc.height !== sc.height) { _shc.width = sc.width; _shc.height = sc.height; }
    const c2 = _shc.getContext('2d'); c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, _shc.width, _shc.height); c2.drawImage(sc, 0, 0);
    c2.globalCompositeOperation = 'source-in'; const lg = c2.createLinearGradient(0, 0, _shc.width, _shc.height * 0.6);
    const pos = lerp(-0.2, 1.2, sp); const a0 = clamp(pos - 0.12), a1 = clamp(pos), a2 = clamp(pos + 0.12);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); if (a0 < a1) lg.addColorStop(a0, 'rgba(255,255,255,0)'); lg.addColorStop(a1, 'rgba(255,255,255,0.75)'); if (a2 > a1) lg.addColorStop(a2, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    c2.fillStyle = lg; c2.fillRect(0, 0, _shc.width, _shc.height);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.35; ctx.drawImage(_shc, cx - w / 2, cy - h / 2, w, h); ctx.restore();
  }
}

// ---------------- escenas ----------------
function wipe(ctx, t, tEnd, color = T.wipe) {
  const d = 0.24, u = (t - (tEnd - d)) / d; if (u <= 0) return;
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); const x = lerp(-W * 1.7, -100, eio(u));
  ctx.moveTo(x, 0); ctx.lineTo(x + W * 1.6, 0); ctx.lineTo(x + W * 1.6 - 520, H); ctx.lineTo(x - 520, H); ctx.closePath(); ctx.fill(); ctx.restore();
}
function sceneIntro(ctx, A, t) {
  const drop = 4 * B;
  if (t < drop) {
    background(ctx, t, 0.3 + 0.45 * eo(t / drop)); particles(ctx, t, 0.6);
    const lines = [['¿TODAVÍA', T.hi], ['PAGAS', T.hi], ['DE MÁS?', T.acc]];
    for (let i = 0; i < 3; i++) reveal(ctx, lines[i][0], 540, 740 + i * 200, 220, 'Bebas', lines[i][1], (t - i * B) / (0.5 * B), i === 2 ? { glow: 'rgba(255,40,20,0.8)', glowB: 40 } : {});
    const lp = eio(t / drop); ctx.fillStyle = T.acc; ctx.fillRect(540 - 300 * lp, 1190, 600 * lp, 6);
    txt(ctx, 'Cámbiate y estrena equipo', 540, 1275, 48, 'Grotesk', T.mut, { alpha: eo((t - 2.8 * B) / B) });
  } else {
    const u = t - drop;
    background(ctx, t, 1); particles(ctx, t, 1);
    const rp = eo(u / (1.3 * B)); ctx.save(); ctx.strokeStyle = `rgba(${T.ring},${(1 - rp) * 0.9})`; ctx.lineWidth = 12 * (1 - rp) + 1; ctx.beginPath(); ctx.arc(540, 640, 120 + rp * 950, 0, 6.283); ctx.stroke(); ctx.restore();
    const fl = Math.exp(-u * 10); if (fl > 0.01) { ctx.fillStyle = `rgba(${T.flash},${fl * 0.9})`; ctx.fillRect(0, 0, W, H); }
    const p = eback(u / (0.5 * B));
    const lw = 560 * (0.75 + 0.25 * p); logoPlate(ctx, 540, 600, lw * 1.25, lw * 0.62, clamp(p * 1.5));
    drawLogo(ctx, A, 540, 600, lw, clamp(p * 1.5), 40);
    reveal(ctx, 'PÓRTATE', 540, 900, 260, 'Bebas', T.hi, (u - 0.2 * B) / (0.5 * B));
    reveal(ctx, 'A CLARO', 540, 1130, 260, 'Bebas', T.acc, (u - 0.45 * B) / (0.5 * B), { glow: 'rgba(255,40,20,0.85)', glowB: 50 });
    const q = eback((u - 0.9 * B) / (0.45 * B));
    if (q > 0.01) { ctx.save(); ctx.translate(540, 1370); ctx.scale(q, q); ctx.fillStyle = T.badge; rr(ctx, -350, -60, 700, 120, 60); ctx.fill(); txt(ctx, 'PIE $0 EN TODOS LOS EQUIPOS', 0, 4, 64, 'Bebas', T.badgeTxt, { ls: 2, maxW: 640 }); ctx.restore(); }
    wipe(ctx, t, INTRO * B);
  }
}
function sceneBrand(ctx, A, s, t) {
  const d = s.t1 - s.t0, u = (t - s.t0) / d;
  background(ctx, t, 0.8); particles(ctx, t, 0.8);
  const open = eio(clamp((u - 0.05) * 1.3));
  ctx.save(); ctx.fillStyle = T.panel; ctx.beginPath(); const x = lerp(-100, W * 1.9, open);
  ctx.moveTo(x, 0); ctx.lineTo(W * 3, 0); ctx.lineTo(W * 3, H); ctx.lineTo(x - 520, H); ctx.closePath(); ctx.fill(); ctx.restore();
  const nm = (BRAND_NAME[s.marca] || s.marca).toUpperCase();
  const fs = fit(ctx, nm, 'Bebas', 340, 960) * DK; const k = eo5(u * 1.5);
  ctx.save(); ctx.translate(540 + (1 - k) * 160, 930); ctx.scale(1.2 - 0.2 * k, 1.2 - 0.2 * k);
  setFont(ctx, fs, 'Bebas'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 40; ctx.fillStyle = T.panelTxt; ctx.fillText(nm, 0, 0); ctx.restore();
  txt(ctx, 'PIE $0  ·  18 CUOTAS', 540, 1120, 44, 'Grotesk', T.panelTxt, { alpha: eo((u - 0.25) / 0.4), ls: 8 });
  if (u > 0.8) { ctx.save(); ctx.globalAlpha = eio((u - 0.8) / 0.2); ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function scenePhone(ctx, A, s, t) {
  const d = s.t1 - s.t0, u = t - s.t0, g = s.g, dir = s.dir;
  const exitD = Math.min(0.2, d * 0.22);
  const enter = eo5(u / Math.min(0.42, d * 0.5));
  const exit = clamp((u - (d - exitD)) / exitD);
  background(ctx, t, 1, 540, 820); particles(ctx, t, 0.9);
  const x = 540 + dir * ((1 - enter) * 900 - ei(exit) * 1150);
  const vel = dir * ((1 - enter) * 90 + ei(exit) * 140);
  const sc = lerp(0.86, 1, enter) * (1 + 0.035 * clamp(u / d));
  const y = 790 + Math.sin(t * 2.2) * 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir * ((1 - enter) * 0.2 - exit * 0.1)); ctx.scale(sc, sc); ctx.translate(-x, -y);
  drawPhone(ctx, A, g, x, y, 900, 860, { blur: vel, sheen: (u - 0.3) / 0.75 });
  ctx.restore();
  const ta = 1 - eio(exit);
  ctx.save(); ctx.globalAlpha = ta;
  if (T.priceCard) { const pa = eo5((u - 0.05) / 0.35); ctx.save(); ctx.globalAlpha *= pa; ctx.shadowColor = 'rgba(80,0,0,0.35)'; ctx.shadowBlur = 50; ctx.fillStyle = '#fff'; rr(ctx, 70, 1262 + (1 - pa) * 60, 940, 500, 48); ctx.fill(); ctx.restore(); }
  const C = T.priceCard ? { acc: RED, hi: '#111114', mut: '#55555e', mut2: '#6b6b74' } : { acc: T.acc, hi: T.hi, mut: T.mut, mut2: T.mut2 };
  reveal(ctx, (BRAND_NAME[g.marca] || g.marca).toUpperCase(), 540, 1318, 40, 'Grotesk', C.acc, (u - 0.05) / 0.3, { ls: 12 });
  const nm = g.name.toUpperCase(); const fs = fit(ctx, nm, 'Bebas', 132, 900);
  reveal(ctx, nm, 540, 1408, fs, 'Bebas', C.hi, (u - 0.1) / 0.3);
  let sub = g.gbs.join(' · '); if (g.extras.length) sub += '   ' + g.extras.join(' ');
  reveal(ctx, sub, 540, 1490, 40, 'Grotesk', C.mut, (u - 0.16) / 0.3, { ls: 3 });
  const cd = Math.min(0.5, d * 0.42), pc = (u - 0.16) / cd;
  if (pc > 0) {
    const label = money(pc >= 1 ? g.cuota : Math.round(g.cuota * (0.72 + 0.28 * eo5(pc)) / 100) * 100); const pre = g.multi ? 'DESDE ' : '';
    const land = pc >= 1 ? Math.exp(-(u - 0.16 - cd) * 9) : 0;
    ctx.save(); ctx.translate(540, 1622); let s2 = 1 + 0.08 * land;
    const z1 = 150 * DK, z2 = 56 * DK;
    setFont(ctx, z1, 'Bebas'); const wN = ctx.measureText(label).width; setFont(ctx, z2, 'Bebas'); const wP = pre ? ctx.measureText(pre).width : 0; const wM = ctx.measureText(' AL MES').width;
    const tw = wP + wN + wM; if (tw > 880) s2 *= 880 / tw; ctx.scale(s2, s2);
    let xx = -tw / 2; const al = clamp(pc * 2);
    const dk = DK; DK = 1;
    if (pre) txt(ctx, pre, xx, 20 * dk, z2, 'Bebas', C.mut, { align: 'left', alpha: al });
    xx += wP; txt(ctx, label, xx, 0, z1, 'Bebas', T.priceCard ? RED : C.hi, { align: 'left', alpha: al, glow: 'rgba(255,50,30,0.6)', glowB: 30 + 40 * land });
    xx += wN; txt(ctx, ' AL MES', xx, 20 * dk, z2, 'Bebas', C.mut, { align: 'left', alpha: al });
    DK = dk;
    ctx.restore();
    txt(ctx, `Pie ${money(g.pie)}  ·  18 cuotas  ·  Total ${money(g.total)}`, 540, 1724, 34, 'Grotesk', C.mut2, { alpha: clamp((pc - 0.4) * 2) });
  }
  ctx.restore();
  const bp = eback((u - 0.08) / 0.34) * (1 - ei(exit));
  if (bp > 0.01) {
    ctx.save(); ctx.translate(dir > 0 ? 890 : 190, 400); ctx.rotate(-0.14 * dir); ctx.scale(bp, bp);
    ctx.shadowColor = T.txtGlow || 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 40; ctx.fillStyle = T.badge; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = T.badge === '#fff' ? 'rgba(218,41,28,0.5)' : 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 86, 0, 6.283); ctx.stroke();
    txt(ctx, 'PIE', 0, -38, 42, 'Bebas', T.badgeTxt, { ls: 3, maxW: 140 }); txt(ctx, '$0', 0, 22, 100, 'Bebas', T.badgeTxt, { maxW: 150 });
    ctx.restore();
  }
}
function sceneOutro(ctx, A, t, cfg) {
  const u = t - (TOTAL - OUTRO) * B;
  background(ctx, t, 1, 540, 700); particles(ctx, t, 1);
  // la cortina roja se retira
  if (u < 0.3) { ctx.save(); ctx.fillStyle = T.wipe; ctx.beginPath(); const x = lerp(-100, W * 1.9, eio(u / 0.3)); ctx.moveTo(x, 0); ctx.lineTo(W * 3, 0); ctx.lineTo(W * 3, H); ctx.lineTo(x - 520, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const p1 = eback((u - 0.1) / (0.6 * B));
  const lw = 440 * (0.8 + 0.2 * clamp(p1)); logoPlate(ctx, 540, 300, lw * 1.25, lw * 0.62, clamp(p1 * 1.5));
  drawLogo(ctx, A, 540, 300, lw, clamp(p1 * 1.5), 30);
  reveal(ctx, 'PÓRTATE A CLARO', 540, 520, 160, 'Bebas', T.hi, (u - 0.4 * B) / (0.6 * B));
  txt(ctx, 'Pie $0  ·  Mantén tu número', 540, 625, 44, 'Grotesk', T.mut, { alpha: eo((u - 1.0 * B) / (0.6 * B)) });
  const p3 = eo5((u - 1.5 * B) / (0.8 * B)); const cy = 1150 + (1 - p3) * 140;
  ctx.save(); ctx.globalAlpha = p3;
  ctx.shadowColor = T.topBand ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 60; ctx.fillStyle = T.card; rr(ctx, 70, cy - 360, 940, 720, 56); ctx.fill(); ctx.shadowBlur = 0;
  const bg = ctx.createLinearGradient(70, cy - 360, 1010, cy + 360); bg.addColorStop(0, T.cardEdge[0]); bg.addColorStop(0.5, T.cardEdge[1]); bg.addColorStop(1, T.cardEdge[2]);
  ctx.strokeStyle = bg; ctx.lineWidth = 3; rr(ctx, 70, cy - 360, 940, 720, 56); ctx.stroke();
  txt(ctx, 'CONTÁCTAME AL WHATSAPP', 540, cy - 262, 86, 'Bebas', T.hi, { ls: 2, maxW: 860 });
  ctx.fillStyle = T.acc; ctx.fillRect(480, cy - 202, 120, 5);
  txt(ctx, cfg.genero === 'f' ? 'TU EJECUTIVA CLARO' : 'TU EJECUTIVO CLARO', 540, cy - 140, 38, 'Grotesk', T.mut, { ls: 8 });
  const nombre = (cfg.nombre || '').toUpperCase(); const nfs = fit(ctx, nombre, 'Bebas', 150, 860);
  reveal(ctx, nombre, 540, cy - 30, nfs, 'Bebas', T.hi, (u - 2.0 * B) / (0.6 * B), { maxW: 860 });
  ctx.restore();
  const p4 = eback((u - 2.7 * B) / (0.6 * B));
  if (p4 > 0.01) {
    const bt = 1 + 0.035 * beatPulse(t) * clamp((u - 3.6 * B) / B);
    ctx.save(); ctx.translate(540, cy + 190); ctx.scale(p4 * bt, p4 * bt);
    ctx.shadowColor = 'rgba(37,211,102,0.55)'; ctx.shadowBlur = 50; ctx.fillStyle = '#25D366'; rr(ctx, -410, -92, 820, 184, 92); ctx.fill(); ctx.shadowBlur = 0;
    if (A.wa) ctx.drawImage(A.wa, -382, -58, 116, 116);
    const ph = cfg.telefono || ''; const pfs = fit(ctx, ph, 'Bebas', 112, 580);
    txt(ctx, ph, 72, 6, pfs, 'Bebas', '#fff', { maxW: 580 });
    ctx.restore();
  }
  txt(ctx, 'Valores referenciales, sujetos a evaluación comercial y stock disponible.', 540, 1825, 25, 'Grotesk', T.legal, { alpha: p3 });
}

function slotAt(plan, t) { for (const s of plan.slots) if (t >= s.t0 && t < s.t1) return s; return null; }
function renderFrame(ctx, A, plan, cfg, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  let slot = null;
  if (t < INTRO * B) sceneIntro(ctx, A, t);
  else if (t >= (TOTAL - OUTRO) * B) sceneOutro(ctx, A, t, cfg);
  else { slot = slotAt(plan, t) || plan.slots[plan.slots.length - 1]; if (slot.type === 'brand') sceneBrand(ctx, A, slot, t); else scenePhone(ctx, A, slot, t); }
  overlayUI(ctx, A, t, slot);
  if (slot && slot.type === 'phone' && slot === plan.slots.filter(s => s.type === 'phone').slice(-1)[0]) wipe(ctx, t, (TOTAL - OUTRO) * B);
  const fo = clamp((t - (DUR - 0.25)) / 0.25); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo * 0.3})`; ctx.fillRect(0, 0, W, H); }
}
function prepPhones(A) {
  A.refl = {}; A.sheen = {};
  for (const [id, im] of Object.entries(A.phones)) {
    const h = Math.round(im.height * 0.3), w = im.width;
    const c = mk(w, h); const x = c.getContext('2d');
    x.save(); x.translate(0, h); x.scale(1, -1); x.drawImage(im, 0, im.height - h, w, h, 0, 0, w, h); x.restore();
    x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    A.refl[id] = c;
    const s = mk(Math.round(w / 2), Math.round(im.height / 2)); s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); A.sheen[id] = s;
  }
}

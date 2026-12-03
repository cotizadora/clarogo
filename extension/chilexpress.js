// Sucursales Chilexpress para el despacho de ClaroGo!
// Solo actúa si el ejecutivo lo pidió desde ClaroGo! en los últimos 5 minutos:
// 1. Elige la comuna del cliente en la página oficial de sucursales de Chilexpress (lo mismo que haría el ejecutivo).
// 2. Lee las sucursales que la página muestra: tipo, nombre, dirección, horario de cada día y tamaño máximo.
// 3. Las devuelve a ClaroGo!, que las guarda por comuna y las muestra en la zona de despacho.
(async () => {
  const leer = async () => (await chrome.storage.local.get('cx_pedido')).cx_pedido;
  const p = await leer();
  if (!p || p.hecho || Date.now() - p.ts > 5 * 60000) return;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const t = s => String(s || '').replace(/\s+/g, ' ').trim();
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  // Comunas que Chilexpress escribe distinto
  const ALIAS = { SANTIAGO: 'SANTIAGO CENTRO', AISEN: 'PUERTO AYSEN', COIHAIQUE: 'COYHAIQUE', LLAILLAY: 'LLAY LLAY', TILTIL: 'TIL TIL', CALERA: 'LA CALERA', MOSTAZAL: 'SAN FRANCISCO DE MOSTAZAL', PAIGUANO: 'PAIHUANO', CISNES: 'PUERTO CISNES', 'PUERTO SAAVEDRA': 'SAAVEDRA', NATALES: 'NATALES' };
  const devolver = async (res) => {
    await chrome.storage.local.set({ cx_res: Object.assign({ id: p.id, comuna: p.comuna, ts: Date.now() }, res), cx_pedido: Object.assign({}, p, { hecho: true }) });
  };
  let caja = null;
  const aviso = (texto, color) => {
    if (!caja) { caja = document.createElement('div'); caja.title = 'Clic para cerrar'; caja.onclick = () => caja.remove(); document.documentElement.appendChild(caja); }
    caja.style.cssText = 'position:fixed;top:14px;right:14px;z-index:2147483647;max-width:340px;padding:12px 16px;border-radius:12px;font:15px/1.4 "Segoe UI",system-ui,sans-serif;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);white-space:pre-line;cursor:pointer';
    caja.textContent = texto; caja.style.background = color;
  };
  aviso(`GoExt: buscando sucursales Chilexpress en ${p.comuna}…`, '#1a56b8');

  // Paso 1: el campo de comuna y su lista
  let campo = null;
  for (let i = 0; i < 40 && !campo; i++) { campo = document.querySelector('input.mat-autocomplete-trigger'); if (!campo) await esperar(500); }
  if (!campo) { aviso('GoExt: no encontré el campo de comuna en Chilexpress. Búscala a mano.', '#555'); return devolver({ error: 'No encontré el campo de comuna en la página de Chilexpress.' }); }
  let opciones = [];
  for (let i = 0; i < 20 && !opciones.length; i++) {
    campo.focus(); campo.dispatchEvent(new Event('focusin', { bubbles: true })); campo.dispatchEvent(new Event('input', { bubbles: true })); campo.click();
    await esperar(500);
    opciones = [...document.querySelectorAll('mat-option')];
  }
  const buscada = norm(p.comuna), alias = ALIAS[buscada] || '';
  const op = opciones.find(o => norm(o.textContent) === buscada) || (alias && opciones.find(o => norm(o.textContent) === alias))
    || opciones.find(o => buscada.length > 4 && (norm(o.textContent).includes(buscada) || buscada.includes(norm(o.textContent))));
  if (!op) { aviso(`GoExt: Chilexpress no tiene la comuna "${p.comuna}" en su lista.`, '#555'); return devolver({ error: `Chilexpress no tiene la comuna "${p.comuna}" en su lista.`, lista: [] }); }
  const comunaCx = t(op.textContent);
  op.click();

  // Paso 2: esperar las sucursales
  let cards = [];
  for (let i = 0; i < 40; i++) {
    await esperar(500);
    cards = [...document.querySelectorAll('label.card.card-button')];
    if (cards.length && cards[0].querySelector('.card-header .h6')) break;
  }
  if (!cards.length) { aviso(`GoExt: Chilexpress no mostró sucursales en ${comunaCx}.`, '#555'); return devolver({ comunaCx, lista: [] }); }

  // Paso 3: leer cada sucursal; el horario de cada día se ve al elegir el día (el día elegido vale para todas las tarjetas)
  const DIAS = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];
  const lista = cards.map(c => ({
    id: c.id,
    tipo: t(c.querySelector('.badge') && c.querySelector('.badge').textContent),
    nombre: t(c.querySelector('.card-header .h6') && c.querySelector('.card-header .h6').textContent),
    dir: t(c.querySelector('.card-header .small') && c.querySelector('.card-header .small').textContent).replace(/\.$/, ''),
    limite: t(c.querySelector('.horario.small') && c.querySelector('.horario.small').textContent).replace(/^Esta sucursal permite\s*/i, ''),
    entrega: [...c.querySelectorAll('.servicios li.enabled')].some(l => /^Entrega de encomiendas$/i.test(t(l.textContent))),
    horario: {}
  }));
  const visible = c => { const d = [...c.querySelectorAll('.dia_detalle > div')].find(x => x.style.display !== 'none'); return d || null; };
  for (const d of DIAS) {
    const boton = [...cards[0].querySelectorAll('.calendario .dia')].find(x => t(x.textContent) === d);
    if (!boton) continue;
    boton.click(); await esperar(150);
    cards.forEach((c, i) => {
      const v = visible(c); if (!v) return;
      const h = t(v.querySelector('.horario') && v.querySelector('.horario').textContent);
      const rec = t(v.querySelector('.recogida') && v.querySelector('.recogida').textContent);
      lista[i].horario[d] = h ? h.replace(/\s*hrs\.?$/i, '') : (t(v.textContent).match(/cerrad/i) ? 'Cerrado' : '');
      if (rec && !lista[i].recogida) lista[i].recogida = rec;
    });
  }
  await devolver({ comunaCx, lista: lista.filter(s => s.nombre).slice(0, 80) });
  aviso(`GoExt: ${lista.length} sucursales Chilexpress de ${comunaCx} enviadas a ClaroGo!.`, '#15803d');
  setTimeout(() => { if (caja) caja.remove(); }, 6000);
})();

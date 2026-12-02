// GoExt: reloj del estado de Genesys. Tarjeta blanca, abajo a la izquierda por defecto, que se puede arrastrar
// (recuerda dónde se dejó en cada página: ClaroGo!, Genesys y el Front). Muestra el estado, el tiempo que lleva en él
// y desde qué hora; con 📊 despliega la estadística del día (tiempo total en cada estado).
// El estado lo lee estado.js en Genesys (genesys_estado) y suma el día en genesys_dia. Si Genesys se cierra, desaparece.
(() => {
  // Una sola vez por versión; si quedó la tarjeta de una versión anterior, se reemplaza
  const V = chrome.runtime.getManifest().version;
  if (window.top !== window || window.__goextReloj === V) return; window.__goextReloj = V;
  const vieja = document.getElementById('goext-reloj'); if (vieja) vieja.remove();
  const CLAVE_POS = 'reloj_pos_' + location.host;
  const host = document.createElement('div'); host.id = 'goext-reloj';
  host.style.cssText = 'position:fixed;left:18px;bottom:78px;z-index:2147483600;display:none;touch-action:none';
  const r = host.attachShadow({ mode: 'open' });
  r.innerHTML = `<style>
    .c{width:270px;background:#fff;color:#1f2430;border-radius:18px;font:600 13px/1.3 "Segoe UI",system-ui,sans-serif;
      box-shadow:0 12px 30px rgba(15,23,42,.22),0 0 0 1px rgba(15,23,42,.08);overflow:hidden;cursor:grab;user-select:none}
    .c.arr{cursor:grabbing;box-shadow:0 18px 40px rgba(15,23,42,.3),0 0 0 2px #e3000f}
    .barra{height:6px;background:#9ca3af}
    .cab{display:flex;align-items:center;gap:10px;padding:12px 14px 4px}
    .p{width:14px;height:14px;border-radius:50%;background:#9ca3af;box-shadow:0 0 0 4px rgba(0,0,0,.06);flex-shrink:0}
    .e{font-size:18px;font-weight:800;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .b{border:0;background:#f1f3f7;border-radius:10px;width:34px;height:30px;font-size:16px;cursor:pointer}
    .b:hover{background:#e5e8ef}
    .t{font-variant-numeric:tabular-nums;font-size:40px;font-weight:800;letter-spacing:.01em;padding:0 14px;line-height:1.1}
    .d{padding:2px 14px 12px;color:#5a6070;font-size:13px}
    .st{border-top:1px solid #eef0f4;padding:10px 14px 12px;display:none}
    .st.ver{display:block}
    .st h4{margin:0 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#8a90a0}
    .fila{display:grid;grid-template-columns:1fr auto;gap:2px 8px;margin-bottom:7px}
    .fila b{font-weight:700;font-size:13px}.fila span{font-variant-numeric:tabular-nums;font-weight:800}
    .fila i{grid-column:1/-1;height:6px;border-radius:4px;background:#eef0f4;overflow:hidden}
    .fila i em{display:block;height:100%;border-radius:4px}
    .tot{display:flex;justify-content:space-between;border-top:1px dashed #e3e6ec;padding-top:7px;margin-top:4px;font-weight:800}
    .ayuda{color:#9aa0ae;font-size:11px;margin-top:6px}
  </style><div class="c" title="Estado de Genesys (GoExt). Arrástrala para moverla."><div class="barra"></div>
    <div class="cab"><span class="p"></span><span class="e"></span><button class="b" data-st title="Estadística del día">📊</button></div>
    <div class="t"></div><div class="d"></div>
    <div class="st"><h4>Hoy en Genesys</h4><div class="lista"></div><div class="ayuda">Se reinicia cada día a medianoche.</div></div></div>`;
  const colores = [[/descanso|break|comida|colaci|almuerzo|meal/i, '#f59e0b'], [/disponible|available/i, '#22c55e'], [/en (la )?cola|\bcola\b|queue/i, '#3b82f6'], [/ocupad|busy|reuni|capacita/i, '#ef4444'], [/ausente|away|desconect|offline|inactiv/i, '#9ca3af']];
  const color = e => (colores.find(([re]) => re.test(e)) || [0, '#9ca3af'])[1];
  const dos = n => String(n).padStart(2, '0');
  const reloj = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + dos(m) : m) + ':' + dos(s % 60); };
  const largo = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? `${h} h ${dos(m % 60)} min` : `${m} min`; };
  let estado = null, dia = null, verSt = false;
  const pinta = () => {
    if (!estado || !estado.estado) { host.style.display = 'none'; return; }
    if (!host.isConnected) document.documentElement.appendChild(host);
    host.style.display = '';
    const c = color(estado.estado), ini = new Date(estado.desde);
    r.querySelector('.barra').style.background = c; r.querySelector('.p').style.background = c;
    r.querySelector('.e').textContent = estado.estado;
    r.querySelector('.t').textContent = reloj(Date.now() - estado.desde);
    r.querySelector('.d').textContent = `desde las ${dos(ini.getHours())}:${dos(ini.getMinutes())}${estado.exacto ? '' : ' (aprox.)'}`;
    const st = r.querySelector('.st'); st.classList.toggle('ver', verSt);
    if (verSt) {
      // Totales del día + lo que va del estado actual desde la última marca
      const tot = Object.assign({}, dia && dia.tot || {});
      if (dia && dia.marca && dia.marca.estado) { const dt = Date.now() - dia.marca.t; if (dt > 0 && dt < 5 * 60000) tot[dia.marca.estado] = (tot[dia.marca.estado] || 0) + dt; }
      const filas = Object.entries(tot).filter(([, v]) => v >= 1000).sort((a, b) => b[1] - a[1]), suma = filas.reduce((s, [, v]) => s + v, 0) || 1;
      r.querySelector('.lista').innerHTML = (filas.length ? filas.map(([e, v]) => `<div class="fila"><b>${e.replace(/[<>&]/g, '')}</b><span>${largo(v)} · ${Math.round(v * 100 / suma)}%</span><i><em style="width:${(v * 100 / suma).toFixed(1)}%;background:${color(e)}"></em></i></div>`).join('')
        + `<div class="tot"><span>Total del día</span><span>${largo(suma)}</span></div>` : '<div class="ayuda">Todavía no hay tiempo registrado hoy.</div>');
    }
  };
  // Arrastrar: se mueve con el mouse y la posición queda guardada para esta página
  const c = r.querySelector('.c');
  let arr = null;
  c.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const b = host.getBoundingClientRect(); arr = { dx: e.clientX - b.left, dy: e.clientY - b.top, id: e.pointerId };
    c.setPointerCapture(e.pointerId); c.classList.add('arr'); e.preventDefault();
  });
  c.addEventListener('pointermove', e => {
    if (!arr) return;
    const w = host.offsetWidth, h = host.offsetHeight;
    const x = Math.max(0, Math.min(innerWidth - w, e.clientX - arr.dx)), y = Math.max(0, Math.min(innerHeight - h, e.clientY - arr.dy));
    host.style.left = x + 'px'; host.style.top = y + 'px'; host.style.bottom = 'auto';
  });
  const soltar = () => {
    if (!arr) return; arr = null; c.classList.remove('arr');
    try { chrome.storage.local.set({ [CLAVE_POS]: { x: parseFloat(host.style.left), y: parseFloat(host.style.top) } }); } catch (e) {}
  };
  c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  r.querySelector('[data-st]').addEventListener('click', () => { verSt = !verSt; try { chrome.storage.local.set({ reloj_stats: verSt }); } catch (e) {} pinta(); });
  // Si la ventana se achica, la tarjeta no queda fuera de la pantalla
  addEventListener('resize', () => { if (host.style.top && host.style.top !== 'auto') { host.style.left = Math.min(parseFloat(host.style.left), innerWidth - host.offsetWidth) + 'px'; host.style.top = Math.min(parseFloat(host.style.top), innerHeight - host.offsetHeight) + 'px'; } });
  const cargar = async () => {
    try {
      const o = await chrome.storage.local.get(['genesys_estado', 'genesys_dia', 'reloj_stats', CLAVE_POS]);
      estado = o.genesys_estado || null; dia = o.genesys_dia || null; verSt = !!o.reloj_stats;
      const p = o[CLAVE_POS]; if (p && isFinite(p.x) && isFinite(p.y)) { host.style.left = Math.min(p.x, innerWidth - 280) + 'px'; host.style.top = Math.min(p.y, innerHeight - 120) + 'px'; host.style.bottom = 'auto'; }
    } catch (e) { estado = null; }
    pinta();
  };
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area !== 'local') return;
    if (ch.genesys_estado) estado = ch.genesys_estado.newValue || null;
    if (ch.genesys_dia) dia = ch.genesys_dia.newValue || null;
    if (ch.reloj_stats) verSt = !!ch.reloj_stats.newValue;
    pinta();
  });
  setInterval(pinta, 1000);
  cargar();
})();

// GoExt: reloj del estado de Genesys. Solo en la pestaña de Genesys. Tarjeta blanca, por defecto a la izquierda
// (bajo la lista de conversaciones), desplegada con la estadística del día y los botones para cambiar de estado.
// Se puede arrastrar (desde cualquier parte) y agrandar o achicar desde la esquina de abajo a la derecha,
// manteniendo las proporciones. Recuerda posición y tamaño.
(() => {
  const V = chrome.runtime.getManifest().version;
  if (window.top !== window || window.__goextReloj === V) return; window.__goextReloj = V;
  // Las cápsulas de versiones anteriores (que pueden quedar vivas en la pestaña hasta recargarla) se esconden
  const oculta = document.createElement('style'); oculta.textContent = '#goext-reloj{display:none !important}'; document.documentElement.appendChild(oculta);
  document.querySelectorAll('#goext-reloj, #goext-reloj2').forEach(x => x.remove());
  const host = document.createElement('div'); host.id = 'goext-reloj2';
  host.style.cssText = 'position:fixed;left:8px;top:265px;z-index:2147483600;display:none;touch-action:none';
  const r = host.attachShadow({ mode: 'open' });
  r.innerHTML = `<style>
    .c{position:relative;width:250px;background:#fff;color:#1f2430;border-radius:16px;font:600 12px/1.3 "Segoe UI",system-ui,sans-serif;
      box-shadow:0 12px 30px rgba(15,23,42,.22),0 0 0 1px rgba(15,23,42,.08);overflow:hidden;cursor:grab;user-select:none}
    .c.arr{cursor:grabbing;box-shadow:0 18px 40px rgba(15,23,42,.3),0 0 0 2px #e3000f}
    .barra{height:6px;background:#9ca3af}
    .cab{display:flex;align-items:center;gap:8px;padding:10px 12px 2px}
    .p{width:13px;height:13px;border-radius:50%;background:#9ca3af;box-shadow:0 0 0 4px rgba(0,0,0,.06);flex-shrink:0}
    .e{font-size:16px;font-weight:800;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .b{border:0;background:#f1f3f7;border-radius:9px;width:30px;height:26px;font-size:14px;cursor:pointer}
    .b:hover{background:#e5e8ef}
    .t{font-variant-numeric:tabular-nums;font-size:30px;font-weight:800;padding:0 12px;line-height:1.1}
    .d{padding:1px 12px 8px;color:#5a6070;font-size:12px}
    .sec{border-top:1px solid #eef0f4;padding:6px 12px 8px}
    .sec h4{margin:0 0 6px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#8a90a0}
    .est{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}
    .est button{display:flex;align-items:center;gap:4px;border:1.5px solid #e3e6ec;background:#fff;border-radius:999px;padding:4px 6px;font:700 10.5px "Segoe UI",system-ui,sans-serif;color:#1f2430;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .est button i{width:8px;height:8px;border-radius:50%;flex-shrink:0}
    .est button:hover{border-color:#c5cad4;background:#f7f8fa}
    .est button.on{border-color:currentColor;background:#f3f6ff}
    .est button.cola{grid-column:1/-1;justify-content:center}
    .msg{min-height:1em;margin-top:5px;font-size:11px;color:#8a6100}
    .fila{display:grid;grid-template-columns:1fr auto;gap:1px 8px;margin-bottom:4px}
    .fila b{font-weight:700}.fila span{font-variant-numeric:tabular-nums;font-weight:800}
    .fila i{grid-column:1/-1;height:5px;border-radius:4px;background:#eef0f4;overflow:hidden}
    .fila i em{display:block;height:100%;border-radius:4px}
    .tot{display:flex;justify-content:space-between;border-top:1px dashed #e3e6ec;padding-top:6px;margin-top:3px;font-weight:800}
    .ayuda{color:#9aa0ae;font-size:10.5px;margin-top:5px}
    .st.oculta{display:none}
    .tam{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;
      background:linear-gradient(135deg,transparent 50%,#c5cad4 50%,#c5cad4 58%,transparent 58%,transparent 68%,#c5cad4 68%,#c5cad4 76%,transparent 76%)}
  </style><div class="c" title="Estado de Genesys (GoExt). Arrástrala para moverla; agrándala o achícala desde la esquina de abajo a la derecha.">
    <div class="barra"></div>
    <div class="cab"><span class="p"></span><span class="e"></span><button class="b" data-reiniciar title="Reiniciar el contador: vuelve a leer tu estado real en Genesys y el tiempo parte de cero">↺</button><button class="b" data-st title="Mostrar u ocultar la estadística del día">📊</button><button class="b" data-cerrar title="Cerrar el reloj (queda una pastilla chica para volver a abrirlo)">×</button></div>
    <div class="t"></div><div class="d"></div>
    <div class="sec"><h4>Cambiar estado</h4><div class="est"></div><div class="msg"></div></div>
    <div class="sec st"><h4>Hoy en Genesys</h4><div class="lista"></div><div class="ayuda">Se reinicia cada día a medianoche.</div></div>
    <div class="tam" title="Agrandar o achicar"></div></div>
    <button class="mini" data-abrir title="Abrir el reloj de tu estado de Genesys"><span class="p"></span><span class="mt"></span></button>`;
  // Reloj cerrado: solo una pastilla chica con el color del estado y el tiempo; un clic lo vuelve a abrir
  r.querySelector('style').textContent += `
    .mini{display:none;align-items:center;gap:6px;border:0;border-radius:999px;background:#fff;padding:6px 12px 6px 9px;cursor:pointer;
      font:800 13px "Segoe UI",system-ui,sans-serif;color:#1f2430;box-shadow:0 6px 18px rgba(15,23,42,.22),0 0 0 1px rgba(15,23,42,.08);font-variant-numeric:tabular-nums}
    .mini .p{width:10px;height:10px}
    :host(.cerrado) .c{display:none} :host(.cerrado) .mini{display:flex}`;
  const colores = [[/descanso|break|comida|colaci|almuerzo|meal/i, '#f59e0b'], [/disponible|available/i, '#22c55e'], [/en (la )?cola|\bcola\b|queue/i, '#3b82f6'], [/ocupad|busy|reuni|capacita/i, '#ef4444'], [/ausente|away|desconect|offline|inactiv/i, '#9ca3af']];
  const color = e => (colores.find(([re]) => re.test(e)) || [0, '#9ca3af'])[1];
  const dos = n => String(n).padStart(2, '0');
  const reloj = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + dos(m) : m) + ':' + dos(s % 60); };
  const largo = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? `${h} h ${dos(m % 60)} min` : `${m} min`; };
  const sinHtml = s => String(s).replace(/[<>&"]/g, '');
  const ESTADOS_BASE = ['Disponible', 'Ocupado', 'Ausente', 'Descanso', 'Comida', 'Reunión', 'Capacitación'];
  // activo: interruptor "Reloj y botones en Genesys" de GoExt (apagado por defecto)
  let estado = null, dia = null, verSt = true, escala = 1, presencias = null, pintadoEst = '', cerrado = false, activo = false;
  const c = r.querySelector('.c');
  const vivo = () => { try { return !!chrome.runtime.id; } catch (e) { return false; } };
  const pinta = () => {
    // GoExt se actualizó o se desactivó: esta copia se retira (la nueva dibuja la suya)
    if (!vivo()) { clearInterval(intervalo); host.remove(); return; }
    if (!activo || !estado || !estado.estado) { host.style.display = 'none'; return; }
    if (!host.isConnected) document.documentElement.appendChild(host);
    host.style.display = ''; c.style.zoom = escala;
    const col = color(estado.estado), ini = new Date(estado.desde);
    r.querySelector('.barra').style.background = col; r.querySelector('.p').style.background = col;
    host.classList.toggle('cerrado', cerrado); r.querySelector('.mini .p').style.background = col; r.querySelector('.mt').textContent = reloj(Date.now() - estado.desde);
    r.querySelector('.e').textContent = estado.estado;
    r.querySelector('.t').textContent = reloj(Date.now() - estado.desde);
    r.querySelector('.d').textContent = `desde las ${dos(ini.getHours())}:${dos(ini.getMinutes())}${estado.exacto ? '' : ' (aprox.)'}`;
    // Botones de estado (los que tiene Genesys, aprendidos la primera vez que se abre su lista)
    const lista = (presencias && presencias.length ? presencias : ESTADOS_BASE).filter(e => !/\bcola\b|queue/i.test(e)), cola = window.__goextEnCola ? window.__goextEnCola() : null;
    const clave = lista.join('|') + '|' + estado.estado + '|' + cola + '|' + !!estado.desc;
    if (clave !== pintadoEst) {
      pintadoEst = clave;
      // Sin sesión en Genesys no hay estados que cambiar: se avisa en su lugar
      if (estado.desc) r.querySelector('.est').innerHTML = `<div class="ayuda" style="grid-column:1/-1">Cerraste sesión en Genesys. Entre las 12:00 y las 17:00 se cuenta como Colación. Al volver a entrar, el reloj sigue con tu estado real.</div>`;
      else r.querySelector('.est').innerHTML = lista.map(e => `<button data-e="${sinHtml(e)}" title="Cambiar a ${sinHtml(e)}" class="${e.toLowerCase() === estado.estado.toLowerCase() ? 'on' : ''}" style="color:${color(e)}"><i style="background:${color(e)}"></i><span style="color:#1f2430">${sinHtml(e)}</span></button>`).join('')
        + (cola == null ? '' : `<button class="cola" data-cola style="color:#3b82f6"><i style="background:#3b82f6"></i><span style="color:#1f2430">${cola ? 'Salir de la cola' : 'Entrar a la cola'}</span></button>`);
    }
    r.querySelector('.st').classList.toggle('oculta', !verSt);
    if (verSt) {
      const tot = Object.assign({}, dia && dia.tot || {});
      if (dia && dia.marca && dia.marca.estado) { const dt = Date.now() - dia.marca.t; if (dt > 0 && dt < 5 * 60000) tot[dia.marca.estado] = (tot[dia.marca.estado] || 0) + dt; }
      const filas = Object.entries(tot).filter(([, v]) => v >= 1000).sort((a, b) => b[1] - a[1]), suma = filas.reduce((s, [, v]) => s + v, 0) || 1;
      r.querySelector('.lista').innerHTML = filas.length ? filas.map(([e, v]) => `<div class="fila"><b>${sinHtml(e)}</b><span>${largo(v)} · ${Math.round(v * 100 / suma)}%</span><i><em style="width:${(v * 100 / suma).toFixed(1)}%;background:${color(e)}"></em></i></div>`).join('')
        + `<div class="tot"><span>Total del día</span><span>${largo(suma)}</span></div>` : '<div class="ayuda">Todavía no hay tiempo registrado hoy.</div>';
    }
    // Siempre dentro de la pantalla: si se sale por abajo o por la derecha, se reacomoda sola (sin moverla al arrastrar)
    if (!arr) {
      const b = host.getBoundingClientRect();
      if (b.bottom > innerHeight - 6) host.style.top = Math.max(6, innerHeight - b.height - 6) + 'px';
      if (b.right > innerWidth - 6) host.style.left = Math.max(6, innerWidth - b.width - 6) + 'px';
    }
  };
  // Cambiar de estado desde la tarjeta: GoExt hace los clics en el menú de Genesys
  const msg = t => { r.querySelector('.msg').textContent = t || ''; };
  r.querySelector('.est').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (!window.__goextCambiarEstado) return msg('Recarga Genesys (F5) para usar esta función.');
    r.querySelectorAll('.est button').forEach(x => x.disabled = true); msg(b.dataset.cola != null ? 'Cambiando la cola…' : `Cambiando a ${b.dataset.e}…`);
    const res = b.dataset.cola != null ? await window.__goextCambiarCola() : await window.__goextCambiarEstado(b.dataset.e);
    r.querySelectorAll('.est button').forEach(x => x.disabled = false); pintadoEst = '';
    // Siempre se informa el estado que Genesys tiene de verdad después del cambio
    const real = document.getElementById('user-settings-button'), et = real ? (real.getAttribute('aria-label') || '').split(', ').pop() : '';
    msg(res === true ? (et ? `Genesys confirma: ${et}.` : '') : res + (et ? ` Estado real en Genesys: ${et}.` : '')); pinta();
  });
  r.querySelector('[data-reiniciar]').addEventListener('click', async () => {
    if (!window.__goextReiniciar) return msg('Recarga Genesys (F5) para usar esta función.');
    const res = await window.__goextReiniciar(); pintadoEst = '';
    msg(res === true ? 'Contador reiniciado con tu estado real de Genesys.' : res);
  });
  // Arrastrar (desde cualquier parte que no sea un botón) y cambiar el tamaño (desde la esquina)
  let arr = null;
  c.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const b = host.getBoundingClientRect(), tam = e.target.classList.contains('tam');
    arr = tam ? { tam: true, x0: e.clientX, w0: b.width, e0: escala } : { dx: e.clientX - b.left, dy: e.clientY - b.top };
    c.setPointerCapture(e.pointerId); c.classList.add('arr'); e.preventDefault();
  });
  c.addEventListener('pointermove', e => {
    if (!arr) return;
    if (arr.tam) { escala = Math.max(.7, Math.min(1.8, arr.e0 * (arr.w0 + (e.clientX - arr.x0)) / arr.w0)); c.style.zoom = escala; return; }
    const w = host.offsetWidth, h = host.offsetHeight;
    host.style.left = Math.max(0, Math.min(innerWidth - w, e.clientX - arr.dx)) + 'px';
    host.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - arr.dy)) + 'px';
  });
  const soltar = () => {
    if (!arr) return; arr = null; c.classList.remove('arr');
    try { chrome.storage.local.set({ reloj_pos: { x: parseFloat(host.style.left), y: parseFloat(host.style.top) }, reloj_escala: escala }); } catch (e) {}
  };
  c.addEventListener('pointerup', soltar); c.addEventListener('pointercancel', soltar);
  r.querySelector('[data-cerrar]').addEventListener('click', () => { cerrado = true; try { chrome.storage.local.set({ reloj_cerrado: true }); } catch (e) {} pinta(); });
  r.querySelector('[data-abrir]').addEventListener('click', () => { cerrado = false; try { chrome.storage.local.set({ reloj_cerrado: false }); } catch (e) {} pinta(); });
  r.querySelector('[data-st]').addEventListener('click', () => { verSt = !verSt; try { chrome.storage.local.set({ reloj_stats: verSt }); } catch (e) {} pinta(); });
  const cargar = async () => {
    try {
      const o = await chrome.storage.local.get(['genesys_estado', 'genesys_dia', 'reloj_stats', 'reloj_pos', 'reloj_escala', 'genesys_presencias', 'reloj_cerrado', 'op_genesys']);
      cerrado = o.reloj_cerrado === true; activo = o.op_genesys === true;
      estado = o.genesys_estado || null; dia = o.genesys_dia || null; verSt = o.reloj_stats !== false; escala = +o.reloj_escala || 1; presencias = o.genesys_presencias || null;
      const p = o.reloj_pos; if (p && isFinite(p.x) && isFinite(p.y)) { host.style.left = Math.max(0, Math.min(p.x, innerWidth - 120)) + 'px'; host.style.top = Math.max(0, Math.min(p.y, innerHeight - 60)) + 'px'; }
    } catch (e) { estado = null; }
    pinta();
  };
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area !== 'local' || !vivo()) return;
    if (ch.genesys_estado) estado = ch.genesys_estado.newValue || null;
    if (ch.genesys_dia) dia = ch.genesys_dia.newValue || null;
    if (ch.reloj_stats) verSt = ch.reloj_stats.newValue !== false;
    if (ch.genesys_presencias) presencias = ch.genesys_presencias.newValue || null;
    if (ch.reloj_cerrado) cerrado = ch.reloj_cerrado.newValue === true;
    if (ch.op_genesys) activo = ch.op_genesys.newValue === true;
    pinta();
  });
  const intervalo = setInterval(pinta, 1000);
  cargar();
})();

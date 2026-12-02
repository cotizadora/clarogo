// GoExt: lee el estado de Genesys (Disponible, Ocupado, Descanso, Colación, etc.) y desde cuándo está en él.
// Corre solo en la página principal de Genesys. Solo lee: no cambia nada.
// El estado sale del botón del perfil (arriba a la derecha), cuya etiqueta termina en ", <estado>".
// Si el ejecutivo abre su panel de perfil, se toma el tiempo que muestra Genesys ("1m 16s") para ajustar la hora de inicio.
(() => {
  // Una sola vez por versión (al actualizarse, GoExt lo vuelve a cargar en las pestañas abiertas)
  const V = chrome.runtime.getManifest().version;
  if (window.top !== window || window.__goextEstado === V) return; window.__goextEstado = V;
  const leerEstado = () => {
    const b = document.getElementById('user-settings-button');
    const a = b && b.getAttribute('aria-label') || '';
    const i = a.lastIndexOf(', ');
    return i > 0 ? a.slice(i + 2).trim() : '';
  };
  // Tiempo que muestra el panel abierto, justo debajo del nombre del estado ("1m 16s", "2h 5m", "45s")
  const leerDuracion = estado => {
    const todos = []; const walk = r => r.querySelectorAll('*').forEach(e => { todos.push(e); if (e.shadowRoot) walk(e.shadowRoot); }); walk(document);
    const re = /^(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?$/;
    for (const e of todos) {
      if (e.children.length || (e.textContent || '').trim() !== estado || !e.getClientRects().length) continue;
      const cont = e.parentElement && e.parentElement.parentElement; if (!cont) continue;
      for (const x of cont.querySelectorAll('*')) {
        const t = (x.textContent || '').trim(); if (x.children.length || !t || t === estado) continue;
        const m = t.match(re); if (m && (m[1] || m[2] || m[3])) return ((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000;
      }
    }
    return null;
  };
  // Sesión cerrada: Genesys muestra su página para iniciar sesión (sin el botón del perfil).
  // Si la desconexión empieza entre las 12:00 y las 17:00 es la colación; fuera de ese horario queda "Desconectado".
  const sinSesion = () => !document.getElementById('user-settings-button') && (/^login\./i.test(location.hostname) || !!document.querySelector('input[type="password"]'));
  const desconexion = () => { const h = new Date().getHours(); return h >= 12 && h < 17 ? 'Colación' : 'Desconectado'; };
  let actual = '';
  const revisar = async () => {
    let estado = leerEstado(), desc = false;
    if (!estado) { if (!sinSesion()) return; desc = true; }
    let o = {}; try { o = await chrome.storage.local.get(['genesys_estado', 'genesys_dia']); } catch (e) { return; }
    const g = o.genesys_estado;
    // Mientras siga desconectado se mantiene el nombre con que empezó (una colación que pasa de las 17:00 sigue siendo colación)
    if (desc) estado = g && g.desc ? g.estado : desconexion();
    // Estadística del día: se suma al estado actual el tiempo desde la última marca (compartida por todas las pestañas,
    // así no se cuenta doble). Si pasaron más de 5 minutos sin marca (computador suspendido), ese tramo no se cuenta.
    const ahora = Date.now(), f = new Date(), hoy = `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`;
    let dia = o.genesys_dia && o.genesys_dia.fecha === hoy ? o.genesys_dia : { fecha: hoy, tot: {}, marca: null };
    const m = dia.marca, cambio = !m || m.estado !== estado;
    if (cambio || ahora - (m ? m.t : 0) >= 10000) {   // se suma y se guarda al cambiar de estado o cada 10 segundos
      if (m && m.estado) { const dt = ahora - m.t; if (dt > 0 && dt < 5 * 60000) dia.tot[m.estado] = (dia.tot[m.estado] || 0) + dt; }
      dia.marca = { estado, t: ahora };
      try { await chrome.storage.local.set({ genesys_dia: dia }); } catch (e) {}
    }
    // Mismo estado: sigue contando. Estado nuevo: empieza ahora; es exacto si GoExt vio el cambio en vivo
    // (ya estaba mirando el estado anterior); si recién se abrió Genesys, es aproximado hasta abrir el panel del perfil
    let desde = Date.now(), exacto = !!actual || desc;
    if (g && g.estado === estado && !!g.desc === desc) { desde = g.desde; exacto = !!g.exacto; }
    // Solo con el panel del perfil abierto se busca el tiempo (así no se recorre Genesys entero cada 2 segundos)
    const b = document.getElementById('user-settings-button');
    const dur = b && b.getAttribute('aria-expanded') === 'true' ? leerDuracion(estado) : null;
    if (dur != null) { desde = Date.now() - dur; exacto = true; }
    if (estado !== actual || !g || g.estado !== estado || !!g.desc !== desc || Math.abs((g.desde || 0) - desde) > 5000) {
      actual = estado;
      try { await chrome.storage.local.set({ genesys_estado: { estado, desde, exacto, desc, ts: Date.now() } }); } catch (e) {}
    }
  };
  // Reiniciar el contador (botón ↺ de la tarjeta): vuelve a leer el estado real de Genesys y el tiempo parte de cero.
  // La estadística del día se conserva: el tramo ya contado queda sumado y desde ahora se cuenta al estado real.
  window.__goextReiniciar = async () => {
    let estado = leerEstado(), desc = false;
    if (!estado) { if (!sinSesion()) return 'No pude leer tu estado en Genesys. Espera que cargue y vuelve a intentarlo.'; estado = desconexion(); desc = true; }
    const ahora = Date.now(), f = new Date(), hoy = `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`;
    let o = {}; try { o = await chrome.storage.local.get('genesys_dia'); } catch (e) { return 'GoExt no respondió. Recarga Genesys (F5).'; }
    const dia = o.genesys_dia && o.genesys_dia.fecha === hoy ? o.genesys_dia : { fecha: hoy, tot: {}, marca: null };
    const m = dia.marca; if (m && m.estado) { const dt = ahora - m.t; if (dt > 0 && dt < 5 * 60000) dia.tot[m.estado] = (dia.tot[m.estado] || 0) + dt; }
    dia.marca = { estado, t: ahora }; actual = estado;
    try { await chrome.storage.local.set({ genesys_dia: dia, genesys_estado: { estado, desde: ahora, exacto: true, desc, ts: ahora } }); } catch (e) {}
    return true;
  };
  // ── Cambiar el estado desde la tarjeta del reloj (reloj.js): GoExt hace los mismos clics que el ejecutivo ──
  // Abre el panel del perfil, toca el estado actual (abre la lista de estados), elige el pedido y cierra el panel.
  // La primera vez que se abre la lista, guarda los estados que tiene Genesys para mostrar esos mismos botones.
  const esperar = ms => new Promise(s => setTimeout(s, ms));
  const todos = () => { const out = []; const walk = r => r.querySelectorAll('*').forEach(e => { out.push(e); if (e.shadowRoot) walk(e.shadowRoot); }); walk(document); return out; };
  const visible = e => !!(e.getClientRects && e.getClientRects().length);
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  // Fuera de la búsqueda: la tarjeta de GoExt y el interruptor de la cola (su texto "En la cola" no es el estado)
  const propio = e => { const h = e.getRootNode && e.getRootNode().host; return (h && /^goext-/.test(h.id || '')) || !!(e.closest && e.closest('#command-bar-queue, .global-queue, .more-options, .queue-toggle-name, #user-settings-button')); };
  const conTexto = t => todos().filter(e => !propio(e) && visible(e) && norm(e.textContent) === norm(t)).sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];
  const clic = el => { const op = el.closest('[role="menuitem"],[role="option"],[role="menuitemradio"],button,gux-list-item,li,a') || el; op.scrollIntoView({ block: 'nearest' }); ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(t => op.dispatchEvent(new MouseEvent(t, { bubbles: true, composed: true }))); op.click(); };
  async function abrirPanel() {
    const b = document.getElementById('user-settings-button'); if (!b) return false;
    if (b.getAttribute('aria-expanded') !== 'true') { b.click(); for (let i = 0; i < 15 && b.getAttribute('aria-expanded') !== 'true'; i++) await esperar(200); }
    return b.getAttribute('aria-expanded') === 'true';
  }
  function cerrarPanel() { const b = document.getElementById('user-settings-button'); if (b && b.getAttribute('aria-expanded') === 'true') b.click(); }
  window.__goextCambiarEstado = async destino => {
    const act = leerEstado(); if (norm(act) === norm(destino)) return true;
    if (!await abrirPanel()) return 'No pude abrir el panel de tu perfil en Genesys.';
    await esperar(400);
    // En el panel, el estado actual (con su flecha) abre la lista de estados
    const fila = act && conTexto(act); if (fila) { clic(fila); await esperar(600); }
    let op = null; for (let i = 0; i < 10 && !op; i++) { op = conTexto(destino); if (!op) await esperar(250); }
    // Se aprenden los estados que muestra Genesys (para los botones de la tarjeta)
    try {
      const cont = op ? op.closest('[role="menu"],[role="listbox"],ul,gux-list,div') : null;
      const lista = cont ? [...new Set([...cont.querySelectorAll('[role="menuitem"],[role="option"],[role="menuitemradio"],gux-list-item,li,button')].map(x => String(x.textContent || '').replace(/\s+/g, ' ').trim()).filter(t => t && t.length <= 28 && !/\d+\s*[hms]\b|perfil|preferencias|cerrar sesi|oficina|detalles|archivos/i.test(t)))] : [];
      if (lista.length >= 3) await chrome.storage.local.set({ genesys_presencias: lista.slice(0, 14) });
    } catch (e) {}
    if (!op) { cerrarPanel(); return `No encontré "${destino}" en la lista de estados de Genesys.`; }
    clic(op); await esperar(900);
    cerrarPanel();
    for (let i = 0; i < 10 && norm(leerEstado()) !== norm(destino); i++) await esperar(300);
    revisar();
    return norm(leerEstado()) === norm(destino) ? true : `Genesys no confirmó el cambio a "${destino}". Revisa tu estado.`;
  };
  // Cola: el interruptor "Fuera de la cola / En la cola" de la barra superior de Genesys
  window.__goextEnCola = () => { const l = document.querySelector('#command-bar-queue .queue-label'); return l ? /en la cola|on queue/i.test(l.textContent) && !/fuera/i.test(l.textContent) : null; };
  window.__goextCambiarCola = async () => {
    const t = document.getElementById('command-bar-queue-toggle'); if (!t) return 'No encontré el interruptor de la cola en Genesys.';
    const antes = window.__goextEnCola();
    const sw = (t.shadowRoot && t.shadowRoot.querySelector('[role="switch"],input,button')) || t; clic(sw);
    for (let i = 0; i < 10 && window.__goextEnCola() === antes; i++) await esperar(300);
    return window.__goextEnCola() !== antes ? true : 'Genesys no cambió la cola. Usa el interruptor de arriba a la derecha.';
  };
  // Al cambiar algo en la página (por ejemplo, el estado) se revisa al tiro; además, cada 2 segundos
  let espera = 0;
  try { new MutationObserver(() => { if (!espera) espera = setTimeout(() => { espera = 0; revisar(); }, 300); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label'] }); } catch (e) {}
  setInterval(revisar, 2000);
  setTimeout(revisar, 800);
})();

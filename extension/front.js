// GoExt en el Front de ventas (fvc-prod.clarovtrcloud.com)
// 1. Evaluar en Front: ClaroGo! deja un pedido (front_pedido) con RUT, nombre, apellido, móvil y correo del cliente.
//    Si la sesión se cerró, se entra con la cuenta guardada; luego se abre "Nueva intención de venta" y se completan los datos.
// 2. Cuentas: al iniciar sesión a mano, GoExt ofrece guardar el RUT y la contraseña del ejecutivo para entrar más rápido.
//    Quedan solo en este computador, dentro de la extensión (nunca pasan a ClaroGo!, a la planilla ni a GitHub).
(() => {
  if (window.top !== window) return;
  const $ = s => document.querySelector(s);
  const visible = el => !!el && el.getClientRects().length > 0;
  const VER = (() => { try { return chrome.runtime.getManifest().version; } catch (e) { return ''; } })();
  const MAX_PEDIDO = 4 * 60000;   // un pedido que no se completó en 4 minutos se descarta

  // ---------- Panel de GoExt dentro del Front ----------
  let host = null, raiz = null;
  function panel(html, segundos) {
    if (!host) {
      host = document.createElement('div'); host.id = 'goext-front';
      host.style.cssText = 'position:fixed;right:22px;bottom:22px;z-index:2147483646';
      raiz = host.attachShadow({ mode: 'open' });
      document.documentElement.appendChild(host);
    }
    raiz.innerHTML = estiloPanel() + `<div class="p"><div class="t"><i>GoExt ${escH(VER)}</i><span>ClaroGo! en el Front</span><button class="x" data-a="cerrar" title="Cerrar">×</button></div>${html}</div>`;
    clearTimeout(panel.t); if (segundos) panel.t = setTimeout(cerrarPanel, segundos * 1000);
  }
  const estiloPanel = () => `<style>
      .p{font:14px/1.4 Segoe UI,Arial,sans-serif;color:#1f2937;background:#fff;border-radius:18px;padding:14px 16px 14px;width:320px;
        box-shadow:0 18px 40px rgba(15,23,42,.25),0 0 0 1px rgba(227,0,15,.15);animation:entra .45s cubic-bezier(.2,.8,.2,1) both}
      @keyframes entra{from{transform:translateY(24px)}to{transform:none}}
      .t{display:flex;align-items:center;gap:8px;font-weight:800;color:#b80010;margin-bottom:6px}
      .t i{font-style:normal;background:#e3000f;color:#fff;border-radius:8px;padding:2px 7px;font-size:12px}
      .x{margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#6b7280}
      p{margin:4px 0 8px}
      button.b{display:block;width:100%;margin:6px 0 0;border:0;border-radius:999px;padding:9px 14px;font:700 14px Segoe UI,Arial;cursor:pointer;color:#fff;background:linear-gradient(180deg,#ff2a37,#d0000d);box-shadow:0 4px 12px rgba(208,0,13,.3)}
      button.b.g{color:#374151;background:#f3f4f6;box-shadow:none}
      .fila{display:flex;gap:6px;align-items:center}.fila button.b{flex:1}
      button.o{border:0;background:none;color:#6b7280;font-size:12px;cursor:pointer;text-decoration:underline;margin-top:6px}
      small{color:#6b7280;display:block;margin-top:8px}
    </style>`;
  // Recuadro aparte para guardar la contraseña: arriba a la izquierda, no lo reemplazan los avisos de avance
  // y se queda hasta que el ejecutivo responda
  let gHost = null, gRaiz = null;
  function panelGuardar(html) {
    if (!gHost) {
      gHost = document.createElement('div'); gHost.id = 'goext-guardar';
      gHost.style.cssText = 'position:fixed;left:22px;top:76px;z-index:2147483647';   // a la izquierda: en el Front ahí no hay campos
      gRaiz = gHost.attachShadow({ mode: 'open' });
      document.documentElement.appendChild(gHost);
    }
    gRaiz.innerHTML = estiloPanel() + `<style>.p{box-shadow:0 18px 40px rgba(15,23,42,.25),0 0 0 2px #ffd21f}</style><div class="p"><div class="t"><i>GoExt ${escH(VER)}</i><span>Guardar contraseña</span><button class="x" data-a="gcerrar" title="Cerrar">×</button></div>${html}</div>`;
    gRaiz.querySelectorAll('[data-a=gcerrar]').forEach(b => b.onclick = cerrarGuardar);
  }
  function cerrarGuardar() { if (gHost) { gHost.remove(); gHost = null; gRaiz = null; } }
  function cerrarPanel() { if (host) { host.remove(); host = null; raiz = null; } }
  const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Escribir en los campos de Angular ----------
  function escribir(el, valor) {
    if (!el) return false;
    el.focus();
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, valor);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Unidentified' }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }
  // Campo del formulario por su etiqueta ("RUT", "Nombre", "Apellido", "Móvil", "Email")
  const sinTilde = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\*/g, '').trim().toLowerCase();
  function campo(etiqueta) {
    const buscada = sinTilde(etiqueta);
    for (const ff of document.querySelectorAll('mat-form-field, .mat-form-field')) {
      const lab = ff.querySelector('mat-label, label');
      const inp = ff.querySelector('input:not([type=hidden])');
      if (lab && inp && sinTilde(lab.textContent).startsWith(buscada)) return inp;
    }
    for (const inp of document.querySelectorAll('input')) if (sinTilde(inp.placeholder).startsWith(buscada)) return inp;
    return null;
  }

  // ---------- Cuentas guardadas ----------
  async function cuentas() { try { return (await chrome.storage.local.get('front_cuentas')).front_cuentas || []; } catch (e) { return []; } }
  async function guardarCuenta(rut, pass) {
    const l = (await cuentas()).filter(c => c.rut !== rut);
    l.unshift({ rut, pass, ts: Date.now() });
    await chrome.storage.local.set({ front_cuentas: l.slice(0, 6) });
  }
  async function olvidarCuenta(rut) { await chrome.storage.local.set({ front_cuentas: (await cuentas()).filter(c => c.rut !== rut) }); }
  async function usada(rut) { const l = await cuentas(); const c = l.find(x => x.rut === rut); if (c) { c.ts = Date.now(); await chrome.storage.local.set({ front_cuentas: [c, ...l.filter(x => x !== c)] }); } }

  function entrarCon(c) {
    const u = $('#loginUser'), p = $('#loginPass'), b = $('#loginBtn');
    if (!u || !p || !b) return false;
    escribir(u, c.rut); escribir(p, c.pass);
    usada(c.rut);
    setTimeout(() => b.click(), 250);
    return true;
  }

  // Lo que se escribió a mano al iniciar sesión, para ofrecer guardarlo cuando la entrada funcione
  // Si el Front recarga la página al entrar, lo tecleado se perdía y nunca aparecía el aviso para guardar.
  // Ahora queda un momento en GoExt (máximo 3 minutos) y se borra apenas se ofrece.
  let tecleado = null, ofrecido = false;
  function capturar() {
    const u = $('#loginUser'), p = $('#loginPass');
    if (u && p && u.value.trim() && p.value) {
      tecleado = { rut: u.value.trim(), pass: p.value };
      try { chrome.storage.local.set({ front_tecleado: Object.assign({ ts: Date.now() }, tecleado) }); } catch (e) {}
    }
  }
  async function recuperarTecleado() {
    if (tecleado) return;
    try {
      const t = (await chrome.storage.local.get('front_tecleado')).front_tecleado;
      if (t && Date.now() - t.ts < 180000) tecleado = { rut: t.rut, pass: t.pass };
      else if (t) chrome.storage.local.remove('front_tecleado');
    } catch (e) {}
  }
  document.addEventListener('input', e => { if (e.target && (e.target.id === 'loginUser' || e.target.id === 'loginPass')) capturar(); }, true);
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#loginBtn')) capturar(); }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#loginBtn')) capturar(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && (e.target.id === 'loginUser' || e.target.id === 'loginPass')) capturar(); }, true);
  document.addEventListener('submit', capturar, true);

  async function ofrecerGuardar() {
    if (!tecleado || ofrecido) return; ofrecido = true;
    const t = tecleado; tecleado = null;
    try { chrome.storage.local.remove('front_tecleado'); } catch (e) {}
    const l = await cuentas(); const ya = l.find(c => c.rut === t.rut);
    if (ya && ya.pass === t.pass) { usada(t.rut); return; }
    panelGuardar(`<p>${ya ? 'Cambiaste la contraseña de' : '¿Quieres que GoExt recuerde la contraseña de'} <b>${escH(t.rut)}</b>${ya ? '. ¿La actualizo para entrar más rápido?' : ' para entrar más rápido al Front cuando se cierre la sesión?'}</p>
      <div class="fila"><button class="b" data-a="guardar">${ya ? 'Actualizar' : 'Sí, guardar'}</button><button class="b g" data-a="gcerrar">Ahora no</button></div>
      <small>Queda guardada solo en este computador, dentro de GoExt. Puedes olvidarla cuando quieras desde la pantalla de inicio de sesión del Front.</small>`);
    gRaiz.querySelector('[data-a=guardar]').onclick = async () => { await guardarCuenta(t.rut, t.pass); panelGuardar('<p>✅ Contraseña guardada. La próxima vez GoExt te deja entrar con un clic.</p>'); setTimeout(cerrarGuardar, 5000); };
  }
  function enganchar() { if (raiz) raiz.querySelectorAll('[data-a=cerrar]').forEach(b => b.onclick = cerrarPanel); }

  // Pantalla de inicio de sesión: botones para entrar con cada cuenta guardada
  let loginPintado = '';
  async function pintarLogin(hayPedido) {
    const l = await cuentas();
    const clave = l.map(c => c.rut).join('|') + '|' + hayPedido;
    if (loginPintado === clave && host) return; loginPintado = clave;
    if (!l.length) {
      panel(`<p>${hayPedido ? 'La sesión del Front se cerró. Entra con tu RUT y contraseña y GoExt seguirá solo con el cliente.' : 'Inicia sesión como siempre.'}</p><small>Después de entrar, GoExt te ofrecerá guardar la contraseña para que la próxima vez sea con un clic.</small>`);
      enganchar(); return;
    }
    panel(`<p>${hayPedido ? 'La sesión del Front se cerró. Entrando para evaluar al cliente…' : 'Entrar al Front con:'}</p>
      ${l.map((c, i) => `<div class="fila"><button class="b" data-i="${i}">Entrar como ${escH(c.rut)}</button></div><button class="o" data-olv="${i}">Olvidar ${escH(c.rut)}</button>`).join('')}`);
    raiz.querySelectorAll('[data-i]').forEach(b => b.onclick = () => entrarCon(l[+b.dataset.i]));
    raiz.querySelectorAll('[data-olv]').forEach(b => b.onclick = async () => { await olvidarCuenta(l[+b.dataset.olv].rut); loginPintado = ''; cerrarPanel(); pintarLogin(hayPedido); });
    enganchar();
  }

  // ---------- Pedido de ClaroGo! ----------
  let pedido = null, pasoMenu = 0, intentosMenu = 0, intentoLogin = 0, fin = false;
  async function leerPedido() {
    try { const o = await chrome.storage.local.get('front_pedido'); pedido = o.front_pedido && Date.now() - o.front_pedido.ts < MAX_PEDIDO ? o.front_pedido : null; } catch (e) { pedido = null; }
    if (pedido && pedido.ts !== leerPedido.ts) { leerPedido.ts = pedido.ts; pasoMenu = 0; intentosMenu = 0; intentoLogin = 0; fin = false; }
  }
  async function terminarPedido() { pedido = null; try { await chrome.storage.local.remove('front_pedido'); } catch (e) {} }


  // ---------- Clic como el de una persona (Angular Material escucha mousedown y click) ----------
  function clic(el) {
    if (!el) return;
    try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
    const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(t => el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, o)));
    el.click();
  }
  const espera = ms => new Promise(s => setTimeout(s, ms));
  // Espera a que el Front termine de cargar (la pantalla de "cargando" bloquea los clics)
  async function sinCarga() {
    for (let i = 0; i < 40; i++) {
      const c = [...document.querySelectorAll('.block-ui-wrapper.active, .block-ui-spinner, mat-spinner, .mat-progress-spinner')].some(visible);
      if (!c) return; await espera(250);
    }
  }

  // Escribe y comprueba que el texto quedó; si el Front lo borró, se escribe letra por letra
  async function poner(etiqueta, valor) {
    if (!valor) return true;
    const el = campo(etiqueta); if (!el) return false;
    const limpio = v => String(v || '').replace(/[^0-9a-zA-Z@]/g, '').toLowerCase();
    const igual = () => limpio(el.value).endsWith(limpio(valor).replace(/^56/, '')) && limpio(el.value).length > 0;
    escribir(el, valor); await espera(150);
    if (igual()) return true;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    el.focus(); set.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true }));
    for (const ch of String(valor)) {
      el.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
      set.call(el, el.value + ch);
      el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' }));
      el.dispatchEvent(new KeyboardEvent('keyup', { key: ch, bubbles: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true })); el.dispatchEvent(new Event('blur', { bubbles: true }));
    await espera(150);
    return igual();
  }

  // ---------- Listas desplegables (Tipo de Cliente y Tipo de Venta) ----------
  // Cómo se reconoce cada opción en la lista del Front (sin tildes y en minúsculas)
  const OPCION = {
    natural: t => /persona natural/.test(t) || (/natural/.test(t) && !/giro|juridic|empresa/.test(t)),
    port: t => /port/.test(t) && !/pre/.test(t) && !/migra/.test(t) && (t.match(/pos/g) || []).length >= 2,
    portpre: t => /port/.test(t) && !/migra/.test(t) && /pre[^,]*pos/.test(t) && !/pos[^,]*pre/.test(t),
    ln: t => /(venta|linea) nueva|nueva linea|venta 1|1ra|primera linea/.test(t),
    migra: t => /migra/.test(t)
  };
  const NOMBRE_OPCION = { natural: 'Persona natural', port: 'Portabilidad post-post', portpre: 'Portabilidad pre-post', ln: 'Venta nueva', migra: 'Migración' };
  function lista(etiqueta) {
    const b = sinTilde(etiqueta);
    return [...document.querySelectorAll('mat-form-field, .mat-form-field')].find(ff => { const l = ff.querySelector('mat-label, label'); return l && sinTilde(l.textContent).startsWith(b) && ff.querySelector('mat-select, [role=listbox], [role=combobox]'); });
  }
  const opcionesAbiertas = () => [...document.querySelectorAll('mat-option, .mat-option, [role=option]')].filter(visible);
  // Cierra SOLO la lista desplegable abierta. Nunca toca el cuadro "Cambiar acreditación": su fondo y la tecla Escape
  // lo cierran y se pierde todo lo llenado. Por eso: nada si no hay lista abierta, y solo el fondo transparente de la lista
  // (el último que se abrió), nunca el fondo oscuro del cuadro.
  function cerrarLista() {
    if (!opcionesAbiertas().length) return;
    const fondos = [...document.querySelectorAll('.cdk-overlay-transparent-backdrop')].filter(visible);
    const f = fondos[fondos.length - 1];
    if (f) { clic(f); return; }
    const panelLista = document.querySelector('.mat-select-panel'); if (panelLista) panelLista.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
  }
  async function elegir(etiqueta, clave, avance) {
    const prueba = typeof clave === 'function' ? clave : OPCION[clave]; if (!prueba) return 'sin regla';
    // La lista de Tipo de Venta se carga después de elegir el Tipo de Cliente: se espera hasta 8 segundos
    let ff = null, sel = null;
    for (let i = 0; i < 32; i++) {
      ff = lista(etiqueta); sel = ff && ff.querySelector('mat-select, [role=listbox], [role=combobox]');
      if (sel && sel.getAttribute('aria-disabled') !== 'true' && !sel.classList.contains('mat-select-disabled')) break;
      sel = null; await espera(250);
    }
    if (!sel) return ff ? 'la lista sigue bloqueada' : 'no encontré la lista';
    if (prueba(sinTilde((ff.querySelector('.mat-select-value') || sel).textContent))) return true;   // ya estaba elegida
    for (let intento = 0; intento < 3; intento++) {
      await sinCarga();
      if (!opcionesAbiertas().length) { clic(ff.querySelector('.mat-select-trigger') || sel); }
      let ops = [];
      for (let j = 0; j < 20 && !ops.length; j++) { await espera(150); ops = opcionesAbiertas(); }
      avance(`${etiqueta}: ${ops.length} opciones a la vista`);
      if (!ops.length) continue;
      const op = ops.find(o => prueba(sinTilde(o.textContent)));
      if (!op) { const t = ops.map(o => o.textContent.trim()).join(', '); cerrarLista(); return `no está en la lista (${t})`; }
      clic(op); await espera(500);
      if (opcionesAbiertas().length) cerrarLista();
      await espera(200);
      if (prueba(sinTilde((ff.querySelector('.mat-select-value') || sel).textContent))) return true;
    }
    // Último recurso: con la lista cerrada, las flechas del teclado cambian la opción elegida
    cerrarLista(); await espera(300); sel.focus();
    for (let k = 0; k < 8; k++) {
      sel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, bubbles: true }));
      await espera(200);
      if (opcionesAbiertas().length) cerrarLista();
      if (prueba(sinTilde((ff.querySelector('.mat-select-value') || sel).textContent))) return true;
    }
    return 'no se pudo marcar';
  }

  // ---------- Completar el formulario "Datos del cliente" ----------
  let llenando = false, ultimo = null, panelForm = '';
  // ---------- Validar: se presiona el botón y se lee lo que responde el Front ----------
  // Se anota todo lo que aparece en pantalla después del clic (recuadro de error, "La evaluación falló...")
  // y, si pasa a la pantalla del cliente, el monto disponible.
  async function validarYLeer() {
    const boton = () => [...document.querySelectorAll('button')].find(x => /^validar/.test(sinTilde(x.textContent)) && visible(x));
    let b = boton(); if (!b) return null;
    for (let i = 0; i < 24 && b && (b.disabled || b.getAttribute('aria-disabled') === 'true'); i++) { await espera(250); b = boton(); }
    if (!b || b.disabled) return { ok: false, texto: 'El botón Validar del Front quedó deshabilitado: revisa los datos.' };
    const nuevos = new Set();
    const propio = n => (host && (n === host || host.contains(n))) || (acHost && (n === acHost || acHost.contains(n)));
    const obs = new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') { if (m.target.parentElement) nuevos.add(m.target.parentElement); return; }
      m.addedNodes.forEach(n => { const el = n.nodeType === 1 ? n : n.parentElement; if (el && !propio(el)) nuevos.add(el); });
    }));
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    const h0 = location.hash; clic(b);
    let monto = '';
    for (const fin = Date.now() + 12000; Date.now() < fin;) {
      await espera(400);
      if (location.hash !== h0 && /sale-detail/.test(location.hash)) {
        for (let i = 0; i < 15 && !monto; i++) { await espera(400); const t = [...document.querySelectorAll('div, section, mat-card')].find(x => /monto disponible/i.test(x.textContent) && x.textContent.length < 200 && visible(x)); const m = t && t.textContent.match(/\$\s*[\d.]+/); if (m) monto = m[0].replace(/\s+/g, ' '); }
        break;
      }
    }
    await espera(600); obs.disconnect();
    if (monto || /sale-detail/.test(location.hash)) return { ok: true, texto: `Evaluación aprobada en el Front${monto ? ': monto disponible ' + monto : ''}.` };
    // Textos nuevos visibles (sin repetir, sin los de "cargando")
    const lineas = [];
    nuevos.forEach(el => { if (!el.isConnected || !visible(el)) return; String(el.innerText || '').split('\n').map(s => s.trim()).forEach(s => { if (s.length >= 4 && s.length <= 220 && !/cargando|espere|loading|^validar$/i.test(s) && !lineas.includes(s)) lineas.push(s); }); });
    const limpias = lineas.filter(s => !lineas.some(o => o !== s && o.includes(s) && o.length < 260)).slice(0, 6);
    return { ok: false, texto: limpias.length ? 'Front: ' + limpias.join(' · ').slice(0, 400) : 'Se presionó Validar y el Front no mostró ningún mensaje.' };
  }

  // Sin correo (es obligatorio en el Front): el nombre completo, sin espacios ni tildes, @gmail.com
  const correoRespaldo = d => { const b = String([d.nombre, d.apellido].filter(Boolean).join('') || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); return b.length >= 3 ? b + '@gmail.com' : ''; };
  // Correo que GoExt dejó en el Front. Si después cambia en Mi Planilla (el ejecutivo escribió el del cliente),
  // se reemplaza en el formulario, salvo que el ejecutivo lo haya escrito a mano en el Front.
  let mailPuesto = '';
  chrome.storage.onChanged.addListener(async (c, a) => {
    if (a !== 'local' || !(c.front_vivo || c.front_ultimo) || llenando) return;
    const d = ((c.front_vivo || c.front_ultimo).newValue || {}).datos; if (!d || !d.mail) return;
    const em = campo('Email'), ru = campo('RUT'); if (!em || !visible(em)) return;
    const rn = x => String(x || '').replace(/[^0-9kK]/g, '').toUpperCase();
    if (!ru || rn(ru.value) !== rn(d.rut)) return;   // solo en el formulario de ese mismo cliente
    if (em.value === d.mail || (em.value && em.value !== mailPuesto)) return;
    try { if (await poner('Email', d.mail)) mailPuesto = d.mail; } catch (e) {}
  });
  async function llenar(d) {
    if (llenando) return; llenando = true; panelForm = 'llenando';
    const n = [d.nombre, d.apellido].filter(Boolean).join(' ') || d.rut;
    const pasos = [];
    const muestra = () => { panel(`<p>Completando los datos de <b>${escH(n)}</b>…</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar(); };
    const avance = t => { pasos.push(t); muestra(); };
    try {
      muestra(); await sinCarga();
      const tc = d.tcli || 'natural', tv = d.tventa || 'port';
      // 1. RUT primero: al recibirlo, el Front busca al cliente y limpia Tipo de Cliente y Tipo de Venta
      const res = { RUT: await poner('RUT', d.rut) };
      avance(`RUT: ${res.RUT ? '✓' : '✗'}`);
      const rutEl = campo('RUT'); if (rutEl) rutEl.dispatchEvent(new Event('blur', { bubbles: true }));
      await espera(1500); await sinCarga(); await espera(500);
      // 2. Las listas, cuando el Front ya terminó de revisar el RUT
      let rC = await elegir('Tipo de Cliente', tc, avance); avance(`Tipo de Cliente: ${rC === true ? '✓ ' + NOMBRE_OPCION[tc] : '✗ ' + rC}`);
      await sinCarga();
      let rV = await elegir('Tipo de Venta', tv, avance); avance(`Tipo de Venta: ${rV === true ? '✓ ' + NOMBRE_OPCION[tv] : '✗ ' + rV}`);
      await sinCarga();
      // 3. El resto de los datos
      const mov = campo('Movil');
      Object.assign(res, {
        Nombre: await poner('Nombre', d.nombre),
        Apellido: await poner('Apellido', d.apellido),
        Móvil: mov && d.tel ? await poner('Movil', /^\s*\+56/.test(mov.value) ? '+56' + d.tel : d.tel) : !d.tel,
        Correo: await poner('Email', mailPuesto = (d.mail || correoRespaldo(d)))
      });
      // 4. Revisión final: si el Front volvió a limpiar algo, se completa otra vez
      await espera(1200); await sinCarga();
      if (rC === true && !OPCION[tc](sinTilde((lista('Tipo de Cliente') || document.body).textContent))) rC = await elegir('Tipo de Cliente', tc, avance);
      if (rV === true && !OPCION[tv](sinTilde((lista('Tipo de Venta') || document.body).textContent))) rV = await elegir('Tipo de Venta', tv, avance);
      for (const [k, et, v] of [['Nombre', 'Nombre', d.nombre], ['Apellido', 'Apellido', d.apellido], ['Correo', 'Email', d.mail]]) { const c = campo(et); if (v && c && !c.value) res[k] = await poner(et, v); }
      const malos = Object.entries(res).filter(([, ok]) => !ok).map(([k]) => k);
      if (rC !== true) malos.push('Tipo de Cliente'); if (rV !== true) malos.push('Tipo de Venta');
      panelForm = 'listo';
      // Todo completo: se presiona Validar y lo que responda el Front queda en la observación del cliente en ClaroGo!
      if (!malos.length) {
        panel(`<p>✅ Datos de <b>${escH(n)}</b> listos. Presionando <b>Validar</b>…</p>`); enganchar();
        const r = await validarYLeer();
        if (r) {
          try { const o = await chrome.storage.local.get('front_resultados'); const l = (o.front_resultados || []).filter(x => Date.now() - x.ts < 864e5); l.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), rut: d.rut, tel: d.tel, texto: r.texto, ok: r.ok, ts: Date.now() }); await chrome.storage.local.set({ front_resultados: l.slice(-50) }); } catch (e) {}
          panel(`<p>${r.ok ? '✅' : '⚠️'} <b>Respuesta del Front</b> para ${escH(n)}:</p><small>${escH(r.texto)}</small><small>Quedó anotado en la observación del cliente en ClaroGo!.</small>`, r.ok ? 15 : 0);
          enganchar(); return;
        }
      }
      panel(`<p>${malos.length ? '⚠️' : '✅'} Datos de <b>${escH(n)}</b> ${malos.length ? 'casi listos' : 'listos'} en el formulario.</p>`
        + `<small>${pasos.slice(-2).map(escH).join('<br>')}</small>`
        + (malos.length ? `<small>Falta: <b>${escH(malos.join(', '))}</b>. Complétalo tú o vuelve a intentarlo.</small><button class="b" data-a="otra">Volver a completar</button>` : `<small>Revisa los datos y presiona Validar.</small>`), malos.length ? 0 : 12);
      enganchar(); const o = raiz && raiz.querySelector('[data-a=otra]'); if (o) o.onclick = () => llenar(d);
    } catch (e) {
      panel(`<p>⚠️ GoExt no pudo terminar: ${escH(e && e.message || e)}</p><button class="b" data-a="otra">Volver a completar</button>`); enganchar();
      const o = raiz && raiz.querySelector('[data-a=otra]'); if (o) o.onclick = () => llenar(d);
    } finally { llenando = false; }
  }
  // Mientras se ve el formulario vacío y hay un cliente enviado hace poco desde ClaroGo!, se ofrece completarlo con un clic
  function ofrecerLlenar() {
    if (!ultimo || Date.now() - ultimo.ts > 30 * 60000 || llenando || panelForm) return;
    const r = campo('RUT'); if (!r || r.value.trim()) return;
    const d = ultimo.datos || {}, n = [d.nombre, d.apellido].filter(Boolean).join(' ') || d.rut;
    panelForm = 'oferta';
    panel(`<p>Último cliente enviado desde ClaroGo!: <b>${escH(n)}</b></p><button class="b" data-a="otra">Completar el formulario con sus datos</button>`); enganchar();
    raiz.querySelector('[data-a=otra]').onclick = () => llenar(d);
  }

  // ---------- Cambiar acreditación: botón "Autorrellenar" bajo el botón del Front ----------
  // Siempre igual: Cliente Competencia, antigüedad 12 meses y cargo fijo 30000. Cambian la cantidad de líneas y la
  // compañía donante, que salen de Mi Planilla (del último cliente enviado desde ClaroGo!, si es el mismo RUT).
  const ACRED = { tipo: t => /competencia/.test(t), antig: '12', cargo: '30000' };
  let acHost = null, acRaiz = null, acOcupado = false;
  // Interruptor "Botones de GoExt en el Front" (activo por defecto)
  let acActivo = false;
  try {
    chrome.storage.local.get('op_front').then(o => { acActivo = o.op_front !== false; capsulaAcred(); }, () => {});
    chrome.storage.onChanged.addListener((c, a) => { if (a === 'local' && c.op_front) { acActivo = c.op_front.newValue !== false; capsulaAcred(); } });
  } catch (e) {}
  const botonAcred = () => [...document.querySelectorAll('button, a')].find(b => /cambiar acreditaci/.test(sinTilde(b.textContent)) && visible(b));
  const dialogoAcred = () => { const c = campo('Cantidad de Lineas'); return c && visible(c) ? c : null; };
  // ---------- Barra chica de GoExt en el detalle de la venta ----------
  // Botón chico "Evaluación" (Cambiar acreditación). Se puede mover arrastrando
  // desde el punto de agarre (la posición queda guardada) y quitar de la pantalla con la × (vuelve al recargar el Front).
  let barraOculta = false, barraPos = null;
  try { chrome.storage.local.get('front_barra_pos').then(o => { barraPos = o.front_barra_pos || null; }, () => {}); } catch (e) {}
  function capsulaAcred() {
    botonPlan(); botonEquipo();   // "Plan" y "Equipo" van aparte, cada uno en su zona
    const enDetalle = acActivo && !barraOculta && /sale-detail/.test(location.hash || '');
    const bA = enDetalle && !zonaPlan() ? botonAcred() : null;
    if (!bA || dialogoAcred()) { if (acHost) acHost.style.display = 'none'; return; }
    if (!acHost) {
      acHost = document.createElement('div'); acHost.id = 'goext-acred';
      acHost.style.cssText = 'position:fixed;z-index:2147483645';
      acRaiz = acHost.attachShadow({ mode: 'open' });
      acRaiz.innerHTML = `<style>
        .b{display:flex;align-items:center;gap:4px;padding:3px;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(15,23,42,.22),0 0 0 1px rgba(224,168,0,.6);font:700 12px Segoe UI,Arial,sans-serif}
        .g{cursor:grab;color:#9a7b00;padding:0 3px;font-size:14px;line-height:1;user-select:none}
        .g:active{cursor:grabbing}
        button{font:700 12px Segoe UI,Arial,sans-serif;color:#3a2a00;border:1px solid #e0a800;border-radius:999px;padding:4px 10px;display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;
          background:linear-gradient(180deg,#fff27a,#ffd21f 60%,#f5b800)}
        button:hover{filter:brightness(1.05)} button[disabled]{opacity:.6;cursor:wait}
        button.x{background:#f3f4f6;border-color:#d1d5db;color:#6b7280;padding:2px 7px;font-size:13px}
        button[hidden]{display:none}
      </style><div class="b"><span class="g" title="Arrastra para mover">⠿</span>
        <button type="button" data-a="acred" title="Completa Cambiar acreditación: Cliente Competencia, líneas y compañía de Mi Planilla, antigüedad 12 meses y cargo fijo 30000">⚡ Evaluación</button>
        <button type="button" class="x" data-a="quitar" title="Quitar de la pantalla (vuelve al recargar el Front)">×</button></div>`;
      acRaiz.querySelector('[data-a=acred]').onclick = autorrellenar;
      acRaiz.querySelector('[data-a=quitar]').onclick = () => { barraOculta = true; acHost.style.display = 'none'; };
      // Arrastrar
      const g = acRaiz.querySelector('.g');
      g.addEventListener('pointerdown', ev => {
        ev.preventDefault(); const r0 = acHost.getBoundingClientRect(), dx = ev.clientX - r0.left, dy = ev.clientY - r0.top;
        const mover = e2 => { barraPos = { x: Math.max(0, Math.min(innerWidth - 60, e2.clientX - dx)), y: Math.max(0, Math.min(innerHeight - 30, e2.clientY - dy)) }; acHost.style.left = barraPos.x + 'px'; acHost.style.top = barraPos.y + 'px'; };
        const soltar = () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); try { chrome.storage.local.set({ front_barra_pos: barraPos }); } catch (e) {} };
        addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
      });
      document.documentElement.appendChild(acHost);
    }
    acHost.style.display = '';
    if (barraPos) { acHost.style.left = Math.min(barraPos.x, innerWidth - 60) + 'px'; acHost.style.top = Math.min(barraPos.y, innerHeight - 30) + 'px'; return; }
    const r = bA.getBoundingClientRect();
    acHost.style.top = Math.round(r.bottom + 8) + 'px';
    acHost.style.left = Math.round(r.left + r.width / 2 - (acHost.offsetWidth || 160) / 2) + 'px';
  }
  // ---------- Botones "Plan" y "Equipo": se mueven con el agarre ⠿ y se cierran con la × ----------
  // Movido: queda donde lo dejaste (doble clic en ⠿ lo devuelve a su lugar automático).
  // Cerrado: no vuelve en esa pantalla; reaparece la próxima vez que entres a la zona del plan o del equipo.
  const flotPos = {}, flotCerrado = {};
  try { chrome.storage.local.get('front_flot_pos').then(o => { Object.assign(flotPos, o.front_flot_pos || {}); }, () => {}); } catch (e) {}
  const FLOT_CSS = `.g{cursor:grab;color:#9a7b00;padding:0 4px;font-size:15px;line-height:1;user-select:none;background:#fff;border-radius:999px;box-shadow:0 0 0 1px rgba(224,168,0,.6)}
        .g:active{cursor:grabbing}
        button.x{background:#f3f4f6!important;border-color:#d1d5db!important;color:#6b7280!important;padding:2px 8px!important;font-size:13px!important;box-shadow:none!important}
        button.x:hover{background:#fee2e2!important;color:#b91c1c!important}`;
  function flotArmar(host, raiz, clave, alCerrar) {
    const g = raiz.querySelector('.g'), x = raiz.querySelector('button.x');
    x.onclick = ev => { ev.stopPropagation(); flotCerrado[clave] = true; host.style.display = 'none'; if (alCerrar) alCerrar(); };
    g.addEventListener('dblclick', () => { delete flotPos[clave]; try { chrome.storage.local.set({ front_flot_pos: flotPos }); } catch (e) {} capsulaAcred(); });
    g.addEventListener('pointerdown', ev => {
      ev.preventDefault(); const r0 = host.getBoundingClientRect(), dx = ev.clientX - r0.left, dy = ev.clientY - r0.top;
      const mover = e2 => { flotPos[clave] = { x: Math.max(0, Math.min(innerWidth - 60, e2.clientX - dx)), y: Math.max(0, Math.min(innerHeight - 30, e2.clientY - dy)) }; host.style.left = flotPos[clave].x + 'px'; host.style.top = flotPos[clave].y + 'px'; };
      const soltar = () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); try { chrome.storage.local.set({ front_flot_pos: flotPos }); } catch (e) {} };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
    });
  }
  // Devuelve true si el botón quedó en la posición que eligió el ejecutivo
  function flotUbicar(host, clave) {
    const p = flotPos[clave]; if (!p) return false;
    host.style.left = Math.min(p.x, innerWidth - 60) + 'px'; host.style.top = Math.min(p.y, innerHeight - 30) + 'px'; return true;
  }
  // ---------- Botón "Plan": siempre a la vista en la zona donde se elige el plan ----------
  // Va al lado del buscador "Buscar plan..." (o de "Datos de portabilidad").
  const zonaPlan = () => planCards().length > 0 || !!document.querySelector('#filtrarPlanPorta') || !!lista('Compania donadora');
  let peHost = null;
  function botonPlan() {
    const movil = !zonaPlan() ? queNecesita() : null;   // pantalla "¿Qué necesita el cliente?": el botón también elige Móvil
    const ver = acActivo && /sale-detail/.test(location.hash || '') && (zonaPlan() || !!movil) && !dialogoAcred();
    if (!ver) { flotCerrado.plan = false; if (peHost) peHost.style.display = 'none'; return; }
    if (flotCerrado.plan) { if (peHost) peHost.style.display = 'none'; return; }
    if (!peHost) {
      peHost = document.createElement('div'); peHost.id = 'goext-plan';
      peHost.style.cssText = 'position:fixed;z-index:2147483645';
      const raiz = peHost.attachShadow({ mode: 'open' });
      raiz.innerHTML = `<style>
        button{font:700 12px Segoe UI,Arial,sans-serif;color:#3a2a00;border:1px solid #e0a800;border-radius:999px;padding:5px 12px;display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;
          background:linear-gradient(180deg,#fff27a,#ffd21f 60%,#f5b800);box-shadow:0 4px 12px rgba(180,130,0,.3)}
        button:hover{filter:brightness(1.05)}
        .b{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
        .f{display:flex;align-items:center;gap:4px;flex-wrap:wrap;max-width:460px}
        .f2{padding-left:26px}
        .f2:empty{display:none}
        button.l{background:#fff;border-color:#d1d5db;color:#374151;padding:3px 9px;font-size:11px;box-shadow:none}
        button.l:hover{border-color:#e0a800}
        button.l.sig{border-color:#e0a800;background:#fff8d6;color:#3a2a00}
        button.l.ok{border-color:#16a34a;background:#dcfce7;color:#14532d}
        ${FLOT_CSS}
      </style><div class="b"><div class="f"><span class="g" title="Arrastra para mover. Doble clic: vuelve a su lugar">⠿</span><button type="button" class="p" title="Elige Móvil, el plan por GB, la compañía donadora y el número a portar de Mi Planilla, y presiona Validar">📱 Plan</button><button type="button" class="x" title="Cerrar (vuelve la próxima vez que entres a elegir el plan)">×</button></div><div class="f f2"></div></div>`;
      raiz.querySelector('button.p').onclick = () => planEquipo(peSiguiente);
      raiz.querySelector('.f2').addEventListener('click', ev => { const b = ev.target.closest('button.l'); if (b) planEquipo(+b.dataset.i); });
      setTimeout(peEtiqueta, 0);
      flotArmar(peHost, raiz, 'plan');
      document.documentElement.appendChild(peHost);
      addEventListener('scroll', () => botonPlan(), true);
    }
    peHost.style.display = '';
    if (flotUbicar(peHost, 'plan')) return;
    const hPe = peHost.offsetHeight || 30;
    const w = peHost.offsetWidth || 130;
    if (movil) {   // a la izquierda de la tarjeta Móvil
      const m = (movil.closest('button, [role=button], mat-card, .mat-card, a') || movil).getBoundingClientRect();
      peHost.style.top = Math.round(m.top + m.height / 2 - hPe / 2) + 'px'; peHost.style.left = Math.round(Math.max(8, m.left - w - 14)) + 'px'; return;
    }
    const ref = document.querySelector('#filtrarPlanPorta') || [...document.querySelectorAll('h1,h2,h3,h4,label,div')].find(x => visible(x) && sinTilde(x.textContent).trim() === 'datos de portabilidad');
    const r = ref && visible(ref) ? ref.getBoundingClientRect() : null;
    if (r) { const der = r.right + 10 + w < innerWidth - 8; peHost.style.top = Math.round(r.top + r.height / 2 - Math.min(hPe, 30) / 2) + 'px'; peHost.style.left = Math.round(der ? r.right + 10 : Math.max(8, r.left - w - 10)) + 'px'; }   // a la derecha del buscador o, si no cabe, a su izquierda
    else { peHost.style.top = '130px'; peHost.style.left = (innerWidth - w - 24) + 'px'; }
  }

  // ---------- Plan y equipo (tercera capa del Front) ----------
  const planCards = () => [...document.querySelectorAll('.plan-card')].filter(c => c.querySelector('.plan-card__title'));
  // Tarjeta "Móvil" de "¿Qué necesita el cliente?"
  function queNecesita() {
    // Se parte del ícono phone_iphone y se sube hasta el elemento cuyo texto es solo "Móvil"
    for (const ic of document.querySelectorAll('mat-icon')) {
      if (ic.textContent.trim() !== 'phone_iphone' || !visible(ic)) continue;
      let el = ic; for (let k = 0; k < 4 && el.parentElement; k++) { el = el.parentElement; if (/^(phone_iphone)?\s*movil$/.test(sinTilde(el.textContent).replace(/\s+/g, ' ').trim())) return el; }
    }
    return null;
  }
  const textoBoton = b => sinTilde(b.textContent).replace(/\b[a-z]+_[a-z_]+\b/g, '').replace(/\s+/g, ' ').trim();
  const neon = (el, ms) => { if (!el) return; el.style.boxShadow = '0 0 0 3px #fff, 0 0 0 6px #00b8e6, 0 0 22px rgba(0,184,230,.8)'; setTimeout(() => { el.style.boxShadow = ''; }, ms || 20000); };
  // Lo último que mandó Mi Planilla: el cliente evaluado o, si el ejecutivo lo corrigió después, su versión en vivo
  async function ultimosDatos() {
    try {
      const o = await chrome.storage.local.get(['front_ultimo', 'front_vivo']), u = o.front_ultimo, v = o.front_vivo;
      const t = x => x ? (x.act || x.ts || 0) : -1;
      return ((t(v) > t(u) ? v : u) || {}).datos || {};
    } catch (e) { return {}; }
  }
  async function datosPlanilla() {
    const d = await ultimosDatos();
    const rutD = String(d.rut || '').replace(/[^0-9kK]/g, '').toUpperCase(), pagina = document.body.innerText.replace(/[^0-9kK]/g, '').toUpperCase();
    return { d, mismo: rutD.length > 6 && pagina.includes(rutD) };
  }
  // Elige una opción de una lista de autocompletar (Marca, Modelo) escribiendo y tomando la que más se parece
  async function autocompletar(ctrl, texto, puntaje) {
    const el = document.querySelector(`input[formcontrolname="${ctrl}"]`); if (!el || !texto) return false;
    escribir(el, texto); el.dispatchEvent(new Event('focus', { bubbles: true })); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    let ops = []; for (let i = 0; i < 20 && !ops.length; i++) { await espera(200); ops = opcionesAbiertas(); }
    if (!ops.length) return false;
    const mejor = ops.map(o => [o, puntaje(sinTilde(o.textContent))]).sort((a, b) => b[1] - a[1])[0];
    if (!mejor || mejor[1] <= 0) { cerrarLista(); return false; }
    clic(mejor[0]); await espera(500); return mejor[0].textContent.trim();
  }
  // Varias líneas: cada una con su número y su compañía. Se cargan una por una con el mismo flujo; las ya validadas quedan en verde.
  let peSiguiente = 0, peHechas = {};
  try { chrome.storage.local.get('front_lineas_hechas').then(o => { peHechas = o.front_lineas_hechas || {}; peEtiqueta(); }, () => {}); } catch (e) {}
  const rutK = x => String(x || '').replace(/[^0-9kK]/g, '').toUpperCase();
  const lineasDe = d => (Array.isArray(d.lineasDet) && d.lineasDet.length ? d.lineasDet : [{ num: d.portar, origen: d.origen }]);
  async function peEtiqueta() {
    if (!peHost) return;
    const d = await ultimosDatos(), raiz = peHost.shadowRoot, ls = lineasDe(d), hechas = peHechas[rutK(d.rut)] || [];
    peSiguiente = Math.max(0, ls.findIndex((_, i) => !hechas.includes(i)));
    const b = raiz.querySelector('button.p'), f2 = raiz.querySelector('.f2');
    b.textContent = ls.length > 1 ? `📱 Plan línea ${peSiguiente + 1} de ${ls.length}` : '📱 Plan';
    f2.innerHTML = ls.length > 1 ? ls.map((l, i) => `<button type="button" class="l${hechas.includes(i) ? ' ok' : i === peSiguiente ? ' sig' : ''}" data-i="${i}" title="Carga la línea ${i + 1}: plan, compañía donadora ${escH(l.origen || 'sin definir')} y número ${escH(l.num || 'sin número')}, y presiona Validar">${hechas.includes(i) ? '✓ ' : ''}L${i + 1} · ${escH(l.num || 'falta número')} · ${escH(l.origen || '¿compañía?')}</button>`).join('') : '';
    botonPlan();
  }
  chrome.storage.onChanged.addListener((c, a) => { if (a === 'local' && (c.front_ultimo || c.front_vivo)) peEtiqueta(); });
  async function peMarcar(rut, i) {
    const k = rutK(rut); peHechas[k] = [...new Set([...(peHechas[k] || []), i])];
    const ks = Object.keys(peHechas); if (ks.length > 30) ks.slice(0, ks.length - 30).forEach(x => delete peHechas[x]);
    try { await chrome.storage.local.set({ front_lineas_hechas: peHechas }); } catch (e) {}
    peEtiqueta();
  }
  let peOcupado = false;
  async function planEquipo(idx) {
    if (peOcupado) return; peOcupado = true;
    idx = Number.isInteger(idx) ? idx : 0;
    const pasos = []; const avance = t => { pasos.push(t); panel(`<p>Cargando el <b>plan</b>${idx ? ` de la <b>línea ${idx + 1}</b>` : ''}…</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar(); };
    try {
      const { d, mismo } = await datosPlanilla();
      const ls = lineasDe(d), lin = ls[idx] || {}, varias = ls.length > 1;
      const origenL = lin.origen || d.origen, portarL = lin.num || (idx === 0 ? d.portar : '');
      if (!portarL && idx > 0) throw new Error(`falta el número de la línea ${idx + 1} en Mi Planilla. Escríbelo en su ficha y vuelve a presionar`);
      if (varias) avance(`Línea ${idx + 1} de ${ls.length}: ${portarL || 'sin número'} · ${origenL || 'compañía sin definir'}`);
      if (!mismo) throw new Error('este RUT no es el último cliente enviado desde ClaroGo!. Presiona "Evaluar en Front" en Mi Planilla y vuelve a intentarlo');
      if (!d.gb) throw new Error('el cliente no tiene plan elegido en Mi Planilla. Elige el plan en la ficha y vuelve a enviarlo al Front');
      // 1. Móvil
      if (!planCards().length) {
        const m = queNecesita(); if (m) clic(m.closest('button, [role=button], mat-card, .mat-card, a') || m);
        for (let i = 0; i < 30 && !planCards().length; i++) await espera(250);
      }
      if (!planCards().length) throw new Error('no apareció la lista de planes. Elige "Móvil" en "¿Qué necesita el cliente?"');
      avance('Móvil: ✓');
      await sinCarga();
      // 2. Plan por GB (con o sin Netflix): la tarjeta "PLAN 500 GIGAS LIBRES" puede no ser la primera
      const tituloOk = t => new RegExp('\\b' + d.gb + ' gigas').test(t) && (d.netflix ? /netflix/.test(t) : !/netflix/.test(t));
      const card = planCards().find(c => tituloOk(sinTilde(c.querySelector('.plan-card__title').textContent)));
      if (!card) throw new Error(`no encontré el plan de ${d.gb} GB${d.netflix ? ' con Netflix' : ''} en el Front`);
      const nombrePlan = card.querySelector('.plan-card__title').textContent.trim();
      const bSel = card.querySelector('.btn-plan-select, button');
      if (bSel && !/seleccionado/.test(sinTilde(bSel.textContent))) { clic(bSel); await espera(600); await sinCarga(); }
      avance(`Plan: ✓ ${nombrePlan}`);
      for (let i = 0; i < 30 && !lista('Compania donadora'); i++) await espera(250);
      // 3. Compañía donadora (de Mi Planilla)
      let rN = 'falta la compañía en Mi Planilla';
      if (origenL) { const c = sinTilde(origenL); rN = await elegir('Compania donadora', t => !/^selecciona/.test(t) && (t.includes(c) || (t.length > 2 && c.includes(t.split(' ')[0]))), () => {}); }
      avance(`Compañía donadora: ${rN === true ? '✓ ' + origenL : '✗ ' + rN}`);
      // 4. Número a portar (línea 1)
      const rP = portarL ? await poner('Numero celular', portarL) : false;
      avance(`Número a portar: ${rP ? '✓ ' + portarL : '✗ falta en Mi Planilla'}`);
      // 5. Validar la portabilidad: el resultado queda en la observación del cliente en Mi Planilla
      if (rN === true && rP) {
        const v = [...document.querySelectorAll('app-portability-data button, button')].find(b => visible(b) && textoBoton(b) === 'validar');
        if (v && !v.disabled) { clic(v); avance('Validar: presionado (el resultado va a la observación)'); peMarcar(d.rut, idx); for (let i = 0; i < 40 && !dialogoValidacion(); i++) await espera(300); await espera(400); revisarValidacion(); }
      }
      const prox = varias && idx + 1 < ls.length ? `<small>Después de presionar <b>Agregar</b>, usa <b>L${idx + 2}</b> en el botón amarillo para la siguiente línea (${escH(ls[idx + 1].num || 'falta número')} · ${escH(ls[idx + 1].origen || 'compañía sin definir')}).</small>` : varias ? '<small>Era la última línea del cliente.</small>' : '';
      panel(`<p>✅ Plan cargado${varias ? ` en la línea ${idx + 1} de ${ls.length}` : ''}.</p><small>${pasos.map(escH).join('<br>')}</small><small>${(d.marca || d.sku) && idx === 0 ? 'Ahora usa <b>📦 Equipo</b> en "Seleccionar tipo de adquisición".' : 'Revisa el tipo de adquisición y presiona tú <b>Agregar</b>.'}</small>${prox}`); enganchar();
    } catch (e) {
      panel(`<p>⚠️ GoExt no pudo cargar el plan: ${escH(e && e.message || e)}</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar();
    } finally { peOcupado = false; }
  }

  // ---------- Botón "Equipo": en "Seleccionar tipo de adquisición". Arriendo y el equipo de Mi Planilla buscado por SKU ----------
  const zonaEquipo = () => [...document.querySelectorAll('.sale-plan-card__section-title label, label, h3, h4')].find(x => visible(x) && /^seleccionar tipo de adquisicion$/.test(sinTilde(x.textContent).trim())) || null;
  let eqHost = null, eqOcupado = false;
  function botonEquipo() {
    const ref = acActivo && /sale-detail/.test(location.hash || '') ? zonaEquipo() : null;
    if (!ref) flotCerrado.equipo = false;
    if (!ref || dialogoArriendo() || flotCerrado.equipo) { if (eqHost) eqHost.style.display = 'none'; return; }
    if (!eqHost) {
      eqHost = document.createElement('div'); eqHost.id = 'goext-equipo';
      eqHost.style.cssText = 'position:fixed;z-index:2147483645';
      const raiz = eqHost.attachShadow({ mode: 'open' });
      raiz.innerHTML = `<style>
        button{font:700 12px Segoe UI,Arial,sans-serif;color:#3a2a00;border:1px solid #e0a800;border-radius:999px;padding:5px 12px;display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;
          background:linear-gradient(180deg,#fff27a,#ffd21f 60%,#f5b800);box-shadow:0 4px 12px rgba(180,130,0,.3)}
        button:hover{filter:brightness(1.05)}
        .b{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
        .f{display:flex;align-items:center;gap:4px}
        .f2{padding-left:26px}
        button.o{background:#fff;border-color:#d1d5db;color:#374151;padding:3px 8px;font-size:11px;box-shadow:none}
        button.o:hover{border-color:#e0a800}
        button.o.on{border-color:#e0a800;background:#fff8d6;color:#3a2a00}
        button.p{max-width:330px;overflow:hidden;text-overflow:ellipsis}
        ${FLOT_CSS}
      </style><div class="b"><div class="f"><span class="g" title="Arrastra para mover. Doble clic: vuelve a su lugar">⠿</span><button type="button" data-t="" class="p" title="Hace lo que dice Mi Planilla: sin equipo, Propio. Con equipo, Arriendo o Venta con la marca y el SKU">📦 Equipo</button><button type="button" class="x" title="Cerrar (vuelve la próxima vez que entres a elegir el equipo)">×</button></div>
        <div class="f f2"><button type="button" class="o" data-t="arriendo" title="Arriendo con la marca y el SKU de Mi Planilla">Arriendo</button>
        <button type="button" class="o" data-t="venta" title="Venta con la marca y el SKU de Mi Planilla">Venta</button>
        <button type="button" class="o" data-t="propio" title="Sin equipo: equipo propio del cliente">Sin equipo</button></div></div>`;
      raiz.querySelectorAll('button:not(.x)').forEach(b => { b.onclick = () => equipoSolo(b.dataset.t); });
      flotArmar(eqHost, raiz, 'equipo');
      document.documentElement.appendChild(eqHost);
      eqEtiqueta();
      addEventListener('scroll', () => botonEquipo(), true);
    }
    eqHost.style.display = '';
    if (flotUbicar(eqHost, 'equipo')) return;
    const r = ref.getBoundingClientRect();
    eqHost.style.top = Math.round(r.top + r.height / 2 - (eqHost.offsetHeight || 60) / 2) + 'px';
    eqHost.style.left = Math.round(Math.min(innerWidth - (eqHost.offsetWidth || 280) - 8, r.right + 14)) + 'px';
  }
  // El botón dice lo que tiene Mi Planilla y se actualiza solo cuando el ejecutivo la cambia
  async function eqEtiqueta() {
    if (!eqHost) return;
    const d = await ultimosDatos(), raiz = eqHost.shadowRoot, b = raiz.querySelector('button.p');
    const modo = d.eqmodo || (d.sineq ? 'propio' : (d.marca || d.sku) ? 'arriendo' : ''), eq = [d.marca, d.modelo].filter(Boolean).join(' ');
    b.textContent = modo === 'propio' ? '📦 Sin equipo (Propio)' : modo ? `📦 ${modo === 'venta' ? 'Venta' : 'Arriendo'}: ${eq || 'falta el equipo en Mi Planilla'}` : '📦 Equipo';
    b.title = (modo ? 'Mi Planilla: ' + b.textContent.slice(3) + (d.sku ? ' (SKU ' + d.sku + ')' : '') + '. ' : '') + 'Presiona para cargarlo en el Front.';
    raiz.querySelectorAll('button.o').forEach(x => x.classList.toggle('on', x.dataset.t === modo));
    botonEquipo();
  }
  chrome.storage.onChanged.addListener((c, a) => { if (a === 'local' && (c.front_ultimo || c.front_vivo)) eqEtiqueta(); });
  // Tipo de adquisición: Propio (sin equipo en Mi Planilla), Arriendo (equipo en cuotas) o Venta (a mano).
  // Con equipo: luego la marca de Mi Planilla y después el SKU en Modelo, para que el ejecutivo lo agregue.
  async function equipoSolo(tipoMano) {
    if (eqOcupado) return; eqOcupado = true;
    const pasos = []; const avance = t => { pasos.push(t); panel(`<p>Cargando el <b>equipo</b>…</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar(); };
    try {
      const { d, mismo } = await datosPlanilla();
      if (!mismo && !tipoMano) throw new Error('este RUT no es el último cliente enviado desde ClaroGo!. Presiona "Evaluar en Front" en Mi Planilla o usa Arriendo, Venta o Propio');
      const conEq = !!(d.marca || d.sku);
      const tipo = tipoMano || d.eqmodo || (d.sineq || !conEq ? 'propio' : 'arriendo');
      const nombreT = { propio: 'Propio', arriendo: 'Arriendo', venta: 'Venta' }[tipo];
      // 1. Tipo de adquisición
      const rA = await elegir('Tipo de adquisicion', t => new RegExp(tipo).test(t), () => {});
      avance(`Tipo de adquisición: ${rA === true ? '✓ ' + nombreT : '✗ ' + rA}`);
      if (tipo === 'propio') {
        panel(`<p>${rA === true ? '✅' : '⚠️'} Equipo propio${d.sineq ? ' (sin equipo en Mi Planilla)' : ''}.</p><small>${pasos.map(escH).join('<br>')}</small><small>Completa el IMEI si el Front lo pide y presiona tú <b>Agregar</b>.</small>`); enganchar();
        return;
      }
      // El aviso de arriendo puede tardar en aparecer: se espera hasta 3 segundos
      for (let i = 0; i < 10 && !dialogoArriendo(); i++) await espera(300);
      const dlgA = dialogoArriendo();
      if (dlgA) {
        // GoExt marca sola la confirmación y presiona Aceptar (pedido de Eduardo); después sigue solo con la marca y el SKU.
        arriendoAvisado = dlgA; const marcada = await revisarArriendo._marcar(dlgA);
        let seguir = false;
        panel(`<p>${marcada ? '✅ GoExt marcó la confirmación del aviso del equipo en arriendo y presionó <b>Aceptar</b>.' : '👉 <b>Léele al cliente</b> el aviso del equipo en arriendo, marca <b>"Confirmo que he entregado esta información"</b> y presiona <b>Aceptar</b>.'}</p><small>Apenas cierres el aviso, GoExt sigue solo con la marca y el SKU.</small><small>${pasos.map(escH).join('<br>')}</small><div style="margin-top:8px"><button type="button" data-a="seguir" style="font:700 12px Segoe UI,Arial,sans-serif;border:1px solid #e0a800;border-radius:999px;padding:5px 12px;background:#ffd21f;color:#3a2a00;cursor:pointer">Ya lo acepté, seguir</button></div>`); enganchar();
        const bs = raiz && raiz.querySelector('[data-a=seguir]'); if (bs) bs.onclick = () => { seguir = true; };
        for (let i = 0; i < 600 && !seguir && dialogoArriendo(); i++) await espera(300);   // hasta 3 minutos
        if (dialogoArriendo() && !seguir) throw new Error('el aviso del equipo sigue abierto. Márcalo, presiona Aceptar y vuelve a presionar 📦 Equipo');
        avance(marcada ? 'Aviso del equipo: ✓ marcado y aceptado por GoExt' : 'Aviso del equipo: ✓ aceptado');
        await espera(500);
      }
      await sinCarga();
      if (!conEq) throw new Error('falta el equipo en Mi Planilla. Elígelo en su ficha con "Elegir en el Stock" y vuelve a presionar 📦: el botón ya sabrá cuál es, sin recargar');
      // 2. Marca de Mi Planilla
      const m = sinTilde(d.marca || '');
      const rM = d.marca ? await autocompletar('brand', d.marca, t => t === m ? 3 : t.includes(m) ? 2 : 0) : false;
      avance(`Marca: ${rM ? '✓ ' + rM : '✗ elígela tú' + (d.marca ? ' (' + d.marca + ')' : '')}`);
      await espera(500); await sinCarga();
      // 3. SKU en Modelo: si la lista muestra una sola opción con ese SKU, se elige; si no, queda escrito para que el ejecutivo elija
      const sku = String(d.sku || '').trim(), elM = document.querySelector('input[formcontrolname="model"]');
      let rMo = false;
      if (sku && elM) {
        escribir(elM, sku); elM.focus(); elM.dispatchEvent(new Event('focus', { bubbles: true })); elM.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        let ops = []; for (let i = 0; i < 20 && !ops.length; i++) { await espera(200); ops = opcionesAbiertas(); }
        const con = ops.filter(o => sinTilde(o.textContent).includes(sinTilde(sku)));
        if (con.length === 1) { clic(con[0]); await espera(500); rMo = con[0].textContent.trim(); }
        avance(`SKU ${sku}: ${rMo ? '✓ ' + rMo : ops.length ? 'escrito en Modelo, elige tú el equipo en la lista' : 'escrito en Modelo'}`);
        neon(elM.closest('mat-form-field') || elM, 15000);
      } else avance(`Modelo: ✗ ${sku ? 'no encontré el cuadro Modelo' : 'falta el SKU en Mi Planilla'}${d.modelo ? ' (' + d.modelo + ')' : ''}`);
      const ag = [...document.querySelectorAll('button')].find(b => visible(b) && textoBoton(b) === 'agregar'); neon(ag);
      panel(`<p>${rMo ? '✅ Equipo cargado.' : '👉 Revisa el modelo.'}</p><small>${pasos.map(escH).join('<br>')}</small><small>Revisa y presiona tú <b>Agregar</b> (GoExt no lo presiona).</small>`); enganchar();
    } catch (e) {
      panel(`<p>⚠️ GoExt no pudo cargar el equipo: ${escH(e && e.message || e)}</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar();
    } finally { eqOcupado = false; }
  }
  // Cuadro "Información importante de tu equipo móvil" (arriendo): GoExt marca sola la casilla de confirmación y presiona Aceptar
  const dialogoArriendo = () => [...document.querySelectorAll('mat-dialog-container, .mat-dialog-container, [role=dialog]')].find(x => visible(x) && /informacion importante/.test(sinTilde(x.textContent))) || null;
  let arriendoAvisado = null;
  revisarArriendo._neon = dlg => {
    const chk = dlg.querySelector('mat-checkbox, .mat-checkbox, input[type=checkbox]');
    const caja = chk && (chk.closest('mat-checkbox, .mat-checkbox') || chk.parentElement);
    if (caja) { caja.style.outline = '3px solid #00b8e6'; caja.style.outlineOffset = '4px'; caja.style.borderRadius = '6px'; caja.style.boxShadow = '0 0 18px rgba(0,184,230,.7)'; }
  };
  // Marca la casilla "Confirmo que he entregado esta información…" si aún no lo está. Devuelve true si quedó marcada.
  revisarArriendo._marcar = async dlg => {
    const inp = dlg.querySelector('input[type=checkbox]');
    const marcado = () => !!(inp && inp.checked) || !!dlg.querySelector('.mat-checkbox-checked, .mat-mdc-checkbox-checked, [aria-checked=true]');
    if (!acActivo) { revisarArriendo._neon(dlg); return false; }
    if (!marcado()) {
      const cajas = [inp, dlg.querySelector('.mat-checkbox-layout, .mdc-checkbox, label'), dlg.querySelector('mat-checkbox, .mat-checkbox')].filter(Boolean);
      for (const c of cajas) { if (marcado()) break; try { c.click(); } catch (e) {} await espera(250); }
    }
    if (!marcado()) { revisarArriendo._neon(dlg); return false; }
    // Con la casilla marcada, presiona Aceptar (pedido de Eduardo); espera hasta 3 segundos a que se habilite
    for (let i = 0; i < 12; i++) {
      const ac = [...dlg.querySelectorAll('button')].find(b => visible(b) && /^aceptar$/.test(textoBoton(b)));
      if (ac && !ac.disabled && ac.getAttribute('aria-disabled') !== 'true') { clic(ac); break; }
      await espera(250);
    }
    return true;
  };
  async function revisarArriendo() {
    const dlg = dialogoArriendo(); if (!dlg) { arriendoAvisado = null; return; }
    if (arriendoAvisado === dlg) return; arriendoAvisado = dlg;
    if (eqOcupado) return;   // si 📦 Equipo está cargando, él la marca y su panel lo explica
    const ok = await revisarArriendo._marcar(dlg);
    panel(ok ? '<p>✅ GoExt marcó <b>"Confirmo que he entregado esta información"</b> y presionó <b>Aceptar</b> en el aviso del equipo en arriendo.</p>' : '<p>👉 <b>Léele al cliente</b> el aviso del equipo en arriendo y marca <b>"Confirmo que he entregado esta información"</b>. Después presiona <b>Aceptar</b>.</p>'); enganchar();
  }
  // "RESULTADO VALIDACIÓN" de la portabilidad: se lleva a la observación del cliente en Mi Planilla
  const dialogoValidacion = () => [...document.querySelectorAll('mat-dialog-container, .mat-dialog-container, [role=dialog]')].find(x => visible(x) && /resultado validacion/.test(sinTilde(x.textContent))) || null;
  let validacionVista = '';
  async function revisarValidacion() {
    const dlg = dialogoValidacion(); if (!dlg) return;
    const ls = String(dlg.innerText || '').split('\n').map(s => s.trim()).filter(s => s && !/^[a-z]+(_[a-z]+)*$/.test(s));
    const tras = k => { const i = ls.findIndex(s => sinTilde(s) === k); return i >= 0 ? ls[i + 1] || '' : ''; };
    const estado = (ls.find(s => /^(valid|invalid|valida|invalida|aprobada|rechazada)$/.test(sinTilde(s))) || '').trim();
    const num = tras('numero a portar'), comp = tras('compania donadora'), oap = tras('mensaje oap');
    const ir = ls.findIndex(s => /^posibles rechazos$/i.test(s)), rech = [];
    if (ir >= 0) for (let i = ir + 1; i + 1 < ls.length; i++) { if (/^(si|no)$/i.test(ls[i + 1])) { if (/^si$/i.test(ls[i + 1])) rech.push(ls[i]); i++; } }
    const texto = `Validación de portabilidad${estado ? ' (' + estado + ')' : ''}: ${num || 'número sin leer'}${comp ? ', ' + comp : ''}.${oap ? ' Mensaje OAP: ' + oap + '.' : ''} Posibles rechazos: ${rech.length ? rech.join(', ') : 'ninguno'}.`;
    if (texto === validacionVista) return; validacionVista = texto;
    const { d, mismo } = await datosPlanilla();
    const rutPag = (document.body.innerText.match(/\b\d{1,2}\.\d{3}\.\d{3}-[\dkK]\b/) || [''])[0];
    const ok = !/invalid|rechaz/i.test(estado) && !rech.length;
    try { const o = await chrome.storage.local.get('front_resultados'); const l = (o.front_resultados || []).filter(x => Date.now() - x.ts < 864e5); l.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), rut: mismo ? d.rut : rutPag, tel: num.replace(/\D/g, '').slice(-9) || d.tel, texto, ok, ts: Date.now() }); await chrome.storage.local.set({ front_resultados: l.slice(-50) }); } catch (e) {}
    panel(`<p>${ok ? '✅' : '⚠️'} <b>Resultado de la validación</b></p><small>${escH(texto)}</small><small>Quedó anotado en la observación del cliente en ClaroGo!.</small>`, ok ? 15 : 0); enganchar();
  }
  async function autorrellenar() {
    if (acOcupado) return; acOcupado = true;
    const btn = acRaiz && acRaiz.querySelector('[data-a=acred]'); if (btn) btn.disabled = true;
    const pasos = []; const avance = t => { pasos.push(t); panel(`<p>Completando <b>Cambiar acreditación</b>…</p><small>${pasos.map(escH).join('<br>')}</small>`); enganchar(); };
    try {
      // Datos de Mi Planilla: sirven si el RUT de la pantalla es el del último cliente enviado
      const d = await ultimosDatos();
      const rutD = String(d.rut || '').replace(/[^0-9kK]/g, '').toUpperCase(), pagina = document.body.innerText.replace(/[^0-9kK]/g, '').toUpperCase();
      const mismo = rutD.length > 6 && pagina.includes(rutD);
      const lineas = mismo ? Math.max(1, +d.lineas || 1) : 1, comp = mismo ? String(d.origen || '').trim() : '';
      avance(mismo ? `Cliente de Mi Planilla: ${lineas} ${lineas === 1 ? 'línea' : 'líneas'}${comp ? ', ' + comp : ''}` : 'Este RUT no es el último enviado desde ClaroGo!: se usa 1 línea y la compañía la eliges tú');
      // 1. Abrir el cuadro si no está abierto
      if (!dialogoAcred()) { const b = botonAcred(); if (b) clic(b); for (let i = 0; i < 25 && !lista('Tipo de acreditacion'); i++) await espera(200); }
      if (!lista('Tipo de acreditacion')) throw new Error('no se abrió el cuadro Cambiar acreditación');
      await sinCarga();
      // 2. Tipo de acreditación
      const rT = await elegir('Tipo de acreditacion', ACRED.tipo, () => {}); avance(`Tipo de acreditación: ${rT === true ? '✓ Cliente Competencia' : '✗ ' + rT}`);
      for (let i = 0; i < 20 && !dialogoAcred(); i++) await espera(200);
      await sinCarga();
      // 3. Líneas, antigüedad y cargo fijo
      const rL = await poner('Cantidad de Lineas', String(lineas)); avance(`Cantidad de líneas: ${rL ? '✓ ' + lineas : '✗'}`);
      const rA = await poner('Antiguedad', ACRED.antig); avance(`Antigüedad: ${rA ? '✓ 12 meses' : '✗'}`);
      const rC = await poner('Cargo Fijo', ACRED.cargo); avance(`Cargo fijo: ${rC ? '✓ 30000' : '✗'}`);
      // 4. Compañía donante. La lista del Front trae solo algunas (Entel, Movistar, Otra): si la de la planilla no está, se elige "Otra"
      let rN = 'falta la compañía en Mi Planilla', compVista = comp;
      if (comp) {
        const c = sinTilde(comp);
        rN = await elegir('Nombre Compania', t => !/^selecciona/.test(t) && (t.includes(c) || (t.length > 2 && c.includes(t))), () => {});
        if (rN !== true && /no esta en la lista/.test(sinTilde(String(rN)))) { await espera(400); rN = await elegir('Nombre Compania', t => /^otra/.test(t), () => {}); compVista = `Otra (${comp} no está en la lista del Front)`; }
      }
      avance(`Compañía: ${rN === true ? '✓ ' + compVista : '✗ ' + rN}`);
      // Revisión final: el cuadro debe seguir abierto con los datos puestos (si se cerró, se avisa en vez de decir "listo")
      await espera(300);
      if (!dialogoAcred()) throw new Error('el cuadro Cambiar acreditación se cerró antes de terminar. Vuelve a presionar Autorrellenar evaluación');
      const malos = [rT !== true && 'Tipo de acreditación', !rL && 'Cantidad de líneas', !rA && 'Antigüedad', !rC && 'Cargo fijo', rN !== true && 'Compañía'].filter(Boolean);
      // El botón Evaluar queda marcado: lo presiona el ejecutivo después de revisar
      const ev = [...document.querySelectorAll('button')].find(b => /^\s*evaluar\s*$/i.test(b.textContent.replace(/[^a-zA-Z\s]/g, '')) && visible(b));
      if (ev) { ev.style.boxShadow = '0 0 0 3px #fff, 0 0 0 6px #00b8e6, 0 0 22px rgba(0,184,230,.8)'; setTimeout(() => { ev.style.boxShadow = ''; }, 15000); }
      panel(`<p>${malos.length ? '⚠️' : '✅'} Cambiar acreditación ${malos.length ? 'casi listo' : 'listo'}.</p><small>${pasos.slice(1).map(escH).join('<br>')}</small>`
        + `<small>${malos.length ? 'Falta: <b>' + escH(malos.join(', ')) + '</b>. Complétalo tú y luego presiona Evaluar.' : 'Revisa los datos y presiona tú el botón Evaluar (GoExt no lo presiona).'}</small>`, malos.length ? 0 : 15);
      enganchar();
    } catch (e) {
      panel(`<p>⚠️ GoExt no pudo completar Cambiar acreditación: ${escH(e && e.message || e)}</p>`); enganchar();
    } finally { acOcupado = false; if (btn) btn.disabled = false; }
  }

  async function paso() {
    await leerPedido();
    const enLogin = visible($('#loginUser'));
    if (enLogin) {
      ofrecido = false;
      await pintarLogin(!!pedido);
      if (pedido && intentoLogin < 1) {
        const l = await cuentas();
        if (l.length) { intentoLogin++; entrarCon(l[0]); }   // la cuenta usada más recientemente
      }
      return;
    }
    if (loginPintado) { loginPintado = ''; cerrarPanel(); }
    await recuperarTecleado();
    if (tecleado) ofrecerGuardar();
    const h = location.hash || '';
    capsulaAcred(); revisarArriendo(); revisarValidacion();
    const enFormulario = /datos-cliente/.test(h) && !!campo('RUT');
    if (!enFormulario && panelForm && !llenando) { panelForm = ''; if (host) cerrarPanel(); }
    if (enFormulario && !pedido) { ofrecerLlenar(); return; }
    if (!pedido || fin) return;
    // Con más de un rol, el ejecutivo elige con cuál opera; GoExt espera
    if (visible($('#seleccRol'))) { panel('<p>Elige tu rol y presiona Continuar. GoExt sigue solo con el cliente.</p>'); enganchar(); return; }
    if (enFormulario) {
      fin = true; ultimo = pedido;
      try { await chrome.storage.local.set({ front_ultimo: pedido }); } catch (e) {}
      const d = pedido.datos || {};
      await terminarPedido();
      llenar(d);
      return;
    }
    // Sesión abierta en otra pantalla: se abre "Nueva intención de venta" desde el menú.
    // Los intentos cuentan solo cuando hay clic; mientras el Front carga se espera sin gastar intentos.
    // Si el menú no responde, se va directo a "Datos del cliente".
    if (/#\/home/.test(h) && Date.now() - pasoMenu > 2500 && intentosMenu < 5) {
      const cargando = [...document.querySelectorAll('.block-ui-wrapper.active, .block-ui-spinner, mat-spinner, .mat-progress-spinner')].some(visible);
      if (cargando) return;
      if (intentosMenu === 0) { panel('<p>Abriendo <b>Nueva intención de venta</b>…</p>'); enganchar(); }
      if (intentosMenu >= 2) { pasoMenu = Date.now(); intentosMenu++; location.hash = '#/home/new-intent-sale/datos-cliente'; return; }
      const nueva = () => [...document.querySelectorAll('a.sidebar-navigation__link')].find(a => /nueva intenci/i.test(a.textContent));
      const menu = $('button[aria-label="Abrir menú"]');
      if (!nueva() && !menu) return;   // el Front todavía no termina de cargar
      pasoMenu = Date.now(); intentosMenu++;
      if (menu && !visible(nueva())) { clic(menu); setTimeout(() => { const a = nueva(); if (a) clic(a); }, 450); }
      else clic(nueva());
    }
  }

  try { chrome.storage.local.get('front_ultimo').then(o => { if (o.front_ultimo && !ultimo) ultimo = o.front_ultimo; }); } catch (e) {}
  setInterval(paso, 800);
  window.addEventListener('scroll', () => { if (acHost) capsulaAcred(); }, true); window.addEventListener('resize', () => { if (acHost) capsulaAcred(); });
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.front_pedido && c.front_pedido.newValue) { fin = false; paso(); } });
  paso();
})();

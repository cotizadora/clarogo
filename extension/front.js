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
    raiz.innerHTML = `<style>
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
    </style><div class="p"><div class="t"><i>GoExt ${escH(VER)}</i><span>ClaroGo! en el Front</span><button class="x" data-a="cerrar" title="Cerrar">×</button></div>${html}</div>`;
    clearTimeout(panel.t); if (segundos) panel.t = setTimeout(cerrarPanel, segundos * 1000);
  }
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
  let tecleado = null, ofrecido = false;
  function capturar() {
    const u = $('#loginUser'), p = $('#loginPass');
    if (u && p && u.value.trim() && p.value) tecleado = { rut: u.value.trim(), pass: p.value };
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#loginBtn')) capturar(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && (e.target.id === 'loginUser' || e.target.id === 'loginPass')) capturar(); }, true);
  document.addEventListener('submit', capturar, true);

  async function ofrecerGuardar() {
    if (!tecleado || ofrecido) return; ofrecido = true;
    const t = tecleado; tecleado = null;
    const l = await cuentas(); const ya = l.find(c => c.rut === t.rut);
    if (ya && ya.pass === t.pass) { usada(t.rut); return; }
    panel(`<p>${ya ? 'Cambiaste la contraseña de' : '¿Quieres que GoExt recuerde la contraseña de'} <b>${escH(t.rut)}</b>${ya ? '. ¿La actualizo para entrar más rápido?' : ' para entrar más rápido al Front cuando se cierre la sesión?'}</p>
      <div class="fila"><button class="b" data-a="guardar">${ya ? 'Actualizar' : 'Sí, guardar'}</button><button class="b g" data-a="cerrar">Ahora no</button></div>
      <small>Queda guardada solo en este computador, dentro de GoExt. Puedes olvidarla cuando quieras desde la pantalla de inicio de sesión del Front.</small>`);
    raiz.querySelector('[data-a=guardar]').onclick = async () => { await guardarCuenta(t.rut, t.pass); panel('<p>✅ Contraseña guardada. La próxima vez GoExt te deja entrar con un clic.</p>', 5); enganchar(); };
    enganchar();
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
  function cerrarLista() {
    const a = document.activeElement || document.body;
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
    const f = document.querySelector('.cdk-overlay-backdrop'); if (f) clic(f);
  }
  async function elegir(etiqueta, clave, avance) {
    const prueba = OPCION[clave]; if (!prueba) return 'sin regla';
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
        Correo: await poner('Email', d.mail)
      });
      // 4. Revisión final: si el Front volvió a limpiar algo, se completa otra vez
      await espera(1200); await sinCarga();
      if (rC === true && !OPCION[tc](sinTilde((lista('Tipo de Cliente') || document.body).textContent))) rC = await elegir('Tipo de Cliente', tc, avance);
      if (rV === true && !OPCION[tv](sinTilde((lista('Tipo de Venta') || document.body).textContent))) rV = await elegir('Tipo de Venta', tv, avance);
      for (const [k, et, v] of [['Nombre', 'Nombre', d.nombre], ['Apellido', 'Apellido', d.apellido], ['Correo', 'Email', d.mail]]) { const c = campo(et); if (v && c && !c.value) res[k] = await poner(et, v); }
      const malos = Object.entries(res).filter(([, ok]) => !ok).map(([k]) => k);
      if (rC !== true) malos.push('Tipo de Cliente'); if (rV !== true) malos.push('Tipo de Venta');
      panelForm = 'listo';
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
    if (tecleado) ofrecerGuardar();
    const h = location.hash || '';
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
    // Sesión abierta en otra pantalla: se abre el menú y se toma "Nueva intención de venta"
    if (/#\/home/.test(h) && Date.now() - pasoMenu > 6000 && intentosMenu < 3) {
      intentosMenu++;
      const link = [...document.querySelectorAll('a.sidebar-navigation__link')].find(a => /nueva intenci/i.test(a.textContent));
      if (link) { pasoMenu = Date.now(); link.click(); return; }
      const menu = $('button[aria-label="Abrir menú"]');
      if (menu) { menu.click(); setTimeout(() => { const a = [...document.querySelectorAll('a.sidebar-navigation__link')].find(x => /nueva intenci/i.test(x.textContent)); if (a) { pasoMenu = Date.now(); a.click(); } }, 500); }
    }
  }

  try { chrome.storage.local.get('front_ultimo').then(o => { if (o.front_ultimo && !ultimo) ultimo = o.front_ultimo; }); } catch (e) {}
  setInterval(paso, 800);
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.front_pedido && c.front_pedido.newValue) { fin = false; paso(); } });
  paso();
})();

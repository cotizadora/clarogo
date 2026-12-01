// GoExt en el Front de ventas (fvc-prod.clarovtrcloud.com)
// 1. Evaluar en Front: ClaroGo! deja un pedido (front_pedido) con RUT, nombre, apellido, móvil y correo del cliente.
//    Si la sesión se cerró, se entra con la cuenta guardada; luego se abre "Nueva intención de venta" y se completan los datos.
// 2. Cuentas: al iniciar sesión a mano, GoExt ofrece guardar el RUT y la contraseña del ejecutivo para entrar más rápido.
//    Quedan solo en este computador, dentro de la extensión (nunca pasan a ClaroGo!, a la planilla ni a GitHub).
(() => {
  if (window.top !== window) return;
  const $ = s => document.querySelector(s);
  const visible = el => !!el && el.getClientRects().length > 0;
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
    </style><div class="p"><div class="t"><i>GoExt</i><span>ClaroGo! en el Front</span><button class="x" data-a="cerrar" title="Cerrar">×</button></div>${html}</div>`;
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

  function completarFormulario(d) {
    const rut = campo('RUT'); if (!rut) return false;
    escribir(rut, d.rut || '');
    if (d.nombre) escribir(campo('Nombre'), d.nombre);
    if (d.apellido) escribir(campo('Apellido'), d.apellido);
    const mov = campo('Movil');
    if (mov && d.tel) escribir(mov, /^\s*\+56/.test(mov.value) ? '+56' + d.tel : d.tel);
    if (d.mail) escribir(campo('Email'), d.mail);
    return true;
  }

  // ---------- Listas desplegables (Tipo de Cliente y Tipo de Venta) ----------
  const espera = ms => new Promise(s => setTimeout(s, ms));
  // Cómo se reconoce cada opción en la lista del Front (sin tildes y en minúsculas)
  const OPCION = {
    natural: t => /persona natural/.test(t) || (/natural/.test(t) && !/juridic/.test(t)),
    port: t => /porta/.test(t) && !/pre/.test(t) && (t.match(/pos/g) || []).length >= 2,
    portpre: t => /porta/.test(t) && /pre.*pos/.test(t),
    ln: t => /(venta|linea) nueva|nueva linea/.test(t),
    migra: t => /migra/.test(t)
  };
  const NOMBRE_OPCION = { natural: 'Persona natural', port: 'Portabilidad post-post', portpre: 'Portabilidad pre-post', ln: 'Venta nueva', migra: 'Migración' };
  function lista(etiqueta) {
    const b = sinTilde(etiqueta);
    return [...document.querySelectorAll('mat-form-field, .mat-form-field')].find(ff => { const l = ff.querySelector('mat-label, label'); return l && sinTilde(l.textContent).startsWith(b) && ff.querySelector('mat-select'); });
  }
  async function elegir(etiqueta, clave) {
    const prueba = OPCION[clave]; if (!prueba) return false;
    // La lista de Tipo de Venta se carga después de elegir el Tipo de Cliente: se espera hasta 6 segundos
    for (let i = 0; i < 30; i++) {
      const ff = lista(etiqueta);
      const sel = ff && ff.querySelector('mat-select');
      if (sel && sel.getAttribute('aria-disabled') !== 'true') {
        if (prueba(sinTilde(sel.textContent))) return true;   // ya estaba elegida
        (ff.querySelector('.mat-select-trigger') || sel).click();
        for (let j = 0; j < 15; j++) {
          await espera(200);
          const ops = [...document.querySelectorAll('.cdk-overlay-container mat-option, .cdk-overlay-container .mat-option')].filter(visible);
          if (!ops.length) continue;
          const op = ops.find(o => prueba(sinTilde(o.textContent)));
          if (op) { op.click(); await espera(400); return true; }
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
          const fondo = document.querySelector('.cdk-overlay-backdrop'); if (fondo) fondo.click();
          return false;
        }
      }
      await espera(200);
    }
    return false;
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
    if (!pedido || fin) return;
    // Con más de un rol, el ejecutivo elige con cuál opera; GoExt espera
    if (visible($('#seleccRol'))) { panel('<p>Elige tu rol y presiona Continuar. GoExt sigue solo con el cliente.</p>'); enganchar(); return; }
    const h = location.hash || '';
    if (/datos-cliente/.test(h) && campo('RUT')) {
      const d = pedido.datos || {};
      if (completarFormulario(d)) {
        fin = true; const n = [d.nombre, d.apellido].filter(Boolean).join(' ');
        await terminarPedido();
        panel(`<p>Completando los datos de <b>${escH(n || d.rut)}</b>…</p>`); enganchar();
        const tc = d.tcli || 'natural', tv = d.tventa || 'port';
        const okC = await elegir('Tipo de Cliente', tc);
        const okV = okC && await elegir('Tipo de Venta', tv);
        // Los datos de texto se vuelven a escribir por si el Front los limpió al cambiar el tipo
        completarFormulario(d);
        const falta = [!okC && `Tipo de Cliente (${NOMBRE_OPCION[tc]})`, !okV && `Tipo de Venta (${NOMBRE_OPCION[tv]})`].filter(Boolean);
        panel(`<p>✅ Datos de <b>${escH(n || d.rut)}</b> listos en el formulario.</p>`
          + (falta.length ? `<small>No pude elegir ${escH(falta.join(' ni '))}. Elígelo tú y presiona Validar.</small>` : `<small>${escH(NOMBRE_OPCION[tc])} · ${escH(NOMBRE_OPCION[tv])}. Revisa los datos y presiona Validar.</small>`), falta.length ? 20 : 12);
        enganchar();
      }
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

  setInterval(paso, 800);
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.front_pedido && c.front_pedido.newValue) { fin = false; paso(); } });
  paso();
})();

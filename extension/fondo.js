importScripts('tipos.js');   // tipificaciones compartidas con la ventanita
// GoExt (extensión de ClaroGo!): abre WhatsApp Web con el cliente y el mensaje.
// Modo rápido (experimental): si WhatsApp Web ya está abierto, presiona "Nuevo chat", busca el número,
// abre el chat y deja el mensaje escrito, sin recargar. Si algo no calza, recarga la pestaña como antes.
// El mensaje nunca se envía solo: el ejecutivo lo revisa y presiona Enter.

// Se ejecuta dentro de la pestaña de WhatsApp Web. Devuelve 'ok' o el motivo por el que no pudo.
async function chatRapido(numero, texto, img) {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const hasta = async (fn, ms = 3000) => { const fin = Date.now() + ms; while (Date.now() < fin) { const v = fn(); if (v) return v; await esperar(100); } return null; };
  const visible = el => !!el && el.getClientRects().length > 0;
  const pegar = (el, txt) => {
    el.focus();
    const dt = new DataTransfer(); dt.setData('text/plain', txt);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  };
  try {
    if (!document.querySelector('#side, #pane-side')) return 'sin-sesion';
    // 1. Botón "Nuevo chat"
    const nuevo = document.querySelector('[data-icon="new-chat-outline"], [data-icon="new-chat"], [aria-label="Nuevo chat"], [title="Nuevo chat"], [aria-label="New chat"], [title="New chat"]');
    if (!nuevo) return 'sin-boton';
    // 2. Buscador del panel de nuevo chat: el cuadro que se hace visible después de presionar el botón
    const antes = new Set([...document.querySelectorAll('[contenteditable="true"], input[type="text"]')].filter(visible));
    (nuevo.closest('button, [role="button"]') || nuevo).click();
    const buscador = await hasta(() => [...document.querySelectorAll('[contenteditable="true"], input[type="text"]')].find(e => visible(e) && !antes.has(e) && !e.closest('footer')) || null);
    if (!buscador) return 'sin-buscador';
    buscador.focus();
    if (buscador.isContentEditable) document.execCommand('insertText', false, numero); else { buscador.value = numero; buscador.dispatchEvent(new Event('input', { bubbles: true })); }
    // 3. Resultado: solo si hay exactamente un resultado (así nunca se abre el chat de otra persona)
    const panel = buscador.closest('[tabindex="-1"]') || buscador.parentElement.parentElement.parentElement.parentElement;
    await esperar(900);
    const resultados = await hasta(() => { const r = [...panel.querySelectorAll('[role="listitem"], [role="row"], [role="button"][tabindex]')].filter(e => visible(e) && /\d|[a-z]/i.test(e.textContent) && !e.contains(buscador)); return r.length ? r : null; }, 2500);
    if (!resultados) return 'sin-resultados';
    const reales = resultados.filter(e => !/(nuevo grupo|nueva comunidad|new group|new community|contactos en whatsapp|contacts on whatsapp)/i.test(e.textContent));
    if (reales.length !== 1) return 'resultados-' + reales.length;
    (reales[0].querySelector('[role="gridcell"], span[title]') || reales[0]).click();
    // 4. Cuadro para escribir del chat abierto
    const cajaActual = () => document.querySelector('footer [contenteditable="true"]');
    if (!await hasta(cajaActual, 3000)) return 'sin-caja';
    // WhatsApp termina de cargar el chat (y su borrador) un instante después de mostrarlo:
    // se espera, se pega y se revisa que el mensaje siga ahí. Si WhatsApp lo borró, se vuelve a pegar.
    await esperar(700);
    const inicio = texto.replace(/\s+/g, ' ').trim().slice(0, 25);
    const estaPegado = c => c && c.textContent.replace(/\s+/g, ' ').includes(inicio);
    // 5. La lámina: se pega como imagen en el chat; WhatsApp abre su vista previa lista para enviar
    const adjuntar = async () => {
      if (!img) return 'ok';
      try {
        const [cab, b64] = String(img).split(','), tipo = (cab.match(/data:([^;]+)/) || [])[1] || 'image/png';
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const archivo = new File([u], 'lamina-plan.' + (tipo.includes('jpeg') ? 'jpg' : 'png'), { type: tipo });
        const caja = cajaActual(); if (!caja) return 'ok-sin-lamina';
        const antes = new Set([...document.querySelectorAll('img')]), editAntes = new Set([...document.querySelectorAll('[contenteditable="true"]')]);
        caja.focus();
        const dt = new DataTransfer(); dt.items.add(archivo);
        caja.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        // Se da por adjuntada si aparece la vista previa (una imagen nueva en la página)
        const vista = await hasta(() => [...document.querySelectorAll('img')].find(i => !antes.has(i) && visible(i) && /^blob:|^data:/.test(i.src)) || null, 3500);
        if (!vista) return 'ok-sin-lamina';
        // WhatsApp copia el mensaje escrito como pie de la imagen: se vacía, para que la lámina vaya sola
        // (el mensaje ya va aparte). Se revisa un momento, porque WhatsApp puede llenarlo un instante después.
        const pie = () => [...document.querySelectorAll('[contenteditable="true"]')].find(e => e !== cajaActual() && !e.closest('footer') && visible(e) && estaPegado(e));
        for (let i = 0; i < 8; i++) {
          const p = pie();
          if (p) {
            p.focus();
            document.execCommand('selectAll', false, null);
            document.execCommand('delete', false, null);
            if (p.textContent.trim()) { p.textContent = ''; p.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' })); }
          }
          await esperar(250);
        }
        return 'ok';
      } catch (e) { return 'ok-sin-lamina'; }
    };
    let c0 = cajaActual();
    if (c0 && c0.textContent.trim() && !estaPegado(c0)) return adjuntar();   // ya había un borrador del ejecutivo: no se pisa
    for (let i = 0; i < 5; i++) {
      const caja = cajaActual();
      if (!caja) { await esperar(300); continue; }
      if (!estaPegado(caja)) {
        if (caja.textContent.trim()) return adjuntar();
        pegar(caja, texto);
        await esperar(250);
        if (!caja.textContent.trim()) document.execCommand('insertText', false, texto);
      }
      await esperar(800);
      const ahora = cajaActual();
      if (estaPegado(ahora)) { await esperar(600); if (estaPegado(cajaActual())) return adjuntar(); }
    }
    return estaPegado(cajaActual()) ? adjuntar() : 'ok-sin-texto';
  } catch (e) { return 'error: ' + e.message; }
}

function avisoLamina() {
  try {
    const id = 'cg-lamina-' + Date.now();
    chrome.notifications.create(id, { type: 'basic', iconUrl: 'icono-128.png', title: 'GoExt: falta la imagen del plan', message: 'WhatsApp no aceptó pegarla sola. Ya está copiada: haz clic en el chat y presiona Ctrl+V.', priority: 2 });
    setTimeout(() => chrome.notifications.clear(id), 12000);
  } catch (e) {}
}
// Se ejecuta dentro de WhatsApp Web ya cargado con el chat y el mensaje escrito (pestaña nueva o recargada):
// pega la lámina como imagen y deja la vista previa lista para enviar. Devuelve 'esperar' si el chat aún no carga.
async function soloLamina(texto, img) {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const visible = el => !!el && el.getClientRects().length > 0;
  const cajaActual = () => document.querySelector('footer [contenteditable="true"]');
  if (!cajaActual()) return 'esperar';
  const inicio = texto.replace(/\s+/g, ' ').trim().slice(0, 25);
  const estaPegado = c => c && c.textContent.replace(/\s+/g, ' ').includes(inicio);
  // WhatsApp escribe el mensaje del enlace un instante después de mostrar el chat
  for (let i = 0; i < 24 && inicio && !estaPegado(cajaActual()); i++) await esperar(250);
  if (document.documentElement.dataset.cgLamina) return 'ok';   // ya se adjuntó en esta carga
  document.documentElement.dataset.cgLamina = '1';
  try {
    const [cab, b64] = String(img).split(','), tipo = (cab.match(/data:([^;]+)/) || [])[1] || 'image/png';
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const archivo = new File([u], 'lamina-plan.' + (tipo.includes('jpeg') ? 'jpg' : 'png'), { type: tipo });
    const caja = cajaActual(); if (!caja) return 'ok-sin-lamina';
    const antes = new Set([...document.querySelectorAll('img')]);
    caja.focus();
    const dt = new DataTransfer(); dt.items.add(archivo);
    caja.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    let vista = null; for (let i = 0; i < 14 && !vista; i++) { await esperar(250); vista = [...document.querySelectorAll('img')].find(x => !antes.has(x) && visible(x) && /^blob:|^data:/.test(x.src)); }
    if (!vista) return 'ok-sin-lamina';
    // El mensaje ya va aparte: se vacía el pie de la imagen si WhatsApp lo copió ahí
    for (let i = 0; i < 8; i++) {
      const pie = [...document.querySelectorAll('[contenteditable="true"]')].find(e => e !== cajaActual() && !e.closest('footer') && visible(e) && estaPegado(e));
      if (pie) { pie.focus(); document.execCommand('selectAll', false, null); document.execCommand('delete', false, null); }
      await esperar(250);
    }
    return 'ok';
  } catch (e) { return 'ok-sin-lamina'; }
}
// Espera a que WhatsApp Web cargue el chat en esa pestaña (hasta 45 segundos) y adjunta la lámina
async function laminaAlCargar(tabId, texto, img) {
  if (!/^data:image\/(png|jpeg);base64,/.test(String(img || ''))) return;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  await esperar(2500);
  for (let i = 0; i < 30; i++) {
    try {
      const t = await chrome.tabs.get(tabId);
      if (t.status === 'complete') {
        const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: soloLamina, args: [texto, img] });
        if (r && r.result === 'ok') return;
        if (r && r.result === 'ok-sin-lamina') return avisoLamina();
      }
    } catch (e) {}
    await esperar(1500);
  }
  avisoLamina();
}
async function abrirWhatsApp(url, img) {
  if (!/^https:\/\/web\.whatsapp\.com\/send\?/.test(url)) return false;
  const u = new URL(url), numero = u.searchParams.get('phone') || '', texto = u.searchParams.get('text') || '';
  const tabs = (await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' })).sort((a, b) => a.id - b.id);
  // WhatsApp no estaba abierto: pestaña nueva con el mensaje y, cuando cargue el chat, se adjunta la lámina
  if (!tabs.length) { const nt = await chrome.tabs.create({ url, active: true }); if (img) laminaAlCargar(nt.id, texto, img); return 'nueva'; }
  const t = tabs[0];
  await chrome.tabs.update(t.id, { active: true });
  await chrome.windows.update(t.windowId, { focused: true });
  let modo = 'recarga';
  try {
    const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: chatRapido, args: [numero, texto, /^data:image\/(png|jpeg);base64,/.test(String(img || '')) ? img : ''] });
    // 'ok-sin-lamina': el chat y el mensaje quedaron; la lámina queda en el portapapeles para Ctrl+V
    if (r && (r.result === 'ok' || r.result === 'ok-sin-lamina')) modo = 'rapido';
    // WhatsApp no aceptó la imagen pegada: queda copiada y se avisa para pegarla a mano
    if (r && r.result === 'ok-sin-lamina' && img) avisoLamina();
  } catch (e) {}
  // Modo rápido no calzó: se recarga WhatsApp con el mensaje y, cuando cargue el chat, se adjunta la lámina
  if (modo !== 'rapido') { await chrome.tabs.update(t.id, { url, active: true }); if (img) laminaAlCargar(t.id, texto, img); }
  return modo;
}

// Al instalar o activar una versión nueva, las pestañas de ClaroGo! ya abiertas quedan desconectadas de la extensión.
// Se les vuelve a poner el puente para que el Rutificador y el Historial sigan funcionando sin tener que recargar.
chrome.runtime.onInstalled.addListener(async d => {
  if (d && d.reason !== 'install' && d.reason !== 'update') return;
  try {
    const tabs = await chrome.tabs.query({ url: 'https://cotizadora.github.io/clarogo/*' });
    for (const t of tabs) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['puente.js'] }).catch(() => {});
  } catch (e) {}
  conectarGenesys();
});
// Las pestañas de Genesys que ya estaban abiertas no reciben el vigilante de llamadas hasta recargarlas:
// se les pone al instalar, al actualizar y al abrir el navegador, en todos sus marcos.
async function conectarGenesys() {
  try {
    const tabs = await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] });
    for (const t of tabs) chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: true }, files: ['llamada.js'] }).catch(() => {});
  } catch (e) {}
}
chrome.runtime.onStartup.addListener(() => setTimeout(conectarGenesys, 5000));

// Llamada nueva en Genesys (llamada.js): se anota la hora de la llamada (sirve para saber si el cliente cortó
// apenas contestó) y Genesys pasa al frente, maximizado: la llamada es la prioridad.
// GoExt no abre ventanas nuevas ni su ventanita: solo trae al frente la pestaña de Genesys que ya está abierta.
let ultimaLlamadaClave = '', ultimaLlamadaTs = 0;
async function abrirPorLlamada(msg, tabOrigen) {
  // Genesys tiene varios marcos: la misma llamada puede avisar más de una vez
  if (msg.clave === ultimaLlamadaClave && Date.now() - ultimaLlamadaTs < 60000) return;
  ultimaLlamadaClave = msg.clave; ultimaLlamadaTs = Date.now();
  traerGenesys(tabOrigen);   // primero Genesys al frente, sin esperar nada más
  try { await chrome.storage.local.set({ ultima_llamada: { ts: Date.now(), clave: msg.clave, tel: msg.tel, origen: String(msg.origen || ''), rut: String(msg.rut || '') } }); } catch (e) {}
}
// Pone la pestaña de Genesys al frente: activa la pestaña, restaura y maximiza la ventana y le da el foco.
// Solo el aviso verde dentro de Genesys: sin aviso de Windows (Eduardo lo pidió así, el verde basta).
async function traerGenesys(tabOrigen) {
  try {
    let t = null;
    if (tabOrigen && tabOrigen.id) { try { t = await chrome.tabs.get(tabOrigen.id); } catch (e) { t = null; } }
    if (!t) t = (await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] })).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];
    if (!t) return;
    await chrome.tabs.update(t.id, { active: true });
    const win = await chrome.windows.get(t.windowId);
    if (win.state === 'minimized') await chrome.windows.update(t.windowId, { state: 'normal' });
    await chrome.windows.update(t.windowId, { state: 'maximized', focused: true, drawAttention: true });
    chrome.scripting.executeScript({ target: { tabId: t.id }, func: avisoLlamada }).catch(() => {});
  } catch (e) {}
}
// Dentro de Genesys: recuadro verde "LLAMADA ENTRANTE" arriba al centro. Se va al mover el mouse o a los 6 segundos.
function avisoLlamada() {
  if (document.getElementById('goext-entrante')) return;
  const caja = document.createElement('div');
  caja.id = 'goext-entrante';
  caja.style.cssText = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483647;padding:16px 30px;border-radius:18px;background:#14804a;color:#fff;text-align:center;font:800 28px/1.3 "Segoe UI",system-ui,sans-serif;white-space:nowrap;box-shadow:0 18px 50px rgba(0,0,0,.45);border:4px solid rgba(255,255,255,.9);transition:opacity .6s;pointer-events:none';
  caja.textContent = '📞 LLAMADA ENTRANTE';
  document.documentElement.appendChild(caja);
  let listo = false;
  const cerrar = () => { if (listo) return; listo = true; caja.style.opacity = '0'; setTimeout(() => caja.remove(), 650); ['mousemove', 'mousedown', 'keydown'].forEach(t => window.removeEventListener(t, cerrar, true)); };
  setTimeout(() => ['mousemove', 'mousedown', 'keydown'].forEach(t => window.addEventListener(t, cerrar, true)), 1200);
  setTimeout(cerrar, 6000);
}
// Llamada cortada: Genesys muestra la tipificación al terminar la llamada. Si el ejecutivo no presionó Desconectar
// en los últimos segundos, fue el cliente quien cortó: alerta roja al centro, encima de cualquier pestaña.
// Al abrir GoExt con el ícono en los 2 minutos siguientes, el motivo "Corte de llamado" aparece listo.
let ultimoFin = 0;
// Aviso de llamada cortada: recuadro chico abajo a la derecha (no tapa el centro de la pantalla) con botones para
// tipificar ahí mismo: "Conforme con su compañía" y las 6 tipificaciones que más usa el ejecutivo.
// No se cierra al mover el mouse: se cierra al tipificar, con la X, con Esc o solo a los 2 minutos.
function avisoCortada(temprano, botones) {
  const viejo = document.getElementById('goext-cortada'); if (viejo) viejo.remove();
  const host = document.createElement('div'); host.id = 'goext-cortada';
  host.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483647';
  const r = host.attachShadow({ mode: 'open' });
  r.innerHTML = `<style>
    .c{width:300px;padding:12px 12px 10px;border-radius:16px;background:#fff;color:#1f2937;font:600 13px/1.35 "Segoe UI",system-ui,sans-serif;
      box-shadow:0 14px 34px rgba(15,23,42,.28),0 0 0 2px #c00000;position:relative;animation:entra .35s cubic-bezier(.2,.8,.2,1) both}
    @keyframes entra{from{transform:translateY(16px)}to{transform:none}}
    .t{display:flex;align-items:center;gap:6px;font-weight:800;color:#c00000;font-size:15px;margin:0 22px 2px 0}
    .s{color:#4b5563;font-size:12px;margin-bottom:8px}
    .g{display:grid;grid-template-columns:1fr 1fr;gap:5px}
    button{font:700 12px "Segoe UI",system-ui,sans-serif;border:1.5px solid #f0b4b4;border-radius:999px;padding:6px 8px;cursor:pointer;background:#fff5f5;color:#8a0000;text-align:center;line-height:1.15;transition:transform .12s}
    button:hover{transform:translateY(-1px);background:#ffe5e5}
    button.cf{grid-column:1/-1;background:#c00000;color:#fff;border-color:#c00000}
    button.o{grid-column:1/-1;background:#fff;color:#4b5563;border-color:#d1d5db}
    button[disabled]{opacity:.6;cursor:wait}
    .x{position:absolute;top:6px;right:6px;border:0;background:transparent;color:#6b7280;font-size:18px;padding:0 6px}
    .m{margin-top:6px;font-size:12px;min-height:1em}
  </style><div class="c"><button class="x" title="Cerrar" data-x>×</button>
    <div class="t">📵 Llamada cortada</div>
    <div class="s">${temprano ? 'El cliente cortó apenas contestó.' : 'El cliente cortó.'} Tipifica aquí mismo:</div>
    <div class="g">${botones.map(b => `<button data-id="${b.id}" class="${b.id === 'cf' ? 'cf' : ''}" title="${b.t}">${b.t}</button>`).join('')}
    <button class="o" data-otra>Otra tipificación (abrir GoExt)</button></div><div class="m"></div></div>`;
  document.documentElement.appendChild(host);
  const msg = r.querySelector('.m');
  let listo = false;
  const cerrar = () => { if (listo) return; listo = true; host.remove(); window.removeEventListener('keydown', esc, true); };
  const esc = e => { if (e.key === 'Escape') cerrar(); };
  window.addEventListener('keydown', esc, true);
  r.querySelector('[data-x]').onclick = cerrar;
  r.querySelector('[data-otra]').onclick = () => { try { chrome.runtime.sendMessage({ tipo: 'abrir-goext' }); } catch (e) {} cerrar(); };
  r.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
    r.querySelectorAll('button').forEach(x => x.disabled = true); msg.textContent = 'Tipificando…';
    let res = null; try { res = await chrome.runtime.sendMessage({ tipo: 'tipificar-corte', id: b.dataset.id }); } catch (e) {}
    msg.textContent = res && res.ok ? '✅ ' + res.texto : '⚠️ ' + ((res && res.texto) || 'GoExt no respondió. Tipifica desde la ventanita de GoExt.');
    if (res && res.ok) setTimeout(cerrar, 2500); else r.querySelectorAll('button').forEach(x => x.disabled = false);
  });
  setTimeout(cerrar, 120000);
}
// ── Tipificar una llamada cortada desde el aviso (sin ir a Genesys) ──
// Mismo flujo que la ventanita de GoExt: 1) pide el código en Genesys (conclusion.js lo marca en el recuadro
// "Códigos de conclusión", nunca presiona Listo) y 2) llena y envía el formulario de no venta (formas.js),
// en una pestaña de atrás si el envío automático está activo. Las ventas solo marcan Genesys.
const NV_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeWwyqN1vbUn3wOvHTImDsNFbUwVvG0rijrWWggigDqOrgJHQ/viewform';
const COMPANIAS_NV = ['WOM', 'ENTEL', 'MOVISTAR', 'MUNDO PACIFICO'];
const POR_DEFECTO_CORTE = ['cs', 'cc', 'mu', 'bz', 'vl', 'nm'];
// Botones del aviso: "Conforme con su compañía" y las 6 más usadas por este ejecutivo (sin "Otro", que pide escribir)
async function botonesCorte() {
  let uso = {}; try { uso = (await chrome.storage.local.get('nvUso')).nvUso || {}; } catch (e) {}
  const desde = Date.now() - 30 * 864e5, puntos = id => (uso[id] || []).filter(t => t > desde).length;
  const top = TIPOS.filter(x => x.id !== '__otro' && x.id !== 'cf' && puntos(x.id) > 0).sort((a, b) => puntos(b.id) - puntos(a.id)).map(x => x.id);
  POR_DEFECTO_CORTE.forEach(id => { if (top.length < 6 && !top.includes(id)) top.push(id); });
  return [TIPOS.find(x => x.id === 'cf'), ...top.slice(0, 6).map(id => TIPOS.find(x => x.id === id))].filter(Boolean).map(x => ({ id: x.id, t: x.t }));
}
// Corte de llamada más usado en los últimos 30 días: "Corta en el saludo" (cs) o "Corta en conversación" (cc). Si empatan, en el saludo.
async function corteMasUsado() {
  let uso = {}; try { uso = (await chrome.storage.local.get('nvUso')).nvUso || {}; } catch (e) {}
  const desde = Date.now() - 30 * 864e5, puntos = id => (uso[id] || []).filter(t => t > desde).length;
  return puntos('cc') > puntos('cs') ? 'cc' : 'cs';
}
let avisoTab = 0;
async function tipificarCorte(id) {
  const tp = TIPOS.find(x => x.id === id && x.id !== '__otro'); if (!tp) return { ok: false, texto: 'Tipificación desconocida.' };
  let o = {}; try { o = await chrome.storage.local.get(['ultima_llamada', 'nv-auto', 'nv-aviso', 'nvUso']); } catch (e) {}
  const u = o.ultima_llamada || {}, d = u.d || {};
  const tel = String(u.tel || String(u.clave || '').split('|')[0] || '').replace(/\D/g, '').slice(-9);
  const origen = String(u.origen || d.Segment_of_Origin || '').toUpperCase(), comp = COMPANIAS_NV.find(c => origen.includes(c)) || '';
  const rut = String(u.rut || d.RUT_PERSONA || '').trim().replace(/^[0.]+(?=[1-9])/, '');
  // 1. Código en Genesys
  if (tp.gc) { try { await chrome.storage.local.set({ gc_pendiente: { codigo: tp.gc, tel, ts: Date.now() } }); } catch (e) {} }
  // Cuenta para "Más usados" y la llamada queda como tipificada
  try { const uso = o.nvUso || {}; uso[id] = [...(uso[id] || []), Date.now()].slice(-60); await chrome.storage.local.set({ nvUso: uso }); if (u.ts) { u.tipificada = true; await chrome.storage.local.set({ ultima_llamada: u }); } } catch (e) {}
  quitarAvisosCorte();
  // Venta: solo Genesys (la venta se registra en Ingreso de Venta)
  if (!tp.f) return { ok: true, texto: `${tp.t}: marcado en Genesys. Registra la venta en Ingreso de Venta.` };
  // 2. Formulario de no venta (mismos campos que la ventanita)
  const f = tp.f, p = [];
  if (f.s === 'SI') {
    p.push(['entry.1000912384', 'SI'], ['entry.1400459439', f.m]);
    if (rut) p.push(['entry.982064239', rut]);
    if (tel) p.push(['entry.1431051709', tel]);
    p.push(['entry.512490978', '1']);
    if (comp) p.push(['entry.322646471', comp]);
  } else {
    p.push(['entry.1000912384', 'No'], ['entry.1655228490', 'NO']);
    if (tel) p.push(['entry.1534465510', tel]);
    if (f.m === '__otro') p.push(['entry.335135472', '__other_option__'], ['entry.335135472.other_option_response', f.o || tp.t]); else p.push(['entry.335135472', f.m]);
    if (comp && /CONFORME CON COMPA/.test(f.m)) p.push(['entry.46466138', comp]);
    if (comp && /PAGA MENOS/.test(f.m)) p.push(['entry.1557285403', comp]);
  }
  const url = NV_FORM_URL + '?usp=pp_url&' + p.map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const auto = o['nv-auto'] !== false;
  try { await chrome.storage.local.remove('nv_enviado'); } catch (e) {}
  try { await chrome.storage.local.set({ nv_pedido: { ts: Date.now(), auto, aviso: o['nv-aviso'] !== false, resumen: tp.t + (tel ? ' · ' + tel : ''), tel, motivo: tp.t } }); } catch (e) {}
  let tab = null;
  try { tab = (await chrome.tabs.query({ url: 'https://docs.google.com/forms/*' })).filter(t => String(t.url || t.pendingUrl || '').includes('1FAIpQLSeWwyqN1vbUn3wOvHTImDsNFbUwVvG0rijrWWggigDqOrgJHQ')).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0] || null; } catch (e) {}
  // Con envío automático el formulario se llena atrás y el ejecutivo sigue donde estaba; si no, se le muestra para enviarlo
  if (tab) await chrome.tabs.update(tab.id, { url, active: !auto }); else await chrome.tabs.create({ url, active: !auto });
  return { ok: true, texto: `${tp.t}: marcado en Genesys${auto ? ' y formulario enviándose' : '. Revisa y envía el formulario'}.` };
}
// Ya se tipificó desde uno de los dos avisos: se quitan el recuadro de la pestaña y la notificación de Windows
async function quitarAvisosCorte() {
  try { if (avisoTab) chrome.scripting.executeScript({ target: { tabId: avisoTab }, func: () => { const a = document.getElementById('goext-cortada'); if (a) setTimeout(() => a.remove(), 2500); } }); } catch (e) {}
  try { const todas = await chrome.notifications.getAll(); Object.keys(todas || {}).filter(k => k.startsWith('cg-corte-')).forEach(k => chrome.notifications.clear(k)); } catch (e) {}
}
// Notificación de Windows (cuando el ejecutivo está en otro programa): Windows permite solo dos botones
let botonesNotif = ['cf', 'cs'];
chrome.notifications.onButtonClicked.addListener((id, i) => {
  if (!String(id).startsWith('cg-corte-')) return;
  tipificarCorte(botonesNotif[i] || 'cf').then(r => { try { chrome.notifications.create('cg-tip-' + Date.now(), { type: 'basic', iconUrl: 'icono-128.png', title: r.ok ? '✅ Llamada tipificada' : 'GoExt', message: r.texto, priority: 1 }); } catch (e) {} });
  chrome.notifications.clear(id);
});
// ¿Sigue la llamada en curso? Busca en la pestaña de Genesys el botón rojo de colgar ("Desconectar") visible y activo.
// Si no lo encuentra (o no puede revisar), responde false y el aviso funciona como antes.
function botonColgarVisible() {
  const re = /desconect|disconnect/i;
  const ver = raiz => {
    for (const el of raiz.querySelectorAll('button,[role="button"],gux-button')) {
      const t = [el.getAttribute('aria-label'), el.getAttribute('title')].join(' ');
      if (re.test(t) && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.getClientRects().length) return true;
    }
    for (const el of raiz.querySelectorAll('*')) if (el.shadowRoot && ver(el.shadowRoot)) return true;
    return false;
  };
  try { return ver(document); } catch (e) { return false; }
}
async function llamadaSigueActiva() {
  try {
    const gs = await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] });
    for (const t of gs) {
      const res = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: botonColgarVisible }).catch(() => []);
      if (res.some(x => x && x.result === true)) return true;
    }
  } catch (e) {}
  return false;
}
let finEsperaDesde = 0;
async function finDeLlamada(desdeEspera) {
  if (Date.now() - ultimoFin < 15000) return;   // una sola alerta por llamada
  if (finEsperaDesde && !desdeEspera) return;   // ya se está esperando que termine esta llamada
  // El tipificador de abajo a la derecha sale solo cuando la llamada terminó de verdad.
  // Si Genesys mostró sus códigos de conclusión con la llamada todavía en curso, se espera (revisando cada 2 segundos, hasta 30 minutos)
  // a que la llamada termine, y recién ahí se revisa si cortó el cliente o el ejecutivo.
  await new Promise(z => setTimeout(z, 1500));
  if (await llamadaSigueActiva()) {
    if (!finEsperaDesde) finEsperaDesde = Date.now();
    if (Date.now() - finEsperaDesde < 30 * 60000) setTimeout(() => finDeLlamada(true), 2000); else finEsperaDesde = 0;
    return;
  }
  finEsperaDesde = 0;
  if (Date.now() - ultimoFin < 15000) return;
  ultimoFin = Date.now();
  let o = {}; try { o = await chrome.storage.local.get(['corte_ejecutivo', 'ultima_llamada', 'op_corte']); } catch (e) {}
  if (o.corte_ejecutivo && Date.now() - o.corte_ejecutivo < 8000) return;   // cortó el ejecutivo
  const temprano = !!(o.ultima_llamada && Date.now() - o.ultima_llamada.ts < 25000);
  try { await chrome.storage.local.set({ corte: { ts: Date.now(), temprano } }); } catch (e) {}
  // Interruptor "Aviso de llamada cortada" de GoExt (activo por defecto): sin él no aparece el recuadro ni la notificación
  if (o.op_corte === false) return;   // activo por defecto
  // El aviso es un recuadro chico abajo a la derecha, con "Conforme con su compañía" y las 6 más usadas.
  // - Navegador al frente: se dibuja en la pestaña que el ejecutivo está mirando.
  // - Ejecutivo en otro programa: GoExt trae al frente la pestaña de Genesys (lo único que puede traer al frente)
  //   y dibuja ahí el recuadro completo. Sin ventanas nuevas.
  // - Si no se pudo dibujar: notificación de Windows de respaldo (Windows solo permite dos botones).
  let dibujado = false, alFrente = true;
  const botones = await botonesCorte();
  // Notificación de Windows: siempre "Conforme con su compañía" y "Corta llamada" (la de corte más usada: en el saludo o en conversación)
  botonesNotif = ['cf', await corteMasUsado()];
  try { const w = await chrome.windows.getLastFocused(); alFrente = !!(w && w.focused); } catch (e) {}
  try {
    let t = null;
    if (alFrente) [t] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    else {
      const gs = (await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] })).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
      t = gs.find(x => /\/\/apps\./.test(x.url || '')) || gs[0] || null;
      if (t) {
        await chrome.tabs.update(t.id, { active: true });
        try { const w = await chrome.windows.get(t.windowId); if (w.state === 'minimized') await chrome.windows.update(t.windowId, { state: 'normal' }); await chrome.windows.update(t.windowId, { focused: true, drawAttention: true }); } catch (e) {}
      }
    }
    if (!t) throw new Error('sin pestaña');
    await chrome.scripting.executeScript({ target: { tabId: t.id }, func: avisoCortada, args: [temprano, botones] });
    avisoTab = t.id; dibujado = true;
  } catch (e) {}
  if (!dibujado) {
    try {
      const id = 'cg-corte-' + Date.now();
      chrome.notifications.create(id, { type: 'basic', iconUrl: 'icono-128.png', title: '📵 LLAMADA CORTADA', message: 'El cliente cortó. Tipifícala con un botón o abre GoExt para ver todas las opciones.', priority: 2, requireInteraction: true, buttons: botonesNotif.map(id => ({ title: (TIPOS.find(x => x.id === id) || {}).t || id })) });
      setTimeout(() => chrome.notifications.clear(id), 120000);
    } catch (x) {}
  }
}
chrome.runtime.onMessage.addListener((msg, _de, responder) => {
  if (msg && msg.tipo === 'llamada' && /^\d{9}$/.test(String(msg.tel || ''))) {
    // Entra otra llamada: el código de Genesys pedido para la anterior deja de valer
    chrome.storage.local.get('gc_pendiente').then(o => { const p = o.gc_pendiente; if (p && (p.tel ? p.tel !== msg.tel && Date.now() - p.ts > 5000 : Date.now() - p.ts > 60000)) chrome.storage.local.remove('gc_pendiente'); }).catch(() => {});
    abrirPorLlamada(msg, _de && _de.tab); setTimeout(() => revisarVersion(false), 5000); return; }
  if (msg && msg.tipo === 'corte-ejecutivo') { chrome.storage.local.set({ corte_ejecutivo: Date.now() }); return; }
  if (msg && msg.tipo === 'fin-llamada') { finDeLlamada(); return; }
  // Botones del aviso de llamada cortada
  if (msg && msg.tipo === 'tipificar-corte') { tipificarCorte(String(msg.id || '')).then(responder, () => responder({ ok: false })); return true; }
  // "Otra tipificación": el ejecutivo pidió abrir la ventanita de GoExt (lo hace él con el clic)
  if (msg && msg.tipo === 'abrir-goext') {
    (async () => { try { await chrome.action.openPopup(); } catch (e) { try { chrome.notifications.create('cg-abrir-' + Date.now(), { type: 'basic', iconUrl: 'icono-128.png', title: 'GoExt', message: 'Abre GoExt con su ícono o con Alt+Shift+G para elegir otra tipificación.', priority: 1 }); } catch (x) {} } })();
    return;
  }
  if (msg && msg.tipo === 'volver-clarogo') { volverAClaroGo(); return; }
  // Al cerrarse la alerta de llamada cortada ya no se abre nada solo: el ejecutivo abre GoExt con el ícono
  if (msg && msg.tipo === 'abrir-tipificacion') return;
  // "Activar versión nueva": se recarga desde el fondo, con la ventana ya cerrada (recargar desde la ventana puede dejarla trabada)
  if (msg && msg.tipo === 'recargar') { setTimeout(() => chrome.runtime.reload(), 400); return; }
  // Pedido del Rutificador: se guarda con la pestaña de la planilla que lo hizo
  if (msg && msg.tipo === 'rutif-pedido') {
    const origen = _de && _de.tab ? _de.tab : null;
    const fondo = !!msg.fondo;   // al pegar el RUT: se busca en segundo plano, sin cambiar de pestaña ni de ventana
    chrome.storage.local.set({ rutif_pedido: { rut: msg.rut, id: msg.id, ts: Date.now(), fondo }, rutif_tab: { tab: origen ? origen.id : 0, ts: Date.now() } }).then(async () => {
      // Si ya hay un Rutificador abierto se usa ese; si no, se abre uno al lado de la planilla
      const URL_RUTIF = 'https://www.nombrerutyfirma.com/';
      let t = null;
      try { t = (await chrome.tabs.query({ url: ['https://www.nombrerutyfirma.com/*', 'https://nombrerutyfirma.com/*'] }))[0] || null; } catch (e) {}
      if (t) { await chrome.tabs.update(t.id, { url: URL_RUTIF, active: !fondo }); if (!fondo) chrome.windows.update(t.windowId, { focused: true }); }
      else chrome.tabs.create(origen ? { url: URL_RUTIF, active: !fondo, index: origen.index + 1, windowId: origen.windowId } : { url: URL_RUTIF, active: !fondo });
    });
    return;
  }
  // Sucursales Chilexpress: ClaroGo! pide una comuna, GoExt abre (o reutiliza) la página de sucursales atrás y la lee
  if (msg && msg.tipo === 'cx-buscar') {
    const comuna = String(msg.comuna || '').slice(0, 60), id = String(msg.id || '').slice(0, 40);
    if (!comuna) return;
    cxBuscar(comuna, id, _de && _de.tab ? _de.tab : null).catch(() => {});
    return;
  }
  // Revisión de deuda: entra a la fila de espera (una a la vez, reutilizando la pestaña del portal)
  if (msg && msg.tipo === 'deuda-fondo') {
    const p = msg.pedido;
    if (!p || !DEUDA_URL[p.comp]) return;
    deudaEncolar({ rut: String(p.rut), comp: p.comp, id: String(p.id || ''), fondo: p.fondo !== false }, _de && _de.tab ? _de.tab : null).catch(() => {});
    return;
  }
  // Después del Rutificador se vuelve a la misma pestaña de Mi Planilla desde donde se pidió
  if (msg && msg.tipo === 'volver-planilla') {
    chrome.storage.local.get('rutif_tab').then(async o => {
      let t = null;
      try { if (o.rutif_tab && o.rutif_tab.tab) t = await chrome.tabs.get(o.rutif_tab.tab); } catch (e) { t = null; }
      if (!t) { const tabs = await chrome.tabs.query({ url: 'https://cotizadora.github.io/clarogo/*' }); t = tabs.find(x => /#control/.test(x.url || '')) || tabs[0]; }
      if (!t) return;
      chrome.tabs.update(t.id, { active: true }); chrome.windows.update(t.windowId, { focused: true });
    }).catch(() => {});
    return;
  }
  // Evaluar en Front: se guarda el cliente y se usa la pestaña del Front que ya esté abierta; si no hay, se abre una al lado de la planilla
  if (msg && msg.tipo === 'front-pedido' && msg.datos) {
    const origen = _de && _de.tab ? _de.tab : null;
    (async () => {
      await chrome.storage.local.set({ front_pedido: { datos: msg.datos, ts: Date.now() } });
      const FRONT = 'https://fvc-prod.clarovtrcloud.com/';
      let t = null;
      try { t = (await chrome.tabs.query({ url: FRONT + '*' })).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0] || null; } catch (e) {}
      if (t) {
        await chrome.tabs.update(t.id, { active: true });
        try { const w = await chrome.windows.get(t.windowId); if (w.state === 'minimized') await chrome.windows.update(t.windowId, { state: 'normal' }); await chrome.windows.update(t.windowId, { focused: true }); } catch (e) {}
        return { ok: true, nueva: false };
      }
      await chrome.tabs.create(origen ? { url: FRONT, active: true, index: origen.index + 1, windowId: origen.windowId } : { url: FRONT, active: true });
      return { ok: true, nueva: true };
    })().then(responder, () => responder({ ok: false }));
    return true;
  }
  if (msg && msg.tipo === 'wa') { abrirWhatsApp(msg.url, msg.img).then(responder, () => responder(false)); return true; }
  if (msg && msg.tipo === 'llamar-genesys' && /^\d{9}$/.test(String(msg.tel || ''))) { llamarEnGenesys(String(msg.tel)).then(responder, () => responder({ ok: false, paso: 'GoExt no pudo marcar en Genesys.' })); return true; }
});

// Aviso de "Tipificación enviada": además del aviso dentro del formulario, una notificación de Windows que se va sola.
// Así aparece siempre, aunque Google cambie de página al enviar.
let ultimoAviso = 0, ultimaPestanaForm = 0, ultimoGenesys = 0;

// Vuelve a la pestaña de Genesys (la usada más recientemente) y enciende el neón en su botón Enviar.
// Solo resalta: nunca presiona Enviar. Si no encuentra el botón, igual deja Genesys a la vista.
async function volverAGenesys() {
  try {
    const tabs = (await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] }))
      .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    if (!tabs.length) return;
    const t = tabs[0];
    await chrome.tabs.update(t.id, { active: true });
    await chrome.windows.update(t.windowId, { focused: true });
    chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: true }, func: neonEnviarGenesys }).catch(() => {});
  } catch (e) {}
}

// Vuelve a la pestaña de ClaroGo! (la de Mi Planilla si hay) para seguir con la siguiente línea de la venta
async function volverAClaroGo() {
  try {
    const tabs = (await chrome.tabs.query({ url: 'https://cotizadora.github.io/clarogo/*' })).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    const t = tabs.find(x => /#control/.test(x.url || '')) || tabs[0]; if (!t) return;
    await chrome.tabs.update(t.id, { active: true }); await chrome.windows.update(t.windowId, { focused: true });
  } catch (e) {}
}

// Corre dentro de cada marco de Genesys. Actúa solo en el recuadro de conclusión (acw-gadgets-wrap-up):
// busca el botón "Listo" (o "Enviar"; también dentro de componentes con shadow DOM) y lo hace brillar sin parar hasta que el ejecutivo lo presiona.
async function neonEnviarGenesys() {
  if (!/acw-gadgets-wrap-up/.test(location.pathname)) return null;
  if (window.__cgNeon) return 'ya';   // ya está encendido en este recuadro
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const visible = e => !!(e.getClientRects && e.getClientRects().length);
  const todos = () => { const out = []; const walk = r => r.querySelectorAll('*').forEach(e => { out.push(e); if (e.shadowRoot) walk(e.shadowRoot); }); walk(document); return out; };
  const buscar = () => todos().filter(e => visible(e) && /^(button|gux-button)$/i.test(e.tagName) || (visible(e) && e.getAttribute && e.getAttribute('role') === 'button'))
    .filter(e => ['listo', 'enviar', 'done', 'submit'].includes(norm(e.textContent)))   // en Genesys el botón se llama "Listo"
    .sort((a, b) => (/gux-button/i.test(b.tagName) ? 1 : 0) - (/gux-button/i.test(a.tagName) ? 1 : 0))[0];
  if (!document.getElementById('cg-neon-estilo')) {
    const st = document.createElement('style'); st.id = 'cg-neon-estilo';
    st.textContent = '@keyframes cgNeonGen{0%,100%{box-shadow:0 0 6px 2px #39ff14,0 0 18px 6px rgba(57,255,20,.75);transform:scale(1)}50%{box-shadow:0 0 14px 5px #39ff14,0 0 34px 14px rgba(57,255,20,.55);transform:scale(1.07)}}';
    (document.head || document.documentElement).appendChild(st);
  }
  // Pone el brillo en el botón (si Genesys lo vuelve a dibujar, se le pone de nuevo en la siguiente vuelta)
  const pintar = el => {
    if (el.dataset.cgNeon) return;
    el.dataset.cgNeon = '1'; el.dataset.cgNeonAntes = el.getAttribute('style') || '';
    el.style.setProperty('animation', 'cgNeonGen 0.9s ease-in-out infinite', 'important');
    el.style.setProperty('outline', '3px solid #39ff14', 'important');
    el.style.setProperty('outline-offset', '3px');
    el.style.setProperty('border-radius', '8px');
    el.style.setProperty('position', 'relative');
    el.style.setProperty('z-index', '10');
  };
  const limpiar = () => todos().filter(e => e.dataset && e.dataset.cgNeon).forEach(e => { const a = e.dataset.cgNeonAntes; if (a) e.setAttribute('style', a); else e.removeAttribute('style'); delete e.dataset.cgNeon; delete e.dataset.cgNeonAntes; });
  let encontrado = false, primera = true, vueltas = 0, sinBoton = 0;
  const fin = () => { clearInterval(window.__cgNeon); window.__cgNeon = null; document.removeEventListener('click', alClic, true); limpiar(); };
  // Se apaga solo cuando el ejecutivo presiona Enviar
  const alClic = e => { const ruta = e.composedPath ? e.composedPath() : [e.target]; if (ruta.some(n => n && n.dataset && n.dataset.cgNeon)) fin(); };
  document.addEventListener('click', alClic, true);
  window.__cgNeon = setInterval(() => {
    vueltas++;
    const b = window.innerWidth > 0 ? buscar() : null;
    if (b) { pintar(b); encontrado = true; sinBoton = 0; if (primera) { primera = false; try { b.scrollIntoView({ block: 'center' }); } catch (e) {} } }
    else if (encontrado) { if (++sinBoton > 8) fin(); }   // el recuadro se cerró: Genesys ya registró el envío
    else if (vueltas > 360) fin();                         // 3 minutos sin que aparezca el botón
  }, 500);
  return 'ok';
}
// Formulario de venta enviado (trámite administrativo, después de cerrar y tipificar en Genesys):
// solo muestra la animación. Genesys no se toca. Si quedan líneas de la misma venta, vuelve a ClaroGo! para la siguiente.
let ultimaVenta = 0;
chrome.storage.onChanged.addListener((c, area) => {
  const v = area === 'local' && c.venta_enviada && c.venta_enviada.newValue;
  if (!v || Date.now() - ultimaVenta < 5000) return;
  ultimaVenta = Date.now();
  const VENTA = 'https://docs.google.com/forms/*', ID_VENTA = '1FAIpQLSe3nbhazUn9YVJqTLlP6tOdMZum-VkfEa9wTE8yAGPTqVuRsw';
  setTimeout(async () => {
    let vl = null; try { vl = (await chrome.storage.local.get('venta_lineas')).venta_lineas; } catch (e) {}
    const quedan = vl && vl.quedan > 0 && Date.now() - vl.ts < 30 * 60000 ? vl.quedan : 0;
    try {
      const t = (await chrome.tabs.query({ url: VENTA })).filter(x => String(x.url || '').includes(ID_VENTA)).sort((a, b) => (b.active - a.active) || ((b.lastAccessed || 0) - (a.lastAccessed || 0)))[0];
      if (t) await chrome.scripting.executeScript({ target: { tabId: t.id }, func: avisoCentro, args: [quedan ? `Faltan ${quedan} ${quedan === 1 ? 'línea' : 'líneas'} por subir` : 'Venta registrada', '¡Formulario de venta enviado!'] });
    } catch (e) {}
    if (quedan) setTimeout(volverAClaroGo, 2200);
  }, 1500);
});

chrome.storage.onChanged.addListener((c, area) => {
  const env = area === 'local' && c.nv_enviado && c.nv_enviado.newValue;
  if (!env) return;
  // Historial de tipificaciones por teléfono (máximo 5.000): permite saber si un cliente ya fue llamado y cómo se tipificó
  if (env.tel && String(env.tel).length === 9) {
    chrome.storage.local.get('historial_tip').then(o => {
      const h = o.historial_tip || [];
      if (!h.some(x => x.tel === env.tel && Math.abs(x.ts - env.ts) < 60000)) h.push({ tel: env.tel, motivo: env.motivo || env.texto || '', ts: env.ts });
      chrome.storage.local.set({ historial_tip: h.slice(-5000) });
    });
  }
  // Después de la animación se vuelve a Genesys y el botón Enviar queda en neón (el ejecutivo lo presiona)
  if (Date.now() - ultimoGenesys > 10000) { ultimoGenesys = Date.now(); setTimeout(volverAGenesys, env.aviso ? 2200 : 1500); }
  if (!env.aviso || Date.now() - ultimoAviso < 10000) return;   // un solo aviso por envío
  ultimoAviso = Date.now();
  // Aviso al centro del formulario, con los colores del formulario. Se intenta dos veces (mientras Google cambia de página)
  // La pestaña del formulario se busca cada vez (el fondo de la extensión puede haberse dormido y olvidado cuál era)
  const intentar = async (n) => {
    let id = ultimaPestanaForm;
    try { const t = (await chrome.tabs.query({ url: 'https://docs.google.com/forms/*' })).filter(x => String(x.url || '').includes('1FAIpQLSeWwyqN1vbUn3wOvHTImDsNFbUwVvG0rijrWWggigDqOrgJHQ')).sort((a, b) => (b.active - a.active) || ((b.lastAccessed || 0) - (a.lastAccessed || 0))); if (t.length) id = t[0].id; } catch (e) {}
    if (!id) return notificar();
    chrome.scripting.executeScript({ target: { tabId: id }, func: avisoCentro, args: [env.texto || ''] })
      .catch(() => { if (n < 3) setTimeout(() => intentar(n + 1), 1500); else notificar(); });
  };
  setTimeout(() => intentar(1), 1500);
  function notificar() { try {
    const id = 'cg-enviado-' + env.ts;
    chrome.notifications.create(id, { type: 'basic', iconUrl: 'icono-128.png', title: '✅ Tipificación enviada', message: env.texto || 'El registro de no venta se envió correctamente.', priority: 1 });
    setTimeout(() => chrome.notifications.clear(id), 3000);
  } catch (e) {} }
});

// Tarjeta al centro de la pantalla con los colores del formulario de Google (morado #5746E3). Se desvanece sola.
// Corre dentro de la página del formulario: todo se crea elemento por elemento (Google no permite armar HTML con texto).
function avisoCentro(texto, tituloTxt) {
  if (document.getElementById('cg-exito')) return;
  const el = (tag, css, txt) => { const n = document.createElement(tag); n.style.cssText = css; if (txt) n.textContent = txt; return n; };
  const fondo = el('div', 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(87,70,227,.18);transition:opacity .9s;font-family:"Google Sans",Roboto,"Segoe UI",Arial,sans-serif');
  fondo.id = 'cg-exito';
  const tarjeta = el('div', 'width:min(440px,90vw);background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 18px 50px rgba(32,33,36,.35);text-align:center;transform:scale(.9);transition:transform .35s');
  const franja = el('div', 'height:10px;background:#5746E3');
  const cuerpo = el('div', 'padding:22px 26px 24px');
  const cara = el('div', 'font-size:58px;line-height:1;margin-bottom:10px', '😊');
  const titulo = el('div', 'font-size:22px;font-weight:600;color:#202124;margin-bottom:6px', '¡Tipificado por GoExt correctamente!');
  const detalle = el('div', 'display:inline-block;margin-top:6px;padding:6px 14px;border-radius:999px;background:#EEEDFC;color:#5746E3;font-size:14px;font-weight:600', texto || 'Registro de atención enviado');
  cuerpo.append(cara, titulo, detalle); tarjeta.append(franja, cuerpo); fondo.append(tarjeta);
  document.documentElement.appendChild(fondo);
  requestAnimationFrame(() => { tarjeta.style.transform = 'scale(1)'; });
  fondo.onclick = () => fondo.remove();
  setTimeout(() => { fondo.style.opacity = '0'; }, 1600);
  setTimeout(() => fondo.remove(), 2100);
}

// Formularios de ventas y no venta: en la segunda hoja Google carga la página de una forma en que Edge
// no vuelve a activar formas.js. Aquí se vigila la pestaña y se inyecta el script cada vez que la hoja cambia.
const FORMAS = /^https:\/\/docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/e\/(1FAIpQLSeWwyqN1vbUn3wOvHTImDsNFbUwVvG0rijrWWggigDqOrgJHQ|1FAIpQLSe3nbhazUn9YVJqTLlP6tOdMZum-VkfEa9wTE8yAGPTqVuRsw)\//;
chrome.tabs.onUpdated.addListener((tabId, cambio, tab) => {
  const url = cambio.url || (tab && tab.url) || '';
  if (!FORMAS.test(url) || (cambio.status !== 'complete' && !cambio.url)) return;
  ultimaPestanaForm = tabId;
  setTimeout(() => { chrome.scripting.executeScript({ target: { tabId }, files: ['formas.js'] }).catch(() => {}); }, cambio.url && cambio.status !== 'complete' ? 1500 : 300);
});
// Aviso de versión nueva para todos los ejecutivos, sin tener que abrir la ventanita:
// al abrir el navegador y con cada llamada (como máximo cada 2 horas) se compara la versión en uso con la publicada.
// - Si ya está descargada en la carpeta pero no activada: notificación "clic para activarla".
// - Si hay una más nueva en internet: notificación "clic para actualizar" (abre actualizar.html, que la baja y la activa).
const verMayorF = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function revisarVersion(forzar) {
  try {
    const o = await chrome.storage.local.get(['rev_version', 'aviso_version']);
    if (!forzar && o.rev_version && Date.now() - o.rev_version < 2 * 3600000) return;
    await chrome.storage.local.set({ rev_version: Date.now() });
    const usada = chrome.runtime.getManifest().version;
    const local = await fetch(chrome.runtime.getURL('manifest.json') + '?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
    let tipo = '', nueva = '';
    if (local.version && verMayorF(local.version, usada)) { tipo = 'activar'; nueva = local.version; }
    else {
      const web = await fetch('https://cotizadora.github.io/clarogo/extension/manifest.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}));
      if (web.version && verMayorF(web.version, usada)) { tipo = 'bajar'; nueva = web.version; }
    }
    if (!tipo) return;
    const av = o.aviso_version || {};
    if (av.version === nueva && av.tipo === tipo && Date.now() - av.ts < 4 * 3600000) return;   // no repetir el mismo aviso seguido
    await chrome.storage.local.set({ aviso_version: { version: nueva, tipo, ts: Date.now() } });
    chrome.notifications.create('cg-ver-' + tipo + '-' + Date.now(), {
      type: 'basic', iconUrl: 'icono-128.png', priority: 2, requireInteraction: true,
      title: tipo === 'activar' ? `GoExt ${nueva} está lista` : `Hay una versión nueva de GoExt (${nueva})`,
      message: tipo === 'activar' ? 'Haz clic aquí para activarla.' : 'Haz clic aquí para actualizar. Se descarga y se activa sola.'
    });
  } catch (e) {}
}
chrome.notifications.onClicked.addListener(id => {
  if (!String(id).startsWith('cg-ver-')) return;
  chrome.notifications.clear(id);
  if (id.startsWith('cg-ver-activar')) chrome.runtime.reload();
  else chrome.tabs.create({ url: chrome.runtime.getURL('actualizar.html'), active: true });
});
chrome.runtime.onStartup.addListener(() => setTimeout(() => revisarVersion(true), 20000));

// ── Llamar desde Mi Planilla: GoExt marca el número en Genesys por la cola de salida ──
// Hace lo mismo que el ejecutivo: botón del teléfono (Iniciar llamada nueva) → escribe 00 → elige la primera cola
// (COLA_CLARO_OUT_MOVIL_NO_CLIENTE_Q001) → escribe el número → Enter y Enter. Trae Genesys al frente (sin ventanas nuevas).
async function llamarEnGenesys(tel) {
  const tabs = (await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] })).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
  const t = tabs.find(x => /\/\/apps\./.test(x.url || '')) || tabs[0];
  if (!t) return { ok: false, paso: 'No encontré Genesys abierto. Ábrelo y vuelve a intentarlo.' };
  await chrome.tabs.update(t.id, { active: true });
  try { const w = await chrome.windows.get(t.windowId); if (w.state === 'minimized') await chrome.windows.update(t.windowId, { state: 'normal' }); await chrome.windows.update(t.windowId, { focused: true }); } catch (e) {}
  let res = [];
  try { res = await chrome.scripting.executeScript({ target: { tabId: t.id, allFrames: true }, func: marcarLlamada, args: [tel] }); } catch (e) { return { ok: false, paso: 'GoExt no pudo entrar a Genesys.' }; }
  const lista = res.map(x => x && x.result).filter(Boolean);
  return lista.find(x => x.ok) || lista.sort((a, b) => (b.avance || 0) - (a.avance || 0))[0] || { ok: false, paso: 'No encontré el botón de llamada nueva en Genesys.' };
}
// Corre dentro de Genesys (cada marco). Solo actúa en el marco que tiene el botón o el recuadro "Llamar".
async function marcarLlamada(tel) {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const todos = () => { const out = []; const walk = r => r.querySelectorAll('*').forEach(e => { out.push(e); if (e.shadowRoot) walk(e.shadowRoot); }); walk(document); return out; };
  const visible = e => { if (!e || !e.getBoundingClientRect) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const attr = (e, k) => (e.getAttribute && e.getAttribute(k)) || '';
  const clic = el => { ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(t => el.dispatchEvent(new MouseEvent(t, { bubbles: true, composed: true, cancelable: true }))); el.click(); };
  const escribir = (inp, txt) => {
    inp.focus(); inp.click();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, txt);
    inp.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: txt, inputType: 'insertText' }));
    inp.dispatchEvent(new KeyboardEvent('keyup', { key: txt.slice(-1), bubbles: true, composed: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };
  const enter = el => ['keydown', 'keypress', 'keyup'].forEach(t => el.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, composed: true, cancelable: true })));
  // Cuadros de texto del recuadro "Llamar" (todos los visibles menos el buscador de arriba de Genesys)
  const cuadros = () => todos().filter(e => e.tagName === 'INPUT' && e.type !== 'hidden' && e.type !== 'checkbox' && visible(e) && !/buscar p[aá]ginas|search pages/i.test(attr(e, 'placeholder') + attr(e, 'aria-label')));
  const esperarA = async (q, ms) => { for (let t = 0; t < ms; t += 200) { const x = q(); if (x) return x; await esperar(200); } return null; };
  // 1. Abrir "Llamar" con el botón del teléfono (si no está abierto)
  let caja = cuadros()[0];
  if (!caja) {
    const boton = todos().find(e => visible(e) && /iniciar llamada nueva|nueva llamada|start a new call|new call/i.test(attr(e, 'aria-label') + ' ' + attr(e, 'title') + ' ' + attr(e, 'data-tooltip')));
    if (!boton) return { ok: false, avance: 0, paso: 'No encontré el botón del teléfono (Iniciar llamada nueva) junto a Conversaciones.' };
    clic(boton.closest('button,[role="button"],gux-button') || boton);
    caja = await esperarA(() => cuadros()[0], 4000);
    if (!caja) return { ok: false, avance: 1, paso: 'Se apretó el teléfono, pero no se abrió el recuadro "Llamar".' };
  }
  // 2. Escribir 00 y elegir la primera cola de salida
  escribir(caja, '00');
  const cola = await esperarA(() => {
    const cand = todos().filter(e => visible(e) && /COLA_CLARO_OUT/i.test(e.textContent || '') && e.querySelectorAll('*').length < 40);
    const q1 = cand.filter(e => /Q001/i.test(e.textContent)).sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];
    return q1 || cand.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];
  }, 5000);
  if (!cola) return { ok: false, avance: 2, paso: 'Escribí 00, pero no apareció la lista de colas.' };
  clic(cola.closest('[role="option"],li,button,gux-list-item,[role="button"]') || cola);
  // 3. Escribir el número en el segundo cuadro y Enter dos veces
  const num = await esperarA(() => { const c = cuadros(); const vacios = c.filter(x => !/COLA_|^00$/i.test(x.value || '')); return c.length > 1 ? (vacios[vacios.length - 1] || c[c.length - 1]) : (vacios[0] && vacios[0] !== caja ? vacios[0] : null); }, 4000);
  if (!num) return { ok: false, avance: 3, paso: 'Elegí la cola, pero no apareció el cuadro para el número.' };
  escribir(num, tel);
  await esperar(900);
  enter(num);
  await esperar(1100);
  enter(document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement : num);
  return { ok: true, avance: 4, paso: 'Llamando' };
}

// ── Contador del estado de Genesys: si ya no queda ninguna pestaña de Genesys, se borra (la cápsula desaparece) ──
async function revisarGenesysAbierto() {
  try {
    const t = await chrome.tabs.query({ url: ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'] });
    if (!t.length) await chrome.storage.local.remove('genesys_estado');
  } catch (e) {}
}
chrome.tabs.onRemoved.addListener(() => setTimeout(revisarGenesysAbierto, 500));
chrome.tabs.onUpdated.addListener((id, cambio) => { if (cambio.url) setTimeout(revisarGenesysAbierto, 500); });
chrome.runtime.onStartup.addListener(revisarGenesysAbierto);

// ── Al instalar o actualizar GoExt: el reloj del estado se carga solo en las pestañas que ya estaban abiertas ──
// (Edge no agrega las funciones nuevas a pestañas abiertas antes de actualizar; así no hay que recargarlas con F5)
async function cargarRelojEnAbiertas() {
  const GEN = ['https://*.pure.cloud/*', 'https://*.mypurecloud.com/*', 'https://*.genesys.cloud/*'];
  try {
    for (const t of await chrome.tabs.query({ url: GEN })) { try { await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['estado.js', 'reloj.js'] }); } catch (e) {} }
    // El reloj va solo en Genesys: si quedó el de una versión anterior en ClaroGo! o en el Front, se quita
    for (const t of await chrome.tabs.query({ url: ['https://cotizadora.github.io/clarogo/*', 'https://fvc-prod.clarovtrcloud.com/*'] })) { try { await chrome.scripting.executeScript({ target: { tabId: t.id }, func: () => { const s = document.createElement('style'); s.textContent = '#goext-reloj,#goext-reloj2{display:none !important}'; document.documentElement.appendChild(s); document.querySelectorAll('#goext-reloj,#goext-reloj2').forEach(x => x.remove()); } }); } catch (e) {} }
  } catch (e) {}
}
chrome.runtime.onInstalled.addListener(() => setTimeout(cargarRelojEnAbiertas, 1500));

// ── Revisión de deuda: una a la vez, en fila de espera, y siempre en la misma pestaña ──
// Si ya hay una pestaña abierta del portal de esa compañía, se usa esa; si no, cualquier pestaña de deuda abierta;
// si no hay ninguna, se abre una sola al lado de la planilla. Así no se llenan pestañas de deuda.
const DEUDA_URL = { claro: 'https://pagos.clarochile.cl/landing', entel: 'https://miperfil.entel.cl/PagoUnificado/Home', movistar: 'https://pagos.movistar.cl/publico/', wom: 'https://www.wom.cl/paga-aqui/', mundo: 'https://pago-facil.tumundo.cl/pago' };
const DEUDA_TABS = { claro: ['https://pagos.clarochile.cl/*', 'https://sucursalvirtual.clarochile.cl/*'], entel: ['https://miperfil.entel.cl/*'], movistar: ['https://pagos.movistar.cl/*'], wom: ['https://www.wom.cl/*', 'https://wom.cl/*', 'https://pagofacilwom.cl/*', 'https://*.pagofacilwom.cl/*'], mundo: ['https://pago-facil.tumundo.cl/*'] };
let deudaOrigen = null, deudaReloj = 0;
async function deudaPestana(comp, visible) {
  const url = DEUDA_URL[comp]; let t = null;
  try { t = (await chrome.tabs.query({ url: DEUDA_TABS[comp] }))[0] || null; } catch (e) {}
  if (!t) { try { t = (await chrome.tabs.query({ url: Object.values(DEUDA_TABS).flat() }))[0] || null; } catch (e) {} }
  if (!t) { try { const o = await chrome.storage.local.get('deuda_tab'); if (o.deuda_tab) t = await chrome.tabs.get(o.deuda_tab); } catch (e) { t = null; } }
  if (t) {
    await chrome.tabs.update(t.id, { url, active: !!visible });
    if (visible) { try { await chrome.windows.update(t.windowId, { focused: true }); } catch (e) {} }
  } else {
    const o = deudaOrigen;
    t = await chrome.tabs.create(o ? { url, active: !!visible, index: o.index + 1, windowId: o.windowId } : { url, active: !!visible });
  }
  try { await chrome.storage.local.set({ deuda_tab: t.id }); } catch (e) {}
}
async function deudaEncolar(p, origen) {
  if (origen) deudaOrigen = origen;
  const o = await chrome.storage.local.get('deuda_cola');
  const cola = (o.deuda_cola || []).filter(x => !(x.id === p.id && x.comp === p.comp));
  if (p.fondo) cola.push(p); else cola.unshift(p);   // la que pide el ejecutivo a la vista va primero
  await chrome.storage.local.set({ deuda_cola: cola.slice(-30) });
  await deudaSiguiente(!p.fondo);
}
// Toma la siguiente de la fila. Si hay una en curso, espera a que termine (o hasta 100 segundos, por si quedó
// esperando una verificación "No soy un robot"); la revisión a la vista pasa adelante y la que estaba atrás vuelve a la fila.
async function deudaSiguiente(adelante) {
  const o = await chrome.storage.local.get(['deuda_pedido', 'deuda_cola']);
  const cola = o.deuda_cola || [], act = o.deuda_pedido;
  const ocupado = act && Date.now() - act.ts < 100000;
  if (ocupado && !adelante) { clearTimeout(deudaReloj); deudaReloj = setTimeout(() => deudaSiguiente(), Math.max(2000, 100000 - (Date.now() - act.ts))); return; }
  const p = cola.shift(); if (!p) return;
  if (ocupado && adelante && act.fondo) cola.unshift({ rut: act.rut, comp: act.comp, id: act.id, fondo: true });
  await chrome.storage.local.set({ deuda_pedido: { rut: p.rut, comp: p.comp, id: p.id, fondo: !!p.fondo, ts: Date.now() }, deuda_cola: cola });
  await deudaPestana(p.comp, !p.fondo);
}
// Llegó un resultado: sigue con la próxima de la fila
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.deuda_res && c.deuda_res.newValue) setTimeout(() => deudaSiguiente(), 1500); });

// ── Sucursales Chilexpress: una pestaña sola, atrás de ClaroGo!, que se reutiliza en cada búsqueda ──
const CX_URL = 'https://centrodeayuda.chilexpress.cl/sucursales';
async function cxBuscar(comuna, id, origen) {
  await chrome.storage.local.set({ cx_pedido: { comuna, id, ts: Date.now() } });
  let t = null;
  try { t = (await chrome.tabs.query({ url: 'https://centrodeayuda.chilexpress.cl/*' }))[0] || null; } catch (e) {}
  if (!t) { try { const o = await chrome.storage.local.get('cx_tab'); if (o.cx_tab) t = await chrome.tabs.get(o.cx_tab); } catch (e) { t = null; } }
  if (t) await chrome.tabs.update(t.id, { url: CX_URL, active: false });
  else t = await chrome.tabs.create(origen ? { url: CX_URL, active: false, index: origen.index + 1, windowId: origen.windowId } : { url: CX_URL, active: false });
  try { await chrome.storage.local.set({ cx_tab: t.id }); } catch (e) {}
}

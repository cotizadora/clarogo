// Puente entre ClaroGo! y la extensión:
// 1. Avisa a la página que la extensión está instalada.
// 2. Le permite pedir que se abra WhatsApp Web en la pestaña que ya esté abierta.
// 3. Guarda en la extensión el nombre y el mensaje del ejecutivo, para usarlos aunque ClaroGo! no responda.
// 4. Revisión de deuda: recibe el RUT y la compañía, y devuelve el resultado que leyó el portal de pago.
document.documentElement.dataset.clarogoExt = '1';
document.documentElement.dataset.clarogoRutifAbre = '1';   // esta versión abre (o reutiliza) el Rutificador por su cuenta
document.documentElement.dataset.clarogoRutifOk = '1';     // y confirma cada pedido con 'clarogo-rutif-ok'
document.documentElement.dataset.clarogoRutifFondo = '1';  // y puede buscar en segundo plano, sin cambiar de pestaña
document.documentElement.dataset.clarogoDeudaFondo = '1';  // la deuda también se revisa en segundo plano al escribir el RUT
document.documentElement.dataset.clarogoDeudaCola = '1';   // GoExt abre (o reutiliza) la pestaña del portal: la página no abre ninguna
window.addEventListener('message', e => {
  if (e.source !== window || !e.data) return;
  if (e.data.tipo === 'clarogo-wa' && /^https:\/\/web\.whatsapp\.com\/send\?/.test(String(e.data.url || ''))) chrome.runtime.sendMessage({ tipo: 'wa', url: e.data.url, img: /^data:image\/(png|jpeg);base64,/.test(String(e.data.img || '')) ? e.data.img : '' });
  // Con fondo: el portal se abre en una pestaña de atrás y el ejecutivo sigue en la planilla
  // Todas las revisiones (atrás o a la vista) pasan por la fila de espera del fondo: una a la vez y en la misma pestaña
  if (e.data.tipo === 'clarogo-deuda' && /^(claro|entel|movistar|wom|mundo)$/.test(String(e.data.comp)) && /^[0-9kK.\-]{3,12}$/.test(String(e.data.rut || ''))) {
    try { chrome.runtime.sendMessage({ tipo: 'deuda-fondo', pedido: { rut: String(e.data.rut), comp: e.data.comp, id: String(e.data.id || '').slice(0, 40), fondo: !!e.data.fondo } }); } catch (err) {}
  }
  // El fondo guarda el pedido junto con esta pestaña, para volver exactamente a ella después del Rutificador
  // Si la extensión recibió el pedido se avisa a la página; si no responde, la página abre el Rutificador por su cuenta
  if (e.data.tipo === 'clarogo-rutif' && /^[0-9kK.\-]{3,12}$/.test(String(e.data.rut || ''))) {
    try { chrome.runtime.sendMessage({ tipo: 'rutif-pedido', rut: String(e.data.rut), id: String(e.data.id || '').slice(0, 40), fondo: !!e.data.fondo }).then(() => window.postMessage({ tipo: 'clarogo-rutif-ok' }, location.origin), () => {}); } catch (err) {}
  }
  // Venta con varias líneas: cuántas faltan por subir (el fondo decide si vuelve a ClaroGo! o a Genesys)
  if (e.data.tipo === 'clarogo-venta-lineas') chrome.storage.local.set({ venta_lineas: { quedan: Math.max(0, Math.min(50, +e.data.quedan || 0)), ts: Date.now() } });
  if (e.data.tipo === 'clarogo-perfil') chrome.storage.local.set({ nombre: String(e.data.nombre || '').slice(0, 80), plantilla: String(e.data.plantilla || '').slice(0, 2000), firma: String(e.data.firma || '').slice(0, 2000), telefono: String(e.data.telefono || '').slice(0, 40), planes: Array.isArray(e.data.planes) ? e.data.planes.slice(0, 20).map(p => ({ id: String(p.id || ''), titulo: String(p.titulo || '').slice(0, 80), detalle: String(p.detalle || '').slice(0, 3000), img: /^data:image\/(png|jpeg);base64,/.test(String(p.img || '')) && String(p.img).length < 4000000 ? p.img : '' })) : [] });
});
chrome.storage.onChanged.addListener((c, area) => {
  if (area === 'local' && c.deuda_res && c.deuda_res.newValue) window.postMessage(Object.assign({ tipo: 'clarogo-deuda-res' }, c.deuda_res.newValue), location.origin);
  if (area === 'local' && c.rutif_res && c.rutif_res.newValue) window.postMessage(Object.assign({ tipo: 'clarogo-rutif-res' }, c.rutif_res.newValue), location.origin);
});
// Un pedido de deuda que nadie usó en 10 minutos se borra
chrome.storage.local.get('deuda_pedido').then(o => { if (o.deuda_pedido && Date.now() - o.deuda_pedido.ts > 10 * 60000) chrome.storage.local.remove('deuda_pedido'); });

// 5. Mi Planilla para el Historial de la extensión: se copia un resumen de cada cliente (los más recientes, hasta 3.000)
//    al abrir la planilla, cada vez que se guarda un cambio y cuando otra pestaña la modifica. Así la extensión ve lo mismo en tiempo real.
const PL_CAMPOS = ['id', 'fecha', 'hora', 'rut', 'nombre', 'telefono', 'contacto', 'fono', 'origen', 'tipo', 'plan', 'notas', 'deuda', 'histTip', 'direccion', 'mail', 'campana', 'agenda', 'agendaObs', 'agendaHecho', 'fav', 'ofertaEnv', 'eq', 'tventa', 'upd'];
let plTimer = 0;
function copiarPlanilla() {
  clearTimeout(plTimer);
  plTimer = setTimeout(() => {
    let filas = [];
    try { filas = JSON.parse(localStorage.getItem('clarogo_control_v1') || '[]'); } catch (e) { return; }
    if (!Array.isArray(filas)) return;
    const resumen = filas.filter(r => r && !r.borrado).sort((a, b) => (b.upd || 0) - (a.upd || 0)).slice(0, 3000).map(r => {
      const o = {}; PL_CAMPOS.forEach(k => { if (r[k] != null && r[k] !== '') o[k] = typeof r[k] === 'string' ? r[k].slice(0, k === 'notas' ? 1500 : k === 'histTip' ? 400 : 160) : r[k]; });
      return o;
    });
    try { chrome.storage.local.set({ planilla_ct: { ts: Date.now(), filas: resumen } }); } catch (e) {}
  }, 300);
}
window.addEventListener('message', e => { if (e.source === window && e.data && e.data.tipo === 'clarogo-ct') copiarPlanilla(); });
// 6. Si GoExt se conectó con la página ya abierta (recién instalada o actualizada), se le pide a ClaroGo!
//    que vuelva a mandar nombre, mensaje y láminas: sin esto WhatsApp salía sin la imagen del plan.
window.postMessage({ tipo: 'clarogo-ext-hola' }, location.origin);
window.addEventListener('storage', e => { if (e.key === 'clarogo_control_v1') copiarPlanilla(); });
copiarPlanilla();
// 7. Ofertas enviadas por WhatsApp desde GoExt: la cola (ofertas_pend) se entrega a Mi Planilla apenas ClaroGo! está abierto.
//    Se reintenta cada 4 segundos hasta que la página confirma; si hay varias pestañas de ClaroGo!, solo una entrega a la vez.
const PESTANA = Math.random().toString(36).slice(2);
let ofEnvio = 0;
async function entregarOfertas() {
  let o = {}; try { o = await chrome.storage.local.get(['ofertas_pend', 'ofertas_lock']); } catch (e) { return; }
  const lista = (o.ofertas_pend || []).filter(x => x && x.id && Date.now() - (x.ts || 0) < 30 * 864e5);
  if (!lista.length) { clearInterval(ofEnvio); ofEnvio = 0; return; }
  const l = o.ofertas_lock; if (l && l.p !== PESTANA && Date.now() - l.ts < 8000) return;   // otra pestaña está entregando
  try { await chrome.storage.local.set({ ofertas_lock: { p: PESTANA, ts: Date.now() } }); } catch (e) {}
  window.postMessage({ tipo: 'clarogo-ofertas', lista }, location.origin);
  if (!ofEnvio) ofEnvio = setInterval(entregarOfertas, 4000);
}
window.addEventListener('message', async e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-ofertas-ok' || !Array.isArray(e.data.ids)) return;
  const ok = new Set(e.data.ids);
  try { const o = await chrome.storage.local.get('ofertas_pend'); await chrome.storage.local.set({ ofertas_pend: (o.ofertas_pend || []).filter(x => !ok.has(x.id)) }); } catch (x) {}
});
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.ofertas_pend && (c.ofertas_pend.newValue || []).length) entregarOfertas(); });
setTimeout(entregarOfertas, 1500);
// 8. Llamar desde Mi Planilla: ClaroGo! pide marcar un número y GoExt lo marca en Genesys por la cola de salida
document.documentElement.dataset.clarogoLlamar = '1';
window.addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-llamar' || !/^\d{9}$/.test(String(e.data.tel || ''))) return;
  try { chrome.runtime.sendMessage({ tipo: 'llamar-genesys', tel: String(e.data.tel) }).then(r => window.postMessage(Object.assign({ tipo: 'clarogo-llamar-res', tel: String(e.data.tel) }, r || { ok: false, paso: 'GoExt no respondió.' }), location.origin), () => window.postMessage({ tipo: 'clarogo-llamar-res', tel: String(e.data.tel), ok: false, paso: 'GoExt no respondió. Actualízala o recárgala.' }, location.origin)); } catch (x) {}
});
// Datos del cliente para el Front, revisados (mismo formato para Evaluar en Front y para los cambios en vivo)
function limpiaFront(d) {
  const s = (v, n) => String(v == null ? '' : v).slice(0, n);
  return { rut: s(d.rut, 14), nombre: s(d.nombre, 60), apellido: s(d.apellido, 60), tel: s(d.tel, 9).replace(/\D/g, ''), mail: s(d.mail, 80), tcli: /^(natural)$/.test(d.tcli) ? d.tcli : 'natural', tventa: /^(port|portpre|ln|migra)$/.test(d.tventa) ? d.tventa : 'port', lineas: Math.min(20, Math.max(1, +d.lineas || 1)), origen: s(d.origen, 30),
    // Plan y equipo (tercera capa del Front): GB del plan, si lleva Netflix, número a portar de la línea 1 y equipo (marca y modelo)
    gb: Math.max(0, Math.min(5000, +d.gb || 0)), netflix: d.netflix === true, plan: s(d.plan, 60), portar: s(d.portar, 9).replace(/\D/g, ''),
    marca: s(d.marca, 30), modelo: s(d.modelo, 80), sku: s(d.sku, 20).replace(/[^0-9A-Za-z-]/g, ''), sineq: d.sineq === true, eqmodo: /^(arriendo|venta|propio)$/.test(d.eqmodo) ? d.eqmodo : '',
    // Cada línea a portar con su número y la compañía de donde viene
    lineasDet: Array.isArray(d.lineasDet) ? d.lineasDet.slice(0, 20).map(x => ({ num: s(x && x.num, 9).replace(/\D/g, ''), origen: s(x && x.origen, 30) })) : [] };
}
// 9. Evaluar en Front: ClaroGo! manda los datos del cliente y GoExt los completa en "Nueva intención de venta" del Front
document.documentElement.dataset.clarogoFront = '1';
window.addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-front' || !e.data.datos) return;
  const datos = limpiaFront(e.data.datos);
  try { chrome.runtime.sendMessage({ tipo: 'front-pedido', datos }).then(r => window.postMessage(Object.assign({ tipo: 'clarogo-front-res' }, r || { ok: false }), location.origin), () => window.postMessage({ tipo: 'clarogo-front-res', ok: false }, location.origin)); } catch (x) {}
});
// 9b. Cambios en vivo: si el ejecutivo corrige al cliente en Mi Planilla (plan, equipo, modalidad, líneas),
//     se actualiza lo que GoExt tiene para el Front, sin abrir nada ni repetir la evaluación.
window.addEventListener('message', async e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-front-act' || !e.data.datos) return;
  const datos = limpiaFront(e.data.datos), rut = x => String(x || '').replace(/[^0-9kK]/g, '').toUpperCase();
  try {
    const o = await chrome.storage.local.get(['front_ultimo', 'front_pedido']), cambio = {};
    if (o.front_ultimo && o.front_ultimo.datos && rut(o.front_ultimo.datos.rut) === rut(datos.rut)) cambio.front_ultimo = Object.assign({}, o.front_ultimo, { datos, act: Date.now() });
    if (o.front_pedido && o.front_pedido.datos && rut(o.front_pedido.datos.rut) === rut(datos.rut)) cambio.front_vivo = { datos, ts: Date.now() };
    if (!cambio.front_ultimo && !o.front_ultimo) cambio.front_ultimo = { datos, ts: Date.now(), act: Date.now() };
    if (Object.keys(cambio).length) await chrome.storage.local.set(cambio);
  } catch (x) {}
});
// 10. Respuesta del Front al presionar Validar: se anota en la observación del cliente en Mi Planilla.
//     Queda en espera (front_resultados) hasta que ClaroGo! confirma; si hay varias pestañas, la página evita repetirla.
async function entregarFront() {
  let o = {}; try { o = await chrome.storage.local.get('front_resultados'); } catch (e) { return; }
  const lista = (o.front_resultados || []).filter(x => x && x.id && Date.now() - (x.ts || 0) < 864e5);
  if (lista.length) window.postMessage({ tipo: 'clarogo-front-resultados', lista }, location.origin);
}
window.addEventListener('message', async e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-front-resultados-ok' || !Array.isArray(e.data.ids)) return;
  const ok = new Set(e.data.ids);
  try { const o = await chrome.storage.local.get('front_resultados'); await chrome.storage.local.set({ front_resultados: (o.front_resultados || []).filter(x => !ok.has(x.id) && Date.now() - (x.ts || 0) < 864e5) }); } catch (x) {}
});
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.front_resultados && (c.front_resultados.newValue || []).length) entregarFront(); });
setTimeout(entregarFront, 2000);
// 11. Sucursales Chilexpress: ClaroGo! pide la comuna del cliente y GoExt devuelve las sucursales que leyó en la página oficial
document.documentElement.dataset.clarogoCx = '1';
window.addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.tipo !== 'clarogo-cx' || !String(e.data.comuna || '').trim()) return;
  try { chrome.runtime.sendMessage({ tipo: 'cx-buscar', comuna: String(e.data.comuna).slice(0, 60), id: String(e.data.id || '').slice(0, 40) }); } catch (x) {}
});
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.cx_res && c.cx_res.newValue) window.postMessage(Object.assign({ tipo: 'clarogo-cx-res' }, c.cx_res.newValue), location.origin); });

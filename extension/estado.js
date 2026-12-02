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
  let actual = '';
  const revisar = async () => {
    const estado = leerEstado(); if (!estado) return;
    let o = {}; try { o = await chrome.storage.local.get('genesys_estado'); } catch (e) { return; }
    const g = o.genesys_estado;
    // Mismo estado: sigue contando. Estado nuevo: empieza ahora; es exacto si GoExt vio el cambio en vivo
    // (ya estaba mirando el estado anterior); si recién se abrió Genesys, es aproximado hasta abrir el panel del perfil
    let desde = Date.now(), exacto = !!actual;
    if (g && g.estado === estado) { desde = g.desde; exacto = !!g.exacto; }
    // Solo con el panel del perfil abierto se busca el tiempo (así no se recorre Genesys entero cada 2 segundos)
    const b = document.getElementById('user-settings-button');
    const dur = b && b.getAttribute('aria-expanded') === 'true' ? leerDuracion(estado) : null;
    if (dur != null) { desde = Date.now() - dur; exacto = true; }
    if (estado !== actual || !g || g.estado !== estado || Math.abs((g.desde || 0) - desde) > 5000) {
      actual = estado;
      try { await chrome.storage.local.set({ genesys_estado: { estado, desde, exacto, ts: Date.now() } }); } catch (e) {}
    }
  };
  // Al cambiar algo en la página (por ejemplo, el estado) se revisa al tiro; además, cada 2 segundos
  let espera = 0;
  try { new MutationObserver(() => { if (!espera) espera = setTimeout(() => { espera = 0; revisar(); }, 300); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label'] }); } catch (e) {}
  setInterval(revisar, 2000);
  setTimeout(revisar, 800);
})();

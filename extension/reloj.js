// GoExt: contador del estado de Genesys. Cápsula chica arriba al centro, en un espacio libre de la barra superior
// (ClaroGo!, Genesys y el Front), con el nombre del estado, el tiempo que lleva en él y desde qué hora.
// El estado lo lee estado.js en Genesys y lo deja en genesys_estado. Si Genesys se cierra, la cápsula desaparece.
(() => {
  // Una sola vez por versión; si quedó la cápsula de una versión anterior, se reemplaza
  const V = chrome.runtime.getManifest().version;
  if (window.top !== window || window.__goextReloj === V) return; window.__goextReloj = V;
  const vieja = document.getElementById('goext-reloj'); if (vieja) vieja.remove();
  const enClaroGo = location.host === 'cotizadora.github.io';
  const host = document.createElement('div'); host.id = 'goext-reloj';
  // ClaroGo!: segunda fila de la barra roja (a la derecha de "Descargas" está libre). Genesys y Front: centro de la barra de arriba
  host.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);top:${enClaroGo ? 58 : 10}px;z-index:2147483600;pointer-events:none;display:none`;
  const r = host.attachShadow({ mode: 'open' });
  r.innerHTML = `<style>
    .c{display:flex;align-items:center;gap:8px;padding:4px 14px 4px 10px;border-radius:999px;background:#1f2430;color:#fff;font:700 12.5px/1.2 "Segoe UI",system-ui,sans-serif;
      box-shadow:0 4px 14px rgba(0,0,0,.28),0 0 0 1.5px rgba(255,255,255,.85);white-space:nowrap}
    .p{width:10px;height:10px;border-radius:50%;background:#9ca3af;box-shadow:0 0 0 3px rgba(255,255,255,.15)}
    .e{font-weight:800}
    .t{font-variant-numeric:tabular-nums;font-size:14px;font-weight:800;letter-spacing:.02em}
    .d{opacity:.8;font-weight:600;font-size:11.5px}
  </style><div class="c" title="Estado de Genesys (GoExt)"><span class="p"></span><span class="e"></span><span class="t"></span><span class="d"></span></div>`;
  const colores = [[/descanso|break|comida|colaci|almuerzo|meal/i, '#f59e0b'], [/disponible|available/i, '#22c55e'], [/en cola|\bcola\b|queue/i, '#3b82f6'], [/ocupad|busy|reuni|capacita/i, '#ef4444'], [/ausente|away|desconect|offline|inactiv/i, '#9ca3af']];
  const dos = n => String(n).padStart(2, '0');
  let estado = null;
  const pinta = () => {
    if (!estado || !estado.estado) { host.style.display = 'none'; return; }
    if (!host.isConnected) document.documentElement.appendChild(host);
    host.style.display = '';
    const s = Math.max(0, Math.floor((Date.now() - estado.desde) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), seg = s % 60;
    const ini = new Date(estado.desde);
    r.querySelector('.p').style.background = (colores.find(([re]) => re.test(estado.estado)) || [0, '#9ca3af'])[1];
    r.querySelector('.e').textContent = estado.estado;
    r.querySelector('.t').textContent = (h ? h + ':' + dos(m) : m) + ':' + dos(seg);
    r.querySelector('.d').textContent = `desde las ${dos(ini.getHours())}:${dos(ini.getMinutes())}${estado.exacto ? '' : ' aprox.'}`;
  };
  const cargar = async () => { try { estado = (await chrome.storage.local.get('genesys_estado')).genesys_estado || null; } catch (e) { estado = null; } pinta(); };
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.genesys_estado) { estado = c.genesys_estado.newValue || null; pinta(); } });
  setInterval(pinta, 1000);
  cargar();
})();

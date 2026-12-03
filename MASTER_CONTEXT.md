# MASTER_CONTEXT: continuidad total de ClaroGo! y GoExt

Documento de traspaso escrito el **03-12-2026 (tarde, hora de Chile)** al cierre de una sesión de Claude Code, con el código en **ClaroGo! 2.75.0** y **GoExt 1.77.0** (commit `2b04707`).

Este archivo es el punto de entrada. Complementa (no reemplaza) a:

| Documento | Ruta | Qué tiene |
|---|---|---|
| `CLAUDE.md` | `C:\Users\Claro\Documents\CLARO\ClaroGo\repo\CLAUDE.md` (copia también en `C:\Users\Claro\Documents\CLARO\CLAUDE.md`) | Reglas obligatorias del proyecto |
| `MIGRACION.md` | `C:\Users\Claro\Documents\CLARO\ClaroGo\repo\MIGRACION.md` (copia en `Documents\CLARO\MIGRACION.md`) | Instalación en PC nuevo, login GitHub, instalador GoExt, reglas aprendidas 1 a 10 |
| `README.md` | `...\repo\README.md` | Estructura, stock, publicación y **Historial de cambios** completo (lo más nuevo arriba) |
| Memoria de Claude | `C:\Users\Claro\.claude\projects\C--Users-Claro-Documents-CLARO\memory\` | "Todo en español" y "GoExt sin scroll" |

## Índice

- [A. Identidad y propósito](#a-identidad-y-propósito)
- [B. Inventario](#b-inventario)
- [C. Accesos, credenciales e integraciones](#c-accesos-credenciales-e-integraciones)
- [D. Flujos funcionales](#d-flujos-funcionales)
- [E. Arquitectura y relaciones](#e-arquitectura-y-relaciones)
- [F. Estado real del desarrollo](#f-estado-real-del-desarrollo)
- [G. Reglas inquebrantables](#g-reglas-inquebrantables)
- [H. Procedimientos operativos](#h-procedimientos-operativos)
- [I. Historial y decisiones](#i-historial-y-decisiones)
- [J. Manual para la nueva sesión](#j-manual-para-la-nueva-sesión)
- [PENDIENTES DE VERIFICACIÓN PARA LA NUEVA SESIÓN](#pendientes-de-verificación-para-la-nueva-sesión)

---

## A. Identidad y propósito

- **ClaroGo!**: portal web **no oficial** de Eduardo Pérez, ejecutivo de ventas de portabilidad de Claro Chile (call center, Genesys). Sirve para: ver stock y precios de equipos, ofertas, script de cierre, ingresar ventas, y sobre todo **Mi Planilla**, la planilla de control de clientes llamados (deuda, excepción de boleta, líneas a portar, tipificación, agenda, ficha de venta).
- **GoExt**: extensión MV3 para Edge/Chrome (carpeta `extension/`). Lee la llamada en Genesys, envía clientes a Mi Planilla, revisa deuda en las compañías, usa Rutificador, llena formularios de Google, consulta el Front comercial (FVC), busca sucursales Chilexpress, avisa llamada cortada y muestra reloj/estado.
- **Usuario**: Eduardo. No entiende inglés: **todo en español** (mensajes, botones, recuadros). Habla por voz: transcripciones erradas comunes ("Claude Code" = ClaroGo!, "router" = RUT, "león" = neón, "aportar" = portar, "CoExt" = GoExt).
- **Tecnología**: un solo `index.html` (~6.360 líneas, ~600 KB) con CSS y JS vanilla, sin CDN ni librerías. Publicado en GitHub Pages desde `main`. Datos de clientes solo en el navegador y en un archivo local.
- **Estado**: en uso diario por Eduardo (y compañeros con GoExt). Funcional; varias integraciones dependen de sitios de terceros y deben validarse en el PC real.

---

## B. Inventario

### Rutas y URLs

| Elemento | Valor |
|---|---|
| Repositorio local | `C:\Users\Claro\Documents\CLARO\ClaroGo\repo` (rama única `main`, remoto `origin` = `https://github.com/cotizadora/clarogo.git`, 310 commits al 03-12-2026) |
| Producción | https://cotizadora.github.io/clarogo/ (Mi Planilla: `#control`, Descargas: `#descargas`, Admin: `#admin`) |
| Instalar GoExt | https://cotizadora.github.io/clarogo/ext/ ; invitación WhatsApp: https://cotizadora.github.io/clarogo/goext/ |
| Repo GitHub | https://github.com/cotizadora/clarogo |
| Git (sin admin) | `C:\Users\Claro\AppData\Local\Programs\Git\cmd\git.exe` (no está en el PATH de las consolas de Claude) |
| Python | `C:\Users\Claro\AppData\Local\Programs\Python\Python312\python.exe` (usar con `-I`) |
| Planilla de clientes (PRIVADA) | `C:\ClaroGo\ClaroGo-planilla.json` (carpeta elegida en Mi Planilla; nunca al repo) |
| GoExt instalada (Eduardo) | `%USERPROFILE%\Documents\ClaroGo\extension` |
| Carpeta de trabajo raíz | `C:\Users\Claro\Documents\CLARO\` (PDFs de inducción, láminas, videos, `front\`, `requerimiento\`, archivos con datos personales; **nada de eso va al repo**) |

### Archivos del repo

| Ruta | Para qué | Relación |
|---|---|---|
| `index.html` | Todo el portal | Lee `datos/*`, `galeria/*`, `logos/*`; habla con GoExt por `postMessage` |
| `datos/stock.csv` | Stock (`sku;marca;modelo;stock;pie;cuotas`, separador `;`, con BOM) | Lo escriben `herramientas/actualizar-stock.ps1` o el botón "Publicar para todos" (API GitHub) |
| `datos/stock-info.json` | Fecha del stock (verde hoy, amarilla ayer, roja antigua) | Idem |
| `datos/horario.json` | Horario de ejecutivos | `herramientas/actualizar-horario.ps1`. **Las columnas de grupo A/B/C/D nunca se publican** |
| `extension/` (23 archivos) | Código fuente de GoExt | Debe coincidir con `ext/extension-archivos.txt` (23 líneas) y con el zip |
| `ext/clarogo-genesys-extension.zip` | Lo que bajan los instaladores (hoy 1.77.0) | Se arma con `herramientas/armar-zip.ps1` |
| `ext/instalar-clarogo.bat`, `ext/instalar.ps1`, `ext/index.html`, `ext/guia.html`, `ext/privacidad.html` | Instalador y página de instalación | `.bat` con CRLF (`.gitattributes`: `*.bat -text`) |
| `ext/clarogo-genesys.user.js` | Versión antigua Tampermonkey | Legado |
| `goext/` | Página con vista previa para WhatsApp | |
| `descargas/MuteReal.exe`, `descargas/RememberGo.exe` | Programas de Eduardo que se descargan desde la página | |
| `herramientas/*.ps1, *.bat` | Stock, horario, zip, login GitHub, servidor de prueba, leer formulario, imagen GoExt | Ver MIGRACION.md §12 |
| `galeria/`, `galeria/mini/`, `logos/`, `tutoriales/`, íconos, `clarogo-2026.png` | Recursos gráficos | |
| `original/` | Archivos guardados al inicio del repositorio (12-11-2026). No forman parte del proyecto actual | **No modificar ni usar como fuente** |
| `.gitignore` | Ignora `.claude/` | |

### `extension/` (GoExt 1.77.0)

| Archivo | Dónde corre | Función |
|---|---|---|
| `manifest.json` | | MV3, atajo Alt+Shift+G, permisos `activeTab scripting clipboardWrite storage unlimitedStorage notifications downloads` |
| `fondo.js` | service worker | Centro: recibe pedidos de la página y de los content scripts, abre/consulta pestañas, notificaciones, actualización |
| `puente.js` | `cotizadora.github.io/clarogo/*` (document_start) | Puente `window.postMessage` ⇄ `chrome.runtime` |
| `popup.html/js` | ventanita | Lee datos de Genesys, tipificación, copiar, enviar a Mi Planilla. **Nunca con scroll vertical** |
| `llamada.js`, `conclusion.js`, `estado.js`, `reloj.js` | Genesys (`*.pure.cloud`, `*.mypurecloud.com`, `*.genesys.cloud`) | Datos de la llamada, código de conclusión, estado y reloj, alerta de llamada cortada |
| `deuda.js` | Claro, Entel, Movistar, WOM, Mundo (tumundo) | Lee la deuda y la devuelve (incluye monto) |
| `front.js` | `fvc-prod.clarovtrcloud.com` | Consulta en el Front comercial |
| `rutif.js` | nombrerutyfirma.com | Rutificador en segundo plano |
| `chilexpress.js` | `centrodeayuda.chilexpress.cl/sucursales*` | Sucursales para despacho |
| `formas.js` | los 2 formularios de Google (venta y no venta) | Llenado asistido |
| `tipos.js`, `historial.html/js`, `actualizar.html/js` | | Tipificaciones, historial (`historial_tip`), aviso de versión |

### Almacenamiento del navegador (origen `cotizadora.github.io`)

| Clave | Contenido |
|---|---|
| `clarogo_control_v1` (`CT_KEY`) | **Clientes de Mi Planilla** (arreglo `CT`) |
| IndexedDB `clarogo-respaldo` | Handle de la carpeta (`'carpeta'`) y copias automáticas por hora |
| `clarogo_cx_v1`, `clarogo_columnas_v2`, `clarogo_horario_v1`, `clarogo_vista_ct`, `clarogo_tema`, `clarogo_sonido`, `clarogo_telefono`, `clarogo_firma`, `clarogo_plantilla`, `clarogo_adjuntar`, `clarogo_alarma`, `clarogo_fav_vigia`, `clarogo_novedades_dia`, `clarogo_soy_autor`, `agentName` | Preferencias |
| `clarogo_gh_token` (`GH.key`) | Token de GitHub para publicar stock (solo en ese navegador) |

La sección **Limpieza de caché** borra todo esto: probarla siempre en navegador antes de tocarla.

---

## C. Accesos, credenciales e integraciones

**Ningún secreto está ni debe estar en este documento.**

| Servicio | Cuenta / ubicación | Cómo se obtiene | Verificado |
|---|---|---|---|
| GitHub (push) | usuario `cotizadora`; credencial en Git Credential Manager de Windows | `herramientas\login-github.ps1` en terminal del usuario (código de dispositivo, MIGRACION §4) | Sí, push funcionó el 03-12-2026 |
| GitHub Pages | repo `cotizadora/clarogo`, rama `main`, raíz | Automático al push | Sí (2.75.0 publicado) |
| Token "Publicar para todos" (stock) | `localStorage.clarogo_gh_token` del navegador de Eduardo | Se crea en GitHub (Contents R/W solo de clarogo) desde el cuadro del Stock | No verificado en esta sesión |
| Clave de administrador (`#admin`, 5 toques en la fecha del stock) | Solo la huella SHA-256 está en `index.html` | La sabe Eduardo | No aplica |
| Genesys, Front FVC, formularios de Google, WhatsApp Web, portales de pago | Cuentas de trabajo de Eduardo en Edge | Él inicia sesión. GoExt puede guardar credenciales del Front **solo en ese PC y con su consentimiento** | Requiere PC real |
| Formulario de venta | `https://docs.google.com/forms/d/e/1FAIpQLSe3nbhazUn9YVJqTLlP6tOdMZum-VkfEa9wTE8yAGPTqVuRsw/viewform` | Uno por línea | |
| Formulario de no venta | `https://docs.google.com/forms/d/e/1FAIpQLSeWwyqN1vbUn3wOvHTImDsNFbUwVvG0rijrWWggigDqOrgJHQ/...` | Interactúa con Genesys | |

No hay variables de entorno de producción. `GOEXT_BASE` solo para probar el instalador (MIGRACION §6).

---

## D. Flujos funcionales

### D1. Cliente llega desde GoExt a Mi Planilla
1. En Genesys, Eduardo abre GoExt (clic o Alt+Shift+G). `popup.js` lee nombre, RUT, teléfono, dirección, correo de la interacción (`llamada.js`).
2. "Enviar a Mi Planilla": `fondo.js` busca o abre la pestaña de ClaroGo!, `puente.js` entrega un mensaje `tipo:'clarogo-ct'` a la página.
3. `index.html` agrega o mezcla el registro (`ctAgregar` / `ctMezclar`), guarda (`ctGuardar` → localStorage + archivo de la carpeta) y repinta (`ctPinta`).
4. La planilla se copia a GoExt (Historial) en cada guardado.

### D2. Respaldo en carpeta y sincronización (2.70.0)
- Botón "📁 Elegir carpeta ClaroGo" → `respConectar()` con `showDirectoryPicker({id:'clarogo-carpeta', mode:'readwrite', startIn:'desktop'})`; handle en IDB `clarogo-respaldo` clave `'carpeta'`.
- Archivo único `ARCH_NOMBRE = 'ClaroGo-planilla.json'`. `respVigia()` revisa cada `VIGIA_SEG = 3` s; guarda `AUTO_EDIT_SEG = 1.5` s después de cada edición; `respSync` junta (no borra) y solo escribe si hay diferencia.
- "⬇️ Exportar planilla" (`respExportar`) baja el mismo formato; "📂 Importar" o arrastrar el archivo sobre `#v-control` lo junta. Acepta también el antiguo `ClaroGo-planilla-control.json`, Excel de ClaroGo! y .txt.
- Errores conocidos: navegadores sin `showDirectoryPicker` muestran aviso de usar Chrome/Edge; el permiso de carpeta puede pedirse de nuevo en cada visita.

### D3. Revisar deuda
Botón de la columna Deuda → `tipo:'clarogo-deuda'` → `fondo.js` abre el portal de pago de la compañía de la línea 1 (`r.origen`) → `deuda.js` lee el resultado → `clarogo-deuda-res` → la página guarda `r.deuda` y `r.deudaMonto` y llama `excRefrescar(r)`. Portal de Claro nuevo: `pagos.clarochile.cl/landing` (GoExt 1.76.1).

### D4. Excepción de boleta (2.71.0 a 2.73.0)
- Tabla `EXCEPCIONES` (dato comercial): tope = `18000 + 9000·(n−1)` hasta `$63.000` (6 o más líneas). `excTope(n)`, `excMonto(r)`, `excCalc(r)` → `{estado:'sinMonto'|'aplica'|'no', n, tope, monto, k}`.
- Columna propia "Excepción de boleta" (después de Deuda), `excCelda(r)`: "Sin deuda" / "Falta el monto" (abre ficha) / "✗ No aplica" / "$X de $Y" con círculos **Sí/No** (`excRadios`, `data-exc`). Se decide **en la llamada**: nunca automático.
- Sí → `r.excBol='si'` y se agrega una nota una sola vez. Script: el paso "Beneficio de pago de boleta (excepción)" con el texto de Eduardo aparece solo con `excBol==='si'`; si aplica y no se decidió, aparece "por decidir" con Sí/No.

### D5. Líneas a portar, compañía por línea y contacto (2.72.0 a 2.75.0)
- Campos: `r.telefono` (contacto, llega de GoExt), `r.fono` (número a portar línea 1), `r.fonoOtro` (true = otro número), `r.adic` (adicionales separados por coma/;/salto), `r.nlin` (cantidad), `r.origen` (compañía línea 1, la de la deuda), `r.adicOrigen` (compañías de adicionales separadas por `|`; vacío = igual a la línea 1).
- `lineasDe(r)`, `portaMismo(r)`, `portarFilaHTML`, `portarFichaHTML`, `portarRepintar`, `lineasNeon`, `lineasPrimerVacio`, `lnMiniHTML`, `compCeldaHTML`, `compRepintar`, `adicOrigenes`.
- Fila chica (2.75.0): **Dirección / Correo / Fono (contacto)** en la celda `td.c-dir`; **A portar** (`td.c-port`) solo números, con círculo 1 (naranjo) y 2, 3... (azul); línea 1 con check y **el número completo visible** (`.num-mismo`), o casillero "Otro número"; **Compañía** (`td.c-comp`) un select por línea.
- Elegir 2 o más líneas abre la ficha, enfoca el primer casillero vacío (60 ms) y hace scroll (1050 ms) con neón moderado hasta completar los números.
- En celular (≤720 px) la columna de dirección se oculta y el contacto aparece arriba de A portar (`.con-movil`).

### D6. Script de cierre, Ingreso de venta, Stock
- Script (`#v-script`): `ctAScript`/`scCargar` toman la ficha; `SC_REPINTA` repinta. Usa planes del bloque "DATOS COMERCIALES".
- Ingreso de venta: un formulario de Google **por línea**; `clarogo-venta-lineas` a GoExt (`formas.js`).
- Stock: carga `datos/stock.csv` y `stock-info.json`; botón Elegir enlaza el equipo al cliente de la ficha (2.64.0).

### D7. Otros
Rutificador (`clarogo-rutif`), Front (`clarogo-front`, `clarogo-front-resultados`), Chilexpress (`clarogo-cx`, `CX_KEY`), llamar por Genesys (`clarogo-llamar`), WhatsApp con lámina (`clarogo-wa`), ofertas (`clarogo-ofertas`), perfil (`clarogo-perfil`), horario (`datos/horario.json`).

---

## E. Arquitectura y relaciones

```mermaid
flowchart LR
  subgraph Navegador de Eduardo
    P[index.html ClaroGo!] <-- postMessage --> PU[puente.js]
    PU <-- chrome.runtime --> F[fondo.js]
    POP[popup] --> F
    F <--> G[llamada/conclusion/estado/reloj en Genesys]
    F <--> D[deuda.js portales de pago]
    F <--> FR[front.js FVC]
    F <--> R[rutif.js]
    F <--> CX[chilexpress.js]
    F <--> FO[formas.js Google Forms]
    P <--> LS[(localStorage clarogo_control_v1)]
    P <--> IDB[(IndexedDB clarogo-respaldo)]
    P <--> ARCH[(C:\ClaroGo\ClaroGo-planilla.json)]
  end
  P -- fetch --> GH[GitHub Pages datos/*.csv json]
  P -- API GitHub con token --> REPO[(repo cotizadora/clarogo)]
  REPO --> GH
```

- **Central**: `index.html` (todo) y `fondo.js` (todo lo de la extensión). `puente.js` es el único canal entre ambos: cambiar un `tipo` de mensaje en un lado rompe el otro.
- **Aislados**: `original/`, `tutoriales/`, `galeria/`, `descargas/`.
- **Críticos**: `CT` y `CT_KEY` (datos de clientes), funciones `ctGuardar/ctMezclar/respSync` (pérdida de datos si fallan), `ext/extension-archivos.txt` + zip (instalación de compañeros), `matches` de `manifest.json` (dependen de URLs de terceros).

---

## F. Estado real del desarrollo

| Módulo | Estado |
|---|---|
| Publicación GitHub Pages, versión 2.75.0 | TERMINADO Y FUNCIONAL (verificado en línea 03-12-2026) |
| Separación Contacto / A portar / Compañía, número completo en línea 1 | IMPLEMENTADO, REQUIERE VALIDACIÓN de Eduardo con clientes reales (probado en navegador de prueba a 1366 px y celular) |
| Excepción de boleta (columna, ficha, Script) | IMPLEMENTADO, REQUIERE VALIDACIÓN con deuda real de GoExt |
| Respaldo en carpeta `C:\ClaroGo` en tiempo real | IMPLEMENTADO, REQUIERE VALIDACIÓN (probado con OPFS, no con el selector real en el PC de Eduardo) |
| Chilexpress en despacho (2.67.0 / 1.77.0) | REQUIERE VALIDACIÓN en sitio real |
| Portal de pagos Claro nuevo (1.76.1) | REQUIERE VALIDACIÓN |
| Llamada cortada, lámina WhatsApp al recargar, Rutificador en segundo plano, aviso de versión GoExt | REQUIERE VALIDACIÓN (pendientes desde 20-11) |
| Stock, Oferta, Script, Galería, Tutoriales, Descargas, Horario | Funcionando en uso diario (no reverificados en esta sesión) |
| Actualizar planes del portal | PENDIENTE (requiere fuente oficial de Eduardo) |
| "encode" | PENDIENTE de aclarar; no hacer nada |
| Audios | PENDIENTE ("Próximamente") |
| Publicar GoExt en tienda de Edge | PENDIENTE (requiere cuenta Partner Center) |

Último estado estable conocido: commit `2b04707` (2.75.0). El anterior estable: `2e975fe` (2.74.0).

---

## G. Reglas inquebrantables

1. **Datos de clientes**: nunca subir `ClaroGo-planilla.json`, `ClaroGo-planilla-control.json` ni ningún dato de clientes a GitHub ni a servicios externos. Nunca poner el RUT real de Eduardo en código, README ni commits (hay archivos en `Documents\CLARO` con su RUT en el nombre: no copiarlos al repo).
2. **Contraseñas**: Claude nunca escribe contraseñas por Eduardo.
3. **Tipificaciones**: nunca eliminar ni cambiar automáticamente una tipificación.
4. **Horario**: las columnas de grupo A/B/C/D nunca se publican.
5. **GoExt**: nunca abre ventanas ni su ventanita sola; la ventanita **nunca** con scroll vertical (lo nuevo va al espacio libre de la columna izquierda). No actualizar GoExt en el PC de Eduardo. No desactivar Control inteligente de aplicaciones.
6. **Diseño**: sin overlays que tapen información, sin fundidos, neón moderado, íconos Material (no inventar diseños de Claro), no imitar un sitio oficial de Claro (debe decir que es no oficial). Voz y textos chilenos naturales, sin "pa", sin voseo, sin guiones largos, "usted" con clientes.
7. **Alcance**: cambiar solo lo que Eduardo pide; si hay duda de diseño, preguntar.
8. **Datos comerciales** (precios, planes, `EXCEPCIONES`, stock): solo con fuente de Eduardo, anotando fecha y fuente en README.
9. **Codificación**: nunca `Get-Content | Set-Content` de PowerShell 5 sobre `index.html` (rompe acentos y agrega BOM). Usar Edit, `sed` o Python (`open(..., encoding='utf-8', newline='')`). Verificar `grep -c 'Ã'` = 0.
10. **Zip de GoExt**: solo con `herramientas\armar-zip.ps1`; verificar cantidad de archivos y versión.
11. **Neocities**: https://financiamiento.neocities.org/ **no tiene nada que ver con este proyecto** (lo aclaró Eduardo el 03-12-2026). No usarlo como fuente ni descargarlo, aunque `CLAUDE.md`, `README.md` y `MIGRACION.md` todavía lo mencionen.
12. **Cada cambio**: subir `APP_VERSION` (y `extension/manifest.json` si cambia GoExt), entrada en README "Historial de cambios", commit, push, verificar en línea.

Antes de modificar: `git status` limpio y `git log` revisado (el último commit es el respaldo). Antes de publicar: probar en el servidor local con navegador integrado, a 1366x768 y celular si toca la planilla.

---

## H. Procedimientos operativos

### Preparar (verificado en este PC)
```bash
export PATH="/c/Users/Claro/AppData/Local/Programs/Git/cmd:$PATH"
cd /c/Users/Claro/Documents/CLARO/ClaroGo/repo
git fetch origin && git status -sb
git log -15 --format='%h %ad %s' --date=format:'%Y-%m-%d %H:%M'
curl -s "https://cotizadora.github.io/clarogo/?x=$RANDOM" | grep -o "APP_VERSION = '[0-9.]*'"
```
No hay dependencias que instalar (sin npm).

### Probar localmente (verificado)
- Copiar `index.html` a una carpeta de prueba (por ejemplo el scratchpad) como `clarogo.html`, con `datos/` si se necesita stock.
- Servir con `herramientas\servidor-prueba.ps1 -Root <carpeta> -Port 8765` mediante `.claude/launch.json` (configuración "prueba-local") y `preview_start`. **Ojo**: el `launch.json` actual en `Documents\CLARO\.claude\launch.json` apunta a un `serve.ps1` dentro de una carpeta temporal de una sesión vieja (`...\Temp\claude\342538a873b940df\...\scratchpad`); si ya no existe, cambiarlo a `herramientas\servidor-prueba.ps1`.
- Abrir `http://localhost:8765/clarogo.html?v=N#control`. Pruebas de ancho: `resize_window` 1366x768 y `mobile`; volver a `desktop` al terminar.
- Clientes de prueba con nombre "PRUEBA ..." y marcarlos `borrado=true` al terminar. Nunca usar el `.json` real dentro del repo.

### Cambios grandes (verificado)
Script Python en el scratchpad con helper `rep(a,b)` que exige exactamente 1 coincidencia, ejecutado con `python.exe -I script.py index.html`. Escribir el script con la herramienta Write (un heredoc con texto raro fue bloqueado por un control de seguridad).

### Publicar (verificado)
```bash
sed -i "s/APP_VERSION = '2.75.0'/APP_VERSION = '2.76.0'/" index.html
# Entrada del README: escribir entrada.md y luego
sed -i "/^## Historial de cambios/r entrada.md" README.md
grep -c 'Ã' index.html README.md      # debe ser 0
git add index.html README.md
git commit -m "ClaroGo! 2.76.0: ...

Co-Authored-By: ..."
git push -q origin main
for i in $(seq 1 30); do v=$(curl -s "https://cotizadora.github.io/clarogo/?x=$RANDOM" | grep -o "APP_VERSION = '[0-9.]*'"); echo $v; [ "$v" = "APP_VERSION = '2.76.0'" ] && break; sleep 10; done
```
Si cambia GoExt: subir `version` del manifest, correr `armar-zip.ps1` (MIGRACION §5) y verificar el zip publicado.

### Volver atrás
```bash
git revert <commit>      # preferido: crea un commit que deshace
git push origin main
```
No usar `reset --hard` ni `push --force` sin autorización expresa.

---

## I. Historial y decisiones

Detalle completo en `README.md`. Sesión del 03-12-2026:

| Versión | Cambio | Decisión / motivo |
|---|---|---|
| 2.70.0 | Respaldo en carpeta fija `C:\ClaroGo`, un solo formato, sincronización 3 s | Eduardo pidió algo simple y en tiempo real; fuera de OneDrive para evitar conflictos |
| 2.71.0 | Excepción de boleta automática (líneas × deuda) | Texto del beneficio entregado por Eduardo |
| 2.72.0 | Check "mismo número" u otro; 2+ líneas abre la ficha con neón | "león" = neón |
| 2.73.0 | Columna propia de excepción con círculos Sí/No | La píldora dentro del botón de deuda "quedó horrible" y apretada en pantallas chicas |
| 2.74.0 | Contacto, A portar y Compañía en columnas separadas; compañía por línea (`adicOrigen`) | No mezclar contacto con números a portar; líneas pueden venir de compañías distintas |
| 2.75.0 | Contacto pasa a la celda Dirección/Correo ("Fono"); A portar solo números; línea 1 muestra el número completo | Eduardo lee los números al cliente: **todos los números deben verse explícitos, nunca "Mismo número"** |

Errores ya resueltos que no deben repetirse:
- Hora "02:27:38 p. m." → usar `toTimeString().slice(0,8)`.
- Notas duplicadas al marcar Sí → revisar si el texto ya existe.
- Scroll de la ficha antes de la animación de 1 s → separar foco (60 ms) y scroll (1050 ms).
- Reglas `.vm` (línea ~897) pisaban el media query de anchos → bloque `@media (max-width:1500px)` posterior.
- A 1366 px: textos cortados en A portar y Excepción → fuentes y espacios reducidos; etiqueta "Fono" en vez de "Contacto" para que quepan 9 dígitos.
- Antes (MIGRACION §9): acentos rotos por PowerShell, zip vacío, ventanas que se abrían solas.

---

## J. Manual para la nueva sesión

1. Lee completo este documento, `CLAUDE.md` y `MIGRACION.md` §0 y §9 antes de modificar nada.
2. Compara el estado real (`git log`, `APP_VERSION` local y publicado, manifest) con lo que dice aquí; si difiere, manda el código y anota la diferencia.
3. No reconstruyas ni reemplaces funcionalidades existentes; no toques módulos terminados que Eduardo no mencionó.
4. No inventes rutas, credenciales, configuraciones ni comportamientos.
5. No pidas otra vez lo que ya está documentado.
6. Antes de intervenir, ubica la función exacta (grep en `index.html`) y sus dependencias (repintados, `postMessage`, CSS de 1366 px y celular).
7. Cambios mínimos; prueba en el navegador integrado (1366x768 y celular) que no haya regresiones ni textos cortados.
8. Publica con el procedimiento de H y actualiza README (y este archivo si cambia algo estructural).
9. Responde siempre en español, incluidos los recuadros y botones.
10. Prioriza la estabilidad: los datos de clientes no se pueden perder.

---

## PENDIENTES DE VERIFICACIÓN PARA LA NUEVA SESIÓN

| Dato | Tipo | Por qué importa | Cómo verificar |
|---|---|---|---|
| Que 2.74.0 y 2.75.0 se vean bien con clientes reales en el PC de Eduardo | Confirmado en prueba, desconocido en real | Cambio visual grande en la planilla | Pedir captura a Eduardo |
| Selector de carpeta real y sincronización entre navegadores | Inferido (probado con OPFS) | Riesgo de pérdida de datos | Eduardo elige `C:\ClaroGo` en dos navegadores y edita |
| GoExt devuelve `deudaMonto` con el portal real | Inferido | La excepción depende del monto | Revisar deuda de un cliente real |
| Chilexpress y portal de pagos Claro nuevo | Inferido | Sitios de terceros cambian | Uso real |
| Token "Publicar para todos" vigente en el navegador | Desconocido | Publicar stock desde la página | Eduardo prueba Actualizar stock |
| Credencial de GitHub en este PC | Confirmado 03-12-2026 | Push | `git push --dry-run origin main` |
| `Documents\CLARO\.claude\launch.json` apunta a un `serve.ps1` temporal | Confirmado | La prueba local puede fallar en una sesión nueva | Ajustar a `herramientas\servidor-prueba.ps1` |
| Si Eduardo cambió su contraseña de GitHub tras escribirla en el chat (18-11-2026) | Desconocido | Seguridad | Preguntarle |
| `CLAUDE.md`, `README.md` y `MIGRACION.md` todavía nombran Neocities como sitio del proyecto | Confirmado | Eduardo dice que no tiene relación | Preguntarle si se quitan esas menciones |
| Significado de "encode" | Desconocido | Pendiente de `CLAUDE.md` | Preguntarle |
| Fuente oficial para actualizar planes | Acceso pendiente | Datos comerciales | Pedírsela a Eduardo |

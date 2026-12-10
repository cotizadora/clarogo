# Guía de traspaso de ClaroGo! para Sarai

Esta guía es para que puedas mantener y actualizar ClaroGo! y GoExt con **Claude Code** cuando Eduardo ya no esté en el equipo.
No necesitas saber programar: tú le pides los cambios a Claude en palabras normales y él los hace, los prueba y los publica.

---

## 1. Qué recibes

| Pieza | Qué es | Dónde está |
|---|---|---|
| **ClaroGo!** | El portal de ventas (stock, ofertas, script, Mi Planilla, horario, guía, descargas) | https://cotizadora.github.io/clarogo/ |
| **GoExt** | La extensión de Edge o Chrome que conecta Genesys con ClaroGo! | Se instala desde Descargas de ClaroGo! |
| **El repositorio** | Donde vive todo el código. Al guardar un cambio ahí, la página se actualiza sola en 1 a 3 minutos | https://github.com/cotizadora/clarogo |
| **Guía de uso** | Video guiado con voz para los ejecutivos | Botón "Guía de uso" del menú |

Todo es **una herramienta no oficial**, no es de Claro Chile.

---

## 2. Lo que necesitas antes de empezar

1. **Una cuenta de GitHub tuya** (gratis, en https://github.com/signup). Usa tu propio correo.
2. **Que Eduardo te agregue como colaboradora** del repositorio:
   GitHub → repositorio `cotizadora/clarogo` → **Settings** → **Collaborators** → **Add people** → tu usuario.
   Te llega un correo de invitación: ábrelo y presiona **Accept invitation**.
   Así no necesitas la contraseña de nadie: publicas con tu propia cuenta.
3. **Una cuenta de Claude con Claude Code** (plan Pro o superior) y la aplicación de escritorio de Claude: https://claude.ai/download
4. Un computador con Windows y Edge.

---

## 3. Preparar tu computador (una sola vez)

1. Descarga y abre este archivo:
   **https://cotizadora.github.io/clarogo/herramientas/preparar-pc-sarai.bat**
   (si Windows muestra "Windows protegió su PC", presiona **Más información** → **Ejecutar de todas formas**. Si dice que **Control inteligente de aplicaciones** lo bloqueó, no desactives esa protección: pídele a Claude que haga los mismos pasos desde su consola.)
2. El archivo hace solo lo siguiente:
   - instala **Git** si no lo tienes (sin permisos de administrador);
   - descarga el repositorio en `Documentos\CLARO\ClaroGo\repo`;
   - deja listos los programas de stock y horario en `Documentos\CLARO\ClaroGo`;
   - crea en el escritorio los accesos **Actualizar stock ClaroGo** y **Actualizar horario ClaroGo**;
   - deja en `Documentos\CLARO\CLAUDE.md` las instrucciones para que Claude sepa cómo trabajar contigo;
   - abre el inicio de sesión de GitHub.
3. **Inicio de sesión en GitHub:** en la ventana negra aparece un código de 8 caracteres y se abre Edge en github.com/login/device. Entra con **tu** cuenta, escribe el código, **Continue** y **Authorize**.
4. Al final te muestra "Listo". Puedes volver a abrirlo cuando quieras: no borra nada, solo pone todo al día.

---

## 4. Abrir Claude Code

1. Abre la aplicación **Claude** → pestaña **Code**.
2. Elige la carpeta **Documentos\CLARO** como carpeta de trabajo.
3. Primer mensaje recomendado:

   > Hola, soy Sarai y ahora administro ClaroGo!. Lee CLAUDE.md, ClaroGo/repo/CLAUDE.md, ClaroGo/repo/MIGRACION.md y ClaroGo/repo/TRASPASO-SARAI.md, revisa con git que el repositorio esté al día y dime en qué versión está la página.

Claude ya conoce las reglas del proyecto porque están en esos archivos.

---

## 5. Tareas de todos los días

### Actualizar el stock
1. Descarga el Excel diario de stock.
2. Doble clic en **Actualizar stock ClaroGo** del escritorio.
3. Elige el Excel, revisa el resumen y presiona **Sí**. En 1 a 3 minutos la página muestra el stock nuevo.

### Actualizar el horario de ejecutivos
1. Doble clic en **Actualizar horario ClaroGo** del escritorio.
2. Elige el Excel de turnos, revisa y confirma.
3. Las columnas de grupos (A, B, C, D) nunca se publican: el programa las ignora.

### Cambiar algo en la página
Escríbele a Claude lo que quieres, por ejemplo:

- "En Oferta Personas cambia el precio del Plan 500 a $X. La fuente es la planilla comercial del día tal."
- "Agrega esta pregunta en Preguntas y Respuestas: …"
- "Sube esta lámina nueva a la Galería" (adjunta la imagen).
- "En GoExt el botón tal no funciona en el Front, revísalo."

Claude prueba el cambio, sube la versión, lo anota en el README, lo publica y te confirma cuando ya está en internet.

### Si algo salió mal
Dile a Claude: **"Vuelve la página a la versión anterior"**. Todo cambio queda guardado en GitHub y se puede deshacer.

---

## 6. Reglas importantes (Claude ya las sabe, pero tú también debes conocerlas)

- **Precios, planes y stock** solo se cambian con una fuente oficial. Dile a Claude de dónde salen; él lo anota en el README con la fecha.
- **Datos de clientes:** las planillas de clientes (`ClaroGo-planilla.json`, Excel exportados, páginas guardadas del Front) **nunca** se suben a GitHub ni se pegan en el chat. El repositorio es público.
- **Contraseñas:** nunca las escribas en el chat de Claude. Si Claude necesita una sesión (GitHub, Front, Genesys), tú la inicias en el navegador.
- **No desactives** el Control inteligente de aplicaciones de Windows.
- Textos en español natural: "para" (nunca "pa"), sin voseo, sin guiones largos, trato de "usted" con clientes.
- ClaroGo! no debe parecer un sitio oficial de Claro.
- Cada cambio: subir la versión, anotarlo en el README, publicar y revisar que se vea en internet.
- **GoExt:** si cambia la extensión, Claude sube su versión y arma el .zip con `herramientas\armar-zip.ps1`. Los ejecutivos la actualizan solos (o con "Actualizar GoExt" del escritorio).

---

## 7. Accesos que no están en esta guía

Por seguridad, aquí no hay contraseñas ni datos personales.

- **Clave de administrador de la página** (`#admin`): pídesela a Eduardo en persona. No la necesitas si usas los accesos del escritorio para stock y horario.
- **Clave de GitHub para "Publicar para todos" desde la página:** tampoco la necesitas; los accesos del escritorio publican con tu sesión de GitHub.
- **Firma del pie de página:** el nombre de Eduardo en el pie de página y lo que abre son de él. Déjalos como están.

---

## 8. Dónde está cada cosa en el repositorio

| Archivo o carpeta | Qué contiene |
|---|---|
| `index.html` | Toda la página ClaroGo! (un solo archivo) |
| `extension/` | El código de GoExt |
| `ext/` | El instalador y el .zip de GoExt que bajan los ejecutivos |
| `datos/` | Stock y horario publicados |
| `ofertas/`, `galeria/`, `logos/` | Imágenes de planes, galería y logos |
| `tutoriales/guia/` | La guía de uso con voz |
| `reel/` | Generador de reel personalizado |
| `herramientas/` | Programas de stock, horario, zip de GoExt e inicio de sesión de GitHub |
| `README.md` | Historial de cambios (lo más nuevo arriba) |
| `CLAUDE.md`, `MIGRACION.md` | Instrucciones técnicas para Claude |

---

Mucho éxito, Sarai. Cualquier duda, pregúntale a Claude: "¿cómo funciona tal cosa en ClaroGo!?" y te lo explica mirando el código.

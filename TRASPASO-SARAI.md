# Guía para Sarai: actualizar ClaroGo!

Con esta guía puedes mantener al día tres cosas de ClaroGo!: la **oferta comercial**, el **stock** y el **horario de ejecutivos**.
Todo se hace con tres accesos del escritorio. No necesitas programar ni instalar nada más.
Cualquier otro cambio en la página lo ve Eduardo.

Página: https://cotizadora.github.io/clarogo/

---

## 1. Antes de empezar (una sola vez)

1. **Crea una cuenta de GitHub** (gratis) en https://github.com/signup con tu correo.
2. **Envíale tu nombre de usuario a Eduardo.** Él te agrega al proyecto. Te llega un correo de GitHub: ábrelo y presiona **Accept invitation**.
   Así publicas con tu propia cuenta y no necesitas la contraseña de nadie.

---

## 2. Preparar tu computador (una sola vez)

1. Descarga este archivo y ábrelo con doble clic:
   **https://cotizadora.github.io/clarogo/herramientas/preparar-pc-sarai.bat**
   - Si Windows muestra "Windows protegió su PC", presiona **Más información** y luego **Ejecutar de todas formas**.
   - Si dice que lo bloqueó el **Control inteligente de aplicaciones**, no desactives esa protección: avísale a Eduardo.
2. El archivo instala Git (sin permisos de administrador), descarga una copia de la página y crea en tu escritorio:
   - **Actualizar oferta ClaroGo**
   - **Actualizar stock ClaroGo**
   - **Actualizar horario ClaroGo**
3. Al final te pide **iniciar sesión en GitHub**: en la ventana negra aparece un código de 8 caracteres y se abre Edge. Entra con **tu** cuenta, escribe el código y presiona **Continue** y después **Authorize**.
4. Cuando diga "Listo", ya puedes usar los tres accesos.

Si algún día los accesos fallan, vuelve a abrir `preparar-pc-sarai.bat`. No borra nada, solo pone todo al día.

---

## 3. Actualizar la oferta comercial

Úsalo cuando cambien los precios de los planes o llegue una lámina nueva.

1. Doble clic en **Actualizar oferta ClaroGo**.
2. Se abre una ventana con **los precios que tiene hoy la página**:
   - Plan 500, 800 y 1000: precio de los primeros meses y precio fijo después.
   - Plan 500 + Netflix.
   - Meses de promoción de los planes.
   - Líneas adicionales de cada plan (precio, meses y precio después; meses 0 significa precio fijo siempre).
   - Plan Persona Mayor.
   - Oferta PNG (valores más IVA): 1 línea, 2 o más líneas y precio de lista.
3. Cambia **solo** los valores que correspondan. Escribe los números sin puntos ni signo peso (por ejemplo `6990`).
4. **Láminas (opcional):** si cambió la gráfica de un plan, presiona su botón y elige la imagen nueva.
5. Escribe la **fuente** del cambio, por ejemplo: *Lámina "Planes 5G" de Comercial del 15-12-2026*. Es obligatoria.
6. Presiona **Revisar y publicar**. Te muestra la lista de lo que cambia: si está bien, presiona **Sí**.
7. Espera uno o dos minutos. Te avisa cuando ya está en línea y abre la sección Oferta.

Lo que cambias se aplica en toda la página: Oferta Personas, Oferta PNG, el Script, la calculadora y los mensajes de WhatsApp.
Si necesitas cambiar algo que no está en la ventana (por ejemplo los GB, el roaming o un plan nuevo), pídeselo a Eduardo.

---

## 4. Actualizar el stock

1. Descarga el Excel diario de stock.
2. Doble clic en **Actualizar stock ClaroGo**.
3. Elige el Excel, revisa el resumen y presiona **Sí**.
4. En uno o dos minutos la página muestra el stock nuevo con su fecha.

---

## 5. Actualizar el horario de ejecutivos

1. Doble clic en **Actualizar horario ClaroGo**.
2. Elige el Excel de turnos, revisa el resumen y confirma.
3. Las columnas de grupos (A, B, C, D) nunca se publican: el programa las ignora.

---

## 6. Reglas importantes

- **Precios solo con fuente oficial.** La fuente queda anotada en el historial de cambios con la fecha.
- **Revisa dos veces antes de presionar Sí.** Lo que publicas lo ven todos los ejecutivos.
- **Nunca** publiques datos de clientes ni compartas planillas de clientes.
- **Nunca** escribas contraseñas en ningún archivo ni se las des a nadie.
- **No desactives** el Control inteligente de aplicaciones de Windows.
- Si te equivocaste en un precio, vuelve a abrir **Actualizar oferta ClaroGo**, corrige el valor y publica otra vez.

---

## 7. Si algo sale mal

| Qué pasa | Qué hacer |
|---|---|
| Un acceso dice "No se pudo subir a GitHub" | Revisa la conexión a internet y vuelve a intentarlo. Si sigue, abre otra vez `preparar-pc-sarai.bat` e inicia sesión en GitHub |
| La página no muestra el cambio | Espera unos minutos y recarga con **Ctrl+F5** |
| La ventana de oferta dice que no encontró un valor | La página cambió por dentro: avísale a Eduardo |
| Cualquier otra cosa | Avísale a Eduardo |

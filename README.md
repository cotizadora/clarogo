# ClaroGo!

Portal de apoyo para ventas de equipos y planes con portabilidad. Es una herramienta no oficial, desarrollada por Eduardo Pérez. No es un sitio de Claro Chile.

- Sitio publicado: https://cotizadora.github.io/clarogo/
- Repositorio: https://github.com/cotizadora/clarogo

## Estructura

- `clarogo-2026.png`: miniatura que aparece al compartir el enlace.
- `index.html`: todo el portal en un solo archivo, con CSS y JavaScript propios. No usa CDN, fuentes externas ni librerías.
- `datos/stock.csv`: stock de equipos. Es lo único que hay que tocar para actualizar el stock.
- `galeria/`: imágenes de equipos optimizadas (1600 px) y `galeria/mini/` con las miniaturas.
- `tutoriales/`: los tres tutoriales interactivos originales, sin fuentes externas.
- `original/`: copia intacta del sitio de Neocities descargada el 12-11-2026. No se modifica.
- `reel/`: generador del reel de portabilidad para historias (ver `reel/README.md`).
- `CLAUDE.md`: instrucciones del proyecto.

## Cómo actualizar el stock

**Lo más simple (computador de Eduardo):** doble clic en el ícono **Actualizar stock ClaroGo** del escritorio. Se abre la carpeta Descargas con el último Excel ya marcado; se elige, se revisa el resumen y se presiona Sí. Publica con la sesión de GitHub que ya tiene el computador, sin claves, y avisa cuando el stock está en línea. El programa es `herramientas/actualizar-stock.ps1` (instalado en Documentos\CLARO\ClaroGo) y usa las mismas reglas que el portal.

**Desde la página:**

Se hace desde el mismo portal, sin editar la página:

1. Entra a **Stock de Equipos** y presiona **Actualizar stock**.
2. Elige o arrastra el Excel del stock diario tal como llega (por ejemplo `Stock Diario + Planilla de precios 16-11.xlsx`). El portal lo lee directo, sin convertirlo.
3. Revisa el resumen y la **fecha del stock**, que se toma del nombre del archivo. Corrígela si no corresponde.
4. Presiona **Publicar para todos**. En uno o dos minutos todos ven el stock nuevo, y el portal avisa cuando ya está en línea.

Cómo se arma el stock desde el Excel:

- Hoja Stock: Material (SKU), Marca, Stock disp., Pie Referencial y 18 cuotas referenciales (Financiamiento Portabilidad). Si un SKU viene en más de una fila, se suma su stock.
- Hoja Planilla: el nombre del equipo es el Modelo Comercial. Los equipos Vigentes sin stock se agregan con stock 0, para que al buscarlos aparezcan como sin stock.
- Se omiten los productos sin pie o cuota (#N/A) y los equipos que no están Vigentes.

La fecha se guarda en `datos/stock-info.json` y aparece destacada arriba de la tabla de Stock: verde si es de hoy, amarilla si es de ayer y roja si es más antigua.

**Conexión con GitHub (una sola vez por computador):** en el mismo cuadro, en "Conexión con GitHub", sigue los pasos para crear una clave de GitHub con acceso solo al repositorio clarogo (Contents: Read and write) y pégala. La clave queda guardada solo en ese navegador, y Limpiar caché no la borra. Si se pierde o se filtra, bórrala en GitHub y crea otra.

Sin la conexión, en "Otras formas de cargar" se puede descargar `stock.csv` y subirlo a la carpeta `datos` del repositorio.
## Cómo cambiar precios y planes

Todos los datos comerciales están al inicio del script de `index.html`, en el bloque "DATOS COMERCIALES": Excepciones de Boletas, Oferta Personas, Oferta PNG y los planes del Script. Cada cambio se anota más abajo con fecha y fuente.

## Cómo publicar

GitHub Pages publica la rama `main` desde la raíz. Cada push a `main` actualiza el sitio en uno o dos minutos.

## Instalar ClaroGo! Genesys (para ejecutivos)

Enlace para compartir: **https://cotizadora.github.io/clarogo/ext/**

1. Descargar el instalador (`ext/instalar-clarogo.bat`) y abrirlo con doble clic. No necesita permisos de administrador: baja `ext/clarogo-genesys-extension.zip`, borra y reemplaza todo en `Documentos\ClaroGo\extension` (la misma ruta para todos), copia la ruta y se cierra solo. Además deja `Documentos\ClaroGo\actualizar-clarogo.bat` y el acceso **Actualizar ClaroGo!** en el escritorio.
2. En la página elegir Edge o Chrome y seguir los 3 pasos (solo la primera vez): abrir edge://extensions o chrome://extensions, activar "Modo para desarrolladores", "Cargar desempaquetada" y pegar la carpeta.
3. Para actualizar: doble clic en **Actualizar ClaroGo!** del escritorio y "Activar versión nueva" en la ventanita de ClaroGo!. El acceso siempre baja el instalador publicado más nuevo, así que los cambios al instalador también les llegan solos.

**Importante al cambiar la extensión:** el instalador baja el zip, no la carpeta `extension/`. Cada vez que cambie la extensión hay que regenerar `ext/clarogo-genesys-extension.zip` con los archivos de `ext/extension-archivos.txt` (en la raíz del zip, sin carpeta). Los .bat se guardan con saltos de línea de Windows (`.gitattributes`).

Opción con Tampermonkey:

1. Instalar Tampermonkey (gratis): https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd
2. En edge://extensions, Detalles de Tampermonkey: activar "Permitir scripts de usuario".
3. Abrir https://cotizadora.github.io/clarogo/ext/clarogo-genesys.user.js y presionar Instalar.
4. En Genesys: botón rojo ClaroGo! o Alt+Shift+G. Abrir ClaroGo! una vez para cargar nombre, firma y láminas.
5. No tener activa a la vez la extensión antigua ClaroGo! Genesys.

## Historial de cambios

### ClaroGo! 4.4.6: desbloqueo (29-12-2026)
- A pedido de Eduardo se restablece el sitio: los .html vuelven a su nombre original (sin guion bajo) y se borra `.nojekyll`. La sección Horario Ejecutivos sigue eliminada.

### BLOQUEO TEMPORAL y ClaroGo! 4.4.5 (24-12-2026)
- A pedido de Eduardo, todos los archivos .html llevan un guion bajo al final del nombre (index_.html, popup_.html, etc.) para que la página quede bloqueada mientras tanto. Incluye el portal, la app de stock, el reel, Remarketing Ada, los tutoriales y las páginas de GoExt.
- Se agregó `.nojekyll` para que GitHub no muestre este README en lugar de la portada.
- Para desbloquear: quitar el guion bajo final a todos los .html y borrar `.nojekyll`. Los enlaces internos no se tocaron, así que vuelven a funcionar solos.
- Mientras dure el bloqueo no usar los programas de `herramientas/` que leen index.html (oferta) ni armar el zip de GoExt.
- Se eliminó del portal la sección Horario Ejecutivos completa, con los turnos y nombres que traía cargados.

### Remarketing Ada versión 30 (16-12-2026)
- Ícono adaptado a Android (maskable) para que al instalar quede en la pantalla de inicio sin bordes blancos ni recortes.

### Remarketing Ada versión 29 y ClaroGo! 4.4.4 (16-12-2026)
- Protección de lo trabajado: copia interna automática en otra base del celular (IndexedDB remk-respaldo, últimas 30 copias) que se restaura sola si se borra lo principal; aviso diario para guardar un respaldo en Descargas con un toque; aviso para cargar el respaldo si la app aparece vacía. El respaldo incluye la base de terreno.
- Limpiar caché del portal tampoco borra la copia interna de Remarketing (ClaroGo! 4.4.4).

### Remarketing Ada versión 28 (16-12-2026)
- Envío en un solo mensaje: el botón "WhatsApp con lámina" abre el chat con el texto y deja la lámina copiada; al pegarla antes de enviar, WhatsApp la manda con el texto como descripción. "Lámina sola" queda de respaldo.

### Remarketing Ada versión 27 y ClaroGo! 4.4.3 (16-12-2026)
- Los botones de mensaje abren WhatsApp Business (el del trabajo) en Android, aunque el personal sea el predeterminado. Ajuste "WhatsApp que se abre" para cambiarlo. Limpiar caché del portal conserva ese ajuste.

### Remarketing Ada versión 26 (16-12-2026)
- Terreno: al escribir un RUT válido que ya está en la lista de clientes o en la base de terreno, se completan solos el nombre y el teléfono. No se consultan rutificadores ni sitios de terceros.

### Remarketing Ada versión 25 y ClaroGo! 4.4.2 (16-12-2026)
- Nueva pestaña Terreno: Ada anota el teléfono (y si quiere nombre, RUT con validación del dígito verificador y compañía actual), elige el plan y envía la oferta por WhatsApp sin guardar el contacto. Cada persona queda en "Mi base de terreno", con búsqueda, reenvío, llamada y descarga en Excel (CSV). La base va también en el respaldo.
- La base de terreno se guarda solo en el celular de Ada (remk_terreno) y Limpiar caché del portal la conserva (ClaroGo! 4.4.2).

### Remarketing Ada versión 24 (16-12-2026)
- Vista miniatura de WhatsApp liviana (vista.jpg, en vez del PNG de 600 KB que WhatsApp no mostraba).

### Remarketing Ada versión 23 (16-12-2026)
- App aún más independiente: sin menciones a Claro en la guía, el audio ni los consejos, ícono y vista miniatura en morado propios, y "Cotizó antes" en vez de "Plan".

### Remarketing Ada versión 22 (16-12-2026)
- Igual que ClaroGo!: el botón de WhatsApp termina de copiar la lámina al portapapeles antes de abrir el chat, para que en Android aparezca lista para pegar.

### Remarketing Ada versión 21 (16-12-2026)
- Las láminas se cargan al abrir la app, para que "2 · Enviar lámina" abra la lista de compartir al instante. En el celular también se intenta copiar la lámina al portapapeles en el paso 1.

### Remarketing Ada versión 20 (16-12-2026)
- Botón Instalar con un toque: service worker mínimo (sin caché) para que Chrome permita instalar, y si la página está abierta dentro de WhatsApp u otra app, el botón la abre en Chrome.

### Remarketing Ada versión 19 (16-12-2026)
- Las láminas de la oferta ahora son las imágenes hechas con GPT (remarketing/ofertas/W, O, M y T), recortadas de una sola imagen de 2 x 2.

### Remarketing Ada versión 18 (16-12-2026)
- Planes y láminas según el volante "WOM Planes Simples" que entregó Ada: W 450 GB $11.990; O 800 GB $8.990 x 6 meses (luego $13.990); M GB libres $13.990 x 6 meses (luego $18.990); línea adicional $6.990 x 6 meses (luego $8.990). Opción "Los 3 planes". Láminas con el WhatsApp de Ada.
- En el celular el envío es en 2 pasos (1 · Mensaje y 2 · Enviar lámina), porque WhatsApp del celular no deja pegar imágenes.
- Vista miniatura propia para WhatsApp (remarketing/vista.png).

### Remarketing Ada versión 17 (16-12-2026)
- Oferta WOM en cada cliente: selector de Plan W (450 GB, $10.990), O (800 GB, $13.990) o M (gigas libres, $18.990), según el comparador oficial de wom.cl consultado el 16-12-2026. Sin equipos.
- El mensaje de WhatsApp incluye el detalle del plan y la lámina queda copiada para pegarla en el chat, igual que en ClaroGo!. Botón Lámina para compartir la imagen.

### Remarketing Ada versión 16 (16-12-2026)
- Los mensajes de WhatsApp cierran en positivo ("Quedo atenta"), sin la frase de no volver a escribir.

### Remarketing Ada versión 15 (16-12-2026)
- Mensajes, guía y audio genéricos: Ada se presenta como ejecutiva de WOM y dice que entiende que el cliente busca mejores condiciones para su plan móvil, sin mencionar a Claro.

### Remarketing Ada versión 14 (16-12-2026)
- Mensajes de WhatsApp con más contexto: por qué se le escribe al cliente, que la empresa también trabaja con WOM y que conserva su número.

### Remarketing Ada versión 13 (16-12-2026)
- Mensajes de WhatsApp firmados por Ada Rengifo y sin ofrecer equipos; la guía, el audio y los consejos tampoco ofrecen equipos (solo planes con portabilidad).

### Remarketing Ada versión 12 (16-12-2026)
- Botón de WhatsApp en cada cliente con 3 mensajes de primer contacto (directo, con contexto y breve) armados con su nombre y equipo. Se abre WhatsApp con el mensaje escrito y queda anotado en el historial.

### Administración versión 12 (16-12-2026)
- Video del stock: cada cuadro se entrega a mano, también los quietos, y el archivo se guarda de una sola vez para que el celular no lo deje en 2 segundos.

### Administración versión 11 (16-12-2026)
- El video empieza con la gráfica completa (vista previa de WhatsApp con toda la información), luego la animación y termina 4 segundos quieto para leerlo.

### Administración versión 10 (16-12-2026)
- Video del stock con más calidad (16 Mbps, 60 cuadros por segundo) y aviso de tocar HD en WhatsApp.

### Administración versión 9 (16-12-2026)
- La fecha del stock que se publica es siempre el día de la publicación (antes se tomaba del nombre del Excel). Se corrigió el stock publicado hoy al 16-12-2026.

### 4.4.1 (16-12-2026)
- Se quita el botón de video de la gráfica del portal: el video se crea solo desde Administración, los ejecutivos no lo ven.

### Administración versión 8 (16-12-2026)
- El video del stock para WhatsApp se crea dentro de la misma app de Administración, con vista previa y botones para enviar o descargar.

### 4.4.0 (16-12-2026)
- Gráfica del stock: botón "Crear video para WhatsApp" que graba la misma animación (5 segundos) y la comparte directo o la descarga.

### Administración versión 7 (16-12-2026)
- Botón fijo "Imagen del stock para WhatsApp" debajo del stock publicado, para compartir la gráfica cuando se quiera y no solo al terminar de publicar.

### Remarketing Ada versión 11 y Administración versión 6 (15-12-2026)
- Remarketing pasa a ser una app aparte, solo para Ada: se llama Remarketing Ada, tiene ícono propio y no lleva la marca ClaroGo!.
- Administración ClaroGo! ya no tiene el botón de Remarketing.

### Remarketing versión 10 (15-12-2026)
- Botón Instalar para Android, que desaparece cuando la app ya está instalada.
- Guía "¿Qué es esta app y cómo usarla?" para Ada y explicación por audio con la fecha de la base: suena una vez al día al primer toque y se puede repetir con el botón Escuchar explicación.
- Limpiar caché del portal también conserva la guía y el audio del día (ClaroGo! 4.3.1).

### Remarketing versión 9 (15-12-2026)
- Barra de control arriba, en una fila: fecha de la base de clientes, Actualizar (limpia la caché y trae la versión y la base más nuevas) y Respaldo.

### Remarketing versión 8 (15-12-2026)
- Cuando la planilla trae el SKU del equipo, se muestra el nombre según el stock publicado (actual o anterior).

### Remarketing versión 7 (15-12-2026)
- Botón "Actualizar app" también en la pantalla de la clave. Dedicatoria "Hecho para Ada✨" en la cabecera.

### Remarketing versión 6 (15-12-2026)
- Nuevo filtro "Con equipo" para ver solo a los clientes que llevaban o iban a llevar equipo.

### Remarketing versión 5 (15-12-2026)
- Cada cliente muestra a la vista el equipo que llevó o iba a llevar y su plan.

### Apps del celular (15-12-2026)
- Administración ClaroGo! versión 5 y Remarketing versión 4: botón "Actualizar app" y aviso automático cuando hay una versión nueva. No borra la clave de GitHub ni lo trabajado.

### 4.3.0 (15-12-2026)
- Administración ClaroGo! (https://cotizadora.github.io/clarogo/stock/): la app del celular ahora tiene botonera con Stock, Remarketing y Oferta (pronto). Versión 4 de la app.
- Nueva app instalable ClaroGo! Remarketing (https://cotizadora.github.io/clarogo/remarketing/): clientes que no llegaron a entrega, con botón para llamar, historial, resultado de cada llamada y respaldo. Los datos van cifrados con clave; la planilla y la clave nunca se suben al repositorio.
- Limpiar caché ya no borra lo trabajado en Remarketing.

### 4.2.5 (15-12-2026)
- Stock de Equipos: el navegador ya no puede autocompletar el buscador. Queda vacío al abrir, al recargar y cada vez que se entra a Stock.

### 4.2.4 (15-12-2026)
- Stock de Equipos: el buscador siempre parte vacío. El navegador volvía a poner lo último escrito al recargar la página.

### 4.2.3 (15-12-2026)
- App de stock del celular: entiende los precios que vienen como texto ("$50,000"). Se volvió a publicar el stock del 14-12-2026, que había quedado sin stock por ese error.

### 4.2.2 (15-12-2026)
- App de stock del celular: lee los códigos en notación científica y no deja publicar si ningún equipo tiene stock.

### 4.2.1 (15-12-2026)
- La app de stock del celular ahora tiene ícono grande para instalarse como aplicación.

### 4.2.0 (15-12-2026)
- Nueva app para actualizar el stock desde el celular: https://cotizadora.github.io/clarogo/stock/ . Se elige el Excel descargado, se revisa el resumen y se publica. Usa las mismas reglas que el portal. La primera vez pide la clave de GitHub.

### 4.1.0 (11-12-2026)
- Pedido de Eduardo: en Mi Planilla, las láminas de llamadas agendadas y de clientes que ya pagaron su boleta ahora son cápsulas anchas y bajas, con puntas redondeadas. Se mantiene la distribución: agendadas a la izquierda y ya pagaron a la derecha, cada una como lista hacia abajo (si hay solo una de las dos, sus cápsulas se ordenan en dos columnas). Caben muchos más clientes y se llama más rápido con el scroll.
- Cada cápsula tiene un círculo de color a la izquierda: rojo con reloj para las vencidas, amarillo para las de hoy, verde con ✅ para los que ya pagaron. Muestra la hora, el nombre completo (hasta dos líneas), el teléfono con la compañía y la observación, y a la derecha el botón Llamar con los botones chicos (Ver, +15, Cambiar, ✓ Llamé o Ficha, ▶ Script, ✓ Listo).
- Entradas de fiestas más largas: Fiestas Patrias todo septiembre (1 al 30), Navidad del 1 al 25 de diciembre y Año Nuevo desde el 26 de diciembre hasta el 8 de enero.

### 4.0.4 (10-12-2026)
- Arreglo: en Mi Planilla las fichas todavía se cortaban a la derecha en algunos computadores (por ejemplo con el zoom del navegador subido o la pantalla más angosta). Ahora ClaroGo! mide el ancho real que necesitan las fichas y la posición real del menú lateral: el menú se achica lo necesario y, si aun así no alcanza, la planilla se achica un poco o se puede deslizar de lado. Nunca queda nada cortado.

### 4.0.3 (10-12-2026)
- Arreglo: en algunos computadores el menú lateral agrandado le quitaba demasiado espacio a las fichas y se cortaban a la derecha. Ahora el menú se agranda sin cambiar las medidas de la página (funciona igual en todas las versiones de Chrome y Edge) y solo crece con el ancho que sobra: las fichas siempre conservan su ancho completo.
- El menú lateral queda siempre en una columna (las dos columnas de la 4.0.2 le quitaban ancho a las fichas).

### 4.0.2 + GoExt 1.94.0 (10-12-2026)
- Menú lateral de Mi Planilla (Llamar, Enviar propuesta, Evaluar en Front y los demás): ahora tiene un tamaño proporcional a la pantalla de cada ejecutivo. En pantallas altas crece; en pantallas bajas y anchas pasa a dos columnas para que los botones y la letra se vean grandes en vez de achicarse.
- El menú lateral queda siempre al medio de la pantalla (verticalmente), aunque se mueva el scroll, así los avisos de abajo no tapan los botones.
- GoExt 1.94.0: botón "🌐 ClaroGo!" arriba en la ventanita, al lado de Historial. Si ClaroGo! ya está abierto, lleva a esa pestaña; si no, lo abre. Solo actúa cuando el ejecutivo lo presiona.

### 4.0.1 (10-12-2026)
- Arreglo grave: el número de contacto ahora es uno solo. Si se cambia en la planilla, en la franja (vista reducida), en la ficha o en el Script, queda igual en todos lados, también en WhatsApp. Antes la ficha guardaba un "teléfono de contacto" aparte y WhatsApp seguía usando el número antiguo.
- Fichas antiguas donde se había escrito otro teléfono de contacto: ese número pasa a ser el número de contacto.
- Si "Mismo número" está marcado, el número a portar también cambia con el contacto (se ve en la ficha).
- Carrito "Elegir en el Stock" y "Pegar equipo": ya no se desactivan con "Sin equipo (propio)". Al presionarlos, el cliente pasa al tiro a Arriendo (18 cuotas) y se puede añadir el equipo. Por defecto el cliente sigue partiendo Sin equipo.

### 4.0.0 (10-12-2026)
- Nueva fiesta: Día del Orgullo y la Diversidad (26 al 28 de junio), con arcoíris, nubes, corazones de colores y melodía alegre.
- Efemérides de música y días entretenidos (48): The Beatles, The Rolling Stones, Sex Pistols, Ramones, Queen, Nirvana, Pink Floyd, Led Zeppelin, AC/DC, Metallica, Elvis, Bowie, Michael Jackson, Madonna, Cerati, Charly García, Violeta Parra, Víctor Jara, Gabriela Mistral y más, además del Día de Pi, del Café, de la Felicidad, del Orgullo Friki y Halloween. Cada una con vinilo, guitarra, cassette, micrófono, cohete, taza o estrella y notas musicales que caen.
- Los días sin fiesta ni efeméride sale un mensaje que va rotando (7 distintos), así siempre hay una entrada.
- Todas las entradas llevan "Hecho por Eduardo Pérez".
- La primera vez de cada día la entrada sale en cualquier sección. Si ClaroGo! quedó abierto de un día para otro, se recarga solo una vez para traer la versión nueva y la entrada del día, pero nunca mientras se trabaja en el Script, el Ingreso de Venta o Mi Planilla, ni con una ventana abierta o escribiendo.
- Panel secreto (5 clics en la fecha del Inicio): ahora muestra fiestas, efemérides y mensajes del día, y se queda abierto al lado mientras se ve la entrada, hasta cerrarlo con la ×.

### 3.9.0 (10-12-2026)
- Entradas de fiestas que se repiten todos los años, con su propio dibujo, color, partículas y melodía corta: Navidad (1 al 29 de diciembre, antes era todo diciembre), Año Nuevo (30 de diciembre al 4 de enero), Día de los Enamorados, Día de la Mujer, Pascua, Día del Trabajador, Día de la Madre, Glorias Navales, Día del Padre, Pueblos Indígenas, Día del Niño y Fiestas Patrias (10 al 20 de septiembre). Las fechas que cambian cada año (Pascua, Día de la Madre, del Padre y del Niño) se calculan solas.
- Panel secreto para ver todas las entradas y la despedida: 5 clics seguidos en la fecha de arriba del Inicio.
- La despedida de Eduardo se abre sola el lunes 14 de diciembre de 2026 a las 12:30, una vez en cada navegador (solo ese día). Si nadie ha tocado la página, la voz parte con el primer clic.
- Arreglo: en pantallas con barra de desplazamiento, la puerta de la entrada tapaba una letra del título al medio.

### 3.8.1 (10-12-2026)
- Inicio: botón grande y destacado "Guía de uso de ClaroGo! y GoExt" arriba de los íconos, blanco con borde rojo y un brillo suave para que se note. Abre la guía con voz. Se ve en computador y en celular.

### 3.8.0 + GoExt 1.93.0 (10-12-2026)
- Correo del cliente: si la planilla tiene el correo del cliente, ese es el que se usa en todos lados (ficha, Script, formulario de venta y Front). Solo cuando el ejecutivo no escribió ninguno se genera uno automático con el nombre completo.
- El correo automático queda marcado como automático y se rehace solo si el nombre cambia (por ejemplo cuando el Rutificador trae el nombre después). Apenas el ejecutivo escribe un correo en la planilla o en el Script, deja de ser automático y no se vuelve a tocar.
- GoExt 1.93.0: si el formulario del Front ya tenía el correo automático y el ejecutivo luego escribe el del cliente en Mi Planilla, GoExt lo reemplaza en el Front (solo en el formulario de ese mismo RUT y sin pisar un correo escrito a mano en el Front).

### 3.7.9 (10-12-2026)
- `preparar-pc-sarai.bat`: ya no pregunta nombre ni correo (los accesos publican con la sesión de GitHub del computador).

### 3.7.8 (10-12-2026)
- Nuevo acceso **Actualizar oferta ClaroGo** (`herramientas/actualizar-oferta.ps1` y `Actualizar oferta ClaroGo.bat`): ventana con los precios actuales de los planes, líneas adicionales, Persona Mayor y PNG. Se cambian los que correspondan, se pueden reemplazar las láminas y la fuente es obligatoria. Publica, sube la versión, anota el cambio con su fuente en este historial y avisa cuando está en línea.
- Traspaso a Sarai simplificado: solo actualiza oferta, stock y horario con los accesos del escritorio. Se quitó todo lo de Claude Code de `TRASPASO-SARAI.md` y de `preparar-pc-sarai.bat` (ahora crea los tres accesos), y se borró `herramientas/CLAUDE-sarai.md`.

### 3.7.7 (10-12-2026)
- Traspaso de la administración a Sarai: guía `TRASPASO-SARAI.md` (qué recibe, cómo preparar su PC, cómo usar Claude Code, tareas diarias, reglas y accesos, sin datos personales ni claves), el archivo `herramientas/preparar-pc-sarai.bat` (instala Git, descarga el repositorio, crea los accesos de stock y horario en el escritorio, deja las instrucciones para Claude Code y abre el inicio de sesión de GitHub con su propia cuenta) y `herramientas/CLAUDE-sarai.md`.

### 3.7.6 (10-12-2026)
- Menú de arriba: botón grande y destacado "Guía de uso" en la segunda fila, al lado de Descargas. Es blanco con letras rojas, brilla suave para que se note y abre la guía con voz paso a paso.

### 3.7.5 (10-12-2026)
- Despedida secreta: cada vez que alguien la abre sale al azar una de dos fotos (logos/adios.jpg o logos/adios2.jpg). La voz prefiere una voz masculina en español (si el navegador no tiene, usa una más grave). Si el ejecutivo no puso su nombre, saluda con "Hola, compañero."

### 3.7.4 (10-12-2026)
- Despedida secreta: la cara empieza a aparecer cerca del final del penúltimo párrafo, mientras la voz termina. La voz habla un poco más rápido, la foto aparece en 5 segundos y la música sube y se apaga antes.

### 3.7.3 (10-12-2026)
- Despedida secreta: la foto final va sola, sin texto, con las orillas difuminadas.

### 3.7.2 (10-12-2026)
- Despedida secreta: el piano parte junto con la voz, bajito y de fondo. Cuando termina el texto sube el volumen, aparece la foto estilo meme y la música se desvanece de a poco.

### 3.7.1 (10-12-2026)
- Mi Planilla: se quitó la marquesina de la franja. Ahora la última nota del cliente se ve en grande, fija y con buen contraste (fecha y hora en amarillo, texto en blanco).
- Guía de uso actualizada (tutoriales/guia): capturas nuevas con datos ficticios de la franja, el menú de la derecha, la ficha (Solo cotización y Sin equipo por defecto), la parte de arriba de Mi Planilla y la propuesta por WhatsApp para varias líneas. Capítulo nuevo 10 con modo oscuro, reel personalizado y guardar contraseña del Front.
- Despedida secreta: al terminar la voz suena un piano triste hecho con código (sin archivos de audio) que se apaga de a poco, mientras aparece la foto con texto al estilo de los memes antiguos (logos/adios.jpg).

### ClaroGo! 3.7.0 (10-12-2026)
- Franja de cada cliente, nuevo orden en tres filas:
  - A la izquierda, el número del cliente en la lista (en grande, para ubicarlo rápido cuando salta un aviso), el día y la hora del contacto.
  - Arriba, el nombre y el RUT en la misma fila y del mismo tamaño. Si falta el RUT, el cuadro para escribirlo va ahí mismo.
  - Abajo, cápsulas con la última gestión: 🕑 Último contacto, 💬 Propuesta por WhatsApp y 📤 Enviado a evaluar / 🧾 Evaluado en Front, cada una con su día y hora. Debajo, una marquesina con las últimas gestiones del cliente (se detiene al pasar el mouse).
  - Al presionar Evaluar en Front queda anotado "📤 Enviado a evaluar en Front" en las observaciones (una sola vez aunque se presione varias veces seguidas).
- Modo claro u oscuro en todas las secciones: botón 🌙/☀️ en la barra roja, a la derecha. En modo oscuro, Stock, Ofertas, Script, Venta, Galería, Horario, Preguntas, Tutoriales y Descargas se ven oscuras manteniendo los contrastes; las fotos, láminas, logos y botones rojos conservan sus colores. Es el mismo ajuste del botón del Inicio.
- Reel personalizado integrado: acceso "🎬 Mi reel" en los enlaces de Gestión Operativa y un bloque nuevo en Descargas.
- Mensaje de despedida de Eduardo: al hacer clic en "Desarrollado por Eduardo Pérez" (pie de página) se abre una ventana con un mensaje que saluda al ejecutivo por su nombre de pila (el que puso en el Inicio) y se lee en voz alta. Incluye un botón para escribirle por WhatsApp.

### ClaroGo! 3.6.6 (10-12-2026)
- Ficha, Números a portar: nueva casilla "Solo cotización: aún no tengo los números" (aparece con 2 o más líneas). Con ella marcada, la ficha deja de marcar en rojo los números que faltan y la franja muestra "📝 Solo cotización · N líneas". Para subir la venta igual se piden todos los números.
- WhatsApp con varias líneas, mejor ordenado: cada número conocido va en su renglón y el precio debajo; las líneas sin número ya no se repiten como "número por confirmar", se juntan en un solo renglón ("➕ 4 líneas adicionales, $4.990 cada una..."). El total va separado, y si faltan números el mensaje sale como "cotización" y cierra con una frase natural para pedirlos.

### ClaroGo! 3.6.5 y GoExt 1.92.0 (10-12-2026)
- Pedido de Eduardo: todos los clientes vienen con la modalidad "Sin equipo (propio)" por defecto, también los que ya estaban en la planilla sin modalidad elegida. Así nunca frena Evaluar en Front. Si se elige un equipo del Stock, pasa solo a Arriendo, como antes.
- GoExt, guardar contraseña del Front: si el Front recargaba la página al entrar, GoExt perdía lo que se había escrito y el aviso "Guardar contraseña" nunca aparecía. Ahora lo retiene un momento (máximo 3 minutos) dentro de GoExt, lo ofrece apenas se entra y luego lo borra.

### ClaroGo! 3.6.4 (10-12-2026)
- Mi Planilla: las barras de arriba (Guardar, búsqueda y filtros) ya no quedan fijas al bajar; suben con la página y dejan toda la pantalla para los clientes.
- Nuevo botón flotante pequeño (flecha hacia arriba, abajo a la izquierda) que aparece al bajar y lleva suave de vuelta arriba, a la búsqueda y a Crear cliente nuevo.

### ClaroGo! 3.6.3 (10-12-2026)
- Pedido de Eduardo: Mi Planilla queda solo con la vista Franja. Se quitaron los botones Mediana y Compacta; aunque alguien los tuviera elegidos antes, la planilla entra en Franja. El código de esas vistas queda guardado, sin botón.

### ClaroGo! 3.6.2 (10-12-2026)
- Vista Franja: al bajar por la lista, el contorno neón ya no se dibuja encima de las barras fijas de arriba (Guardar, búsqueda y filtros). Si la franja del cliente activo queda escondida bajo esas barras, el contorno se oculta hasta que vuelve a verse.

### ClaroGo! 3.6.1 (10-12-2026)
- Botones de la derecha, fila de botones redondos: junto a 📋 Copiar y 💾 Guardar en archivo se agregan 📅 Agendar llamada (en la vista Franja no había cómo llegar a la agenda) y una X roja en círculo blanco para eliminar al cliente (pide confirmación y se puede recuperar en Ver borrados).

### ClaroGo! 3.6.0 (10-12-2026)
- Vista Franja, cierre de la ficha en cámara lenta: primero la franja del cliente sube suave hasta quedar bajo el menú, después el contenido se recoge y se desvanece despacio (cerca de 2 segundos) y la franja queda exactamente en el mismo lugar de la pantalla. Los demás clientes aparecen alrededor de a poco y el cliente que se estaba trabajando queda marcado.
- Contorno neón que une al cliente activo con el menú lateral: una sola línea fina (celeste a lila, con brillo suave que respira) rodea la franja o la ficha abierta, cruza hasta los botones de la derecha y los rodea también, con esquinas redondeadas, en forma de T acostada.
- Al pasar el mouse un instante por una franja, ese cliente pasa a ser el activo y el contorno lo une con el menú. Si el mouse solo pasa de largo, no cambia.
- Los botones de la derecha ya no vuelven a entrar de golpe al cambiar de cliente: solo cambian sus textos, con un fundido suave.
- Paleta más fina en las franjas: azul noche, borde rojo más delgado, cuadros de texto más limpios con foco celeste, logos en tarjetas blancas y botón "Abrir ficha" más sobrio.

### ClaroGo! 3.5.0 (10-12-2026)
- Mi Planilla, nueva vista "Franja" (queda por defecto): cada cliente se ve como la franja negra de la ficha, un poco más alta. Muestra el nombre en grande, el contacto, el número a portar, el RUT, el logo de su compañía actual ➜ el logo de Claro, la dirección y las sucursales Chilexpress. Un clic en cualquier parte negra abre la ficha. Escribir en los cuadros no la abre. Las vistas Mediana y Compacta siguen disponibles.
- Número a portar: la casilla "Es el mismo" ahora parte desmarcada y el cuadro aparece en blanco para escribir el número. El ejecutivo la marca cuando el número a portar es el mismo de contacto. Los clientes anteriores conservan cómo estaban.
- Botones de la derecha siempre a la vista en la vista Franja: actúan sobre el cliente activo, el último que se tocó o en el que se escribió (al comienzo, el primero de la lista). Ese cliente y los botones llevan el mismo marco neón, en la franja y en la ficha abierta. Con la ficha cerrada, el último botón dice "Abrir ficha".

### ClaroGo! 3.4.0 y GoExt 1.91.0 (10-12-2026)
- GoExt: el botón de WhatsApp de la extensión ahora manda la misma propuesta completa que la ficha cuando el cliente de la llamada está en Mi Planilla (nombre, cada número con su compañía y precio, total mensual, equipo y despacho), con los precios nuevos del Plan 500. El plan del cliente queda elegido por defecto, salvo que el ejecutivo lo cambie.
- Si el cliente no está en la planilla, el mensaje sigue como antes: saludo cordial y el plan elegido.
- GoExt no guarda precios propios: los mensajes y láminas los toma de ClaroGo! cada vez que se abre la página, así que basta con recargar ClaroGo! para que también tenga el Plan 500 a $10.990.

### ClaroGo! 3.3.0 (10-12-2026)
- Cambio de precios del Plan 500. Fuente: correo "cambios en la oferta del Plan 500" que envió Eduardo el 10-12-2026, vigente desde el jueves 10-12-2026 para todos los canales. Precio full de $9.990 a $10.990. Promoción con número cerrado: de $5.994 a $5.990 por 6 meses. Líneas adicionales sin cambios ($4.990 por 6 meses, luego $8.990).
- Actualizado en la Oferta Personas, la calculadora, el Script, la propuesta por WhatsApp, Preguntas y Respuestas, la lámina `ofertas/plan-500.webp` y la guía `herramientas/prompts-laminas.txt`.
- No se tocaron el Plan 500 + Netflix ni la Oferta PNG (el correo no los menciona).
- Propuesta por WhatsApp completa y personalizada con los datos de la planilla: el nombre del cliente, cada número a portar con la compañía de donde viene y su precio (principal y adicionales), el total mensual, el equipo (modalidad, monto total, pago inicial y forma de pago) y la dirección de despacho. El plan elegido por defecto es el del cliente.
- Nuevo botón "Abrir app de WhatsApp" junto a "Abrir WhatsApp Web", con el mismo mensaje.

### ClaroGo! 3.2.0 (10-12-2026) Compañía de origen en la ficha
- Pedido de Eduardo: al agregar la línea principal y las adicionales desde la ficha (vista desplegada) siempre debe poder elegirse y cambiarse la compañía de origen.
- Ficha, "Números a portar": la línea 1 tiene su selector de compañía (en rojo mientras no se elija) y cada línea adicional tiene el suyo. Por defecto las adicionales repiten la de la línea 1; si se cambia, queda marcada.
- Ficha y fila chica quedan sincronizadas. Al quitar una línea adicional, su compañía se va con ella.
- Es el mismo dato que usa el Front (GoExt carga cada línea con su compañía).

### ClaroGo! 3.1.0 y GoExt 1.90.0 (10-12-2026)
- Franja negra: bajo la dirección aparece si hay sucursales Chilexpress en la comuna del cliente (amarillo con la cantidad, gris si no hay, o "sin revisar"). Un clic lleva directo a la zona de sucursales de la ficha y la marca; si la comuna no se ha revisado, pide la búsqueda.
- Evaluar en Front: ClaroGo! manda todas las líneas a portar, cada una con su número y la compañía de donde viene (pueden ser distintas).
- GoExt en el Front: con más de una línea, el botón amarillo del plan muestra una fila nueva con un botón por línea (L1, L2, L3… con número y compañía). Cada uno carga el plan, la compañía donadora y el número de esa línea con el mismo flujo de siempre y presiona Validar. Las líneas validadas quedan en verde y el botón principal pasa solo a la siguiente. Si falta el número de una línea, avisa para completarlo en Mi Planilla.

### ClaroGo! 3.0.0 (10-12-2026)
- Ficha: al lado de "¿Tiene deuda?" aparecen tarjetas grandes con efecto cristal. La principal es la boleta en la compañía actual del cliente (logo grande, Sin deuda o Con deuda con monto y hora). Al lado, el saldo en Claro (Sin saldo pendiente o Saldo pendiente con monto). Clic en cualquiera para revisar de nuevo.
- La deuda en Claro se revisa siempre sola, en segundo plano y en paralelo a la compañía actual, apenas hay un RUT válido o al abrir la ficha. El resultado queda en su tarjeta y en Observación, sin tocar la deuda de la compañía actual ni la excepción de boleta.
- Tarjeta "Enviar por WhatsApp" siempre a la mano en la ficha, para mandar la propuesta.
- Propuesta por WhatsApp con el cálculo de la cantidad de líneas elegida: línea principal, líneas adicionales y total mensual (con promoción y desde el mes 7).
- Franja negra: la dirección del cliente aparece a la derecha. Un clic en el nombre, el RUT o la dirección los copia al tiro y ofrece "✏️ Editar" para cambiarlos ahí mismo (queda igual en la fila, la ficha y el Script).

### Reel: versión para celular (09-12-2026)
- Pedido de Eduardo: `reel/` se usa cómodo en el teléfono (vista previa arriba, opciones en lista y botón Crear video fijo abajo). En el celular el video se comparte directo a WhatsApp o se guarda. Si el navegador no puede crear el MP4 rápido (iPhone), lo graba en tiempo real.

### Reel: video liviano para historias de WhatsApp (09-12-2026)
- Pedido de Eduardo: el MP4 de `reel/` pesaba demasiado y WhatsApp no lo aceptaba. Ahora siempre se exporta en 720x1280, H.264 Main, audio AAC y cerca de 4,5 MB (máximo unos 5 MB en el video más largo).

### Reel: estilos, tipografías, música y velocidad (09-12-2026)
- Pedido de Eduardo: en `reel/` se puede elegir estilo (Noche premium, Rojo total, Blanco retail), tipografía de títulos (Bebas Neue, Anton, Archivo Black, Playfair Display), una de 6 canciones suyas (carpeta `reel/musica/`) y velocidad (Auto 30 s, Rápida, Media, Pausada, máximo 59 s). La página se reorganizó en 3 columnas para verse completa sin scroll en PC; el stock y las fotos quedan en una ventana aparte. Sin cambios en precios ni stock.

### Reel: miniatura para WhatsApp y guía para Claude Code (09-12-2026)
- `reel/` ahora muestra una miniatura (`reel/miniatura.jpg`, 1200x630) con título y descripción al compartir el enlace por WhatsApp.
- Nuevo `reel/CLAUDE.md` con cómo funciona el generador y cómo actualizarlo; el `CLAUDE.md` de la raíz y `MIGRACION.md` apuntan a él.

### Generador de reel de portabilidad (09-12-2026)
- Nueva página `reel/` (https://cotizadora.github.io/clarogo/reel/): cada ejecutivo o ejecutiva descarga un reel MP4 de 29,5 s para historias con los equipos de pie $0 y su nombre y WhatsApp al final. Lee el stock de `datos/stock.csv` (Stock Diario 09-12, fuente: Excel de Eduardo). No cambia el portal principal. Detalles en `reel/README.md`.

### ClaroGo! 2.99.0 y GoExt 1.89.0 (09-12-2026)
- GoExt, aviso de equipo en arriendo: además de marcar la confirmación, presiona Aceptar solo (pedido de Eduardo). Con el botón 📦 Equipo sigue de corrido con la marca y el SKU. Si la casilla no se pudiera marcar, la deja en neón y pide hacerlo a mano.

### ClaroGo! 2.98.0 y GoExt 1.88.0 (09-12-2026)
- GoExt marca sola la casilla "Confirmo que he entregado esta información al titular de esta contratación" del aviso de equipo en arriendo (pedido de Eduardo, reemplaza la regla anterior de no marcarla). El ejecutivo lee el aviso al cliente y presiona Aceptar; después GoExt sigue solo con la marca y el SKU. Funciona tanto con el botón 📦 Equipo como al elegir Arriendo a mano.

### ClaroGo! 2.97.0 y GoExt 1.87.0 (09-12-2026)
- GoExt, botón 📦 Equipo: cuando aparece el aviso "Información importante de tu equipo móvil", el panel explica claramente que debes leerlo, marcar la confirmación y presionar Aceptar (GoExt nunca la marca por ti). Apenas se cierra el aviso, sigue solo con la marca y el SKU. Si el aviso no se cierra, hay un botón "Ya lo acepté, seguir". Además espera hasta 3 segundos a que aparezca el aviso, para no adelantarse.
- GoExt, botón 📦 Equipo en dos filas: arriba el equipo de Mi Planilla y la ×; abajo Arriendo, Venta y Sin equipo (la modalidad de la planilla destacada en amarillo). Ocupa la mitad del ancho.

### ClaroGo! 2.96.0 (09-12-2026)
- Corregido: leyendo el Script (o el formulario de venta), la página saltaba sola a Mi Planilla cuando llegaba el nombre del Rutificador o una lectura de Genesys. Ahora nada te saca del Script: los datos llegan igual a la planilla y al Script, pero la pantalla no se mueve.
- Cada sección recuerda dónde estabas: si vas a otra sección y vuelves al Script (u Ofertas, Stock, etc.), apareces en el mismo punto.
- Lectura guiada del Script: la frase que lees se marca con un fondo de color (por defecto lavanda; también menta, celeste, durazno, amarillo y rosa). Avanzas con ↓, → o la barra espaciadora y retrocedes con ↑ o ←. Un clic en una frase la marca. Recuerda la frase de cada cliente y el color elegido. Se puede apagar desde su barra abajo al centro.
- El cliente que estás vendiendo (el que está en el Script) queda siempre desplegado al volver a Mi Planilla, hasta que lo tipifiques como Venta. Si llega otra llamada mientras tanto, queda guardada en la planilla sin cerrar su ficha.

### ClaroGo! 2.95.0 (09-12-2026)
- Con un cliente abierto ya no existe la zona difuminada: las otras filas se ocultan y la página parte en el título de la ficha, así que no se puede subir más allá de él. Al cerrar la ficha vuelven a aparecer todos los clientes.

### ClaroGo! 2.94.0 (09-12-2026)
- Con un cliente abierto, la página siempre queda con su ficha arriba (la franja con el nombre justo bajo el menú): al abrirla, al llegar una llamada, al volver a Mi Planilla desde otra sección y al recargar. Ya no queda mostrando la zona de abajo con las filas difuminadas. Si mueves la pantalla con la rueda o el teclado, se respeta lo que hiciste. Al volver del Stock sigue bajando a la zona de equipos.

### ClaroGo! 2.93.0 y GoExt 1.86.0 (09-12-2026)
- Teléfono: un clic en el número de la franja grande o en cualquier casillero de teléfono (contacto, número a portar, otras líneas) lo copia al tiro al portapapeles y muestra al lado "📞 Llamar" para marcarlo en Genesys. En los casilleros se sigue pudiendo escribir y la ficha no se abre.
- GoExt: los botones "📱 Plan" y "📦 Equipo" del Front tienen un agarre ⠿ para moverlos donde quieras (queda guardado; doble clic en ⠿ lo devuelve a su lugar) y una × para cerrarlos. Cerrado, no vuelve en esa pantalla y reaparece la próxima vez que entres a la zona del plan o del equipo.

### ClaroGo! 2.92.0 (09-12-2026)
- Vista chica: al hacer clic en un cuadro (nombre, RUT, dirección, etc.) se escribe ahí mismo y la ficha ya no se agranda sola. La ficha se abre con un clic en un espacio en blanco de la lámina o con el botón de desplegar. Con 2 o más líneas, el cursor pasa a los casilleros de la misma fila.
- Graduador del fondo de Mi Planilla (☀️ a 🌙) en la barra de arriba: desde claro hasta azul noche. Se recuerda en cada computador.
- Dirección del cliente y dirección de despacho separadas. La del cliente está en la sección Cliente de la ficha. En Despacho (ficha y Script de Cierre) hay una casilla "Misma dirección del cliente", marcada por defecto. Al desmarcarla se escribe otra dirección de despacho sin tocar la del cliente. El formulario de venta y Chilexpress usan la de despacho. Copiar y exportar incluyen ambas.

### ClaroGo! 2.91.0 (09-12-2026)
- RUT en cualquier parte: si el cliente no tiene RUT, la franja grande de la ficha muestra un cuadro amarillo para escribirlo o pegarlo ahí mismo. También se puede escribir en la fila, en la sección Cliente de la ficha o en el Script de Cierre. Todos quedan sincronizados.
- Apenas el RUT es válido, se buscan solos el nombre completo, la dirección y la deuda, y aparece el aviso "⏳ Buscando datos del cliente…" en la franja, en el cuadro Nombre de la ficha, en la fila y en el Script. Al llegar el nombre, el aviso se va y todo se llena.
- Script de Cierre: el RUT también busca mientras se escribe y guarda al cliente en Mi Planilla apenas el RUT es válido. Si el nombre llega mientras estás en el Script, se actualiza ahí mismo.

### ClaroGo! 2.90.0 (09-12-2026)
- Mi Planilla: los títulos (Fecha, RUT, Nombre, Dirección y correo, A portar, Compañía, Deuda, Excepción, Tipificación · Plan, Observación, Agendar, Tipo de venta) van dentro de cada lámina, sobre cada dato. La fila general de títulos quedó como una franja fina que solo sirve para arrastrar el ancho de las columnas.
- Menú lateral de cápsulas: su ancho se mide en vivo según la pantalla y el zoom, y la ficha se angosta lo necesario para que ningún dato del cliente quede debajo.
- Pantallas angostas: si las columnas no caben, la tabla se achica un poco y, si aún no cabe, se desliza de lado. Antes, en algunos computadores, Observación, Agendar y Tipo de venta quedaban escondidas a la derecha.
- Vista Compacta con el mismo fondo oscuro y cada cliente como lámina blanca separada.
- RUT: al escribirlo, en la fila o en la ficha, apenas es válido se busca al tiro el nombre completo y la deuda, sin tener que salir del cuadro. Si el Rutificador no responde, se puede volver a buscar. También se busca cuando la extensión trae un cliente que ya estaba en la planilla del día.

### ClaroGo! 2.89.0 (09-12-2026)
- Mi Planilla, fondo con contraste: azul noche con luces suaves carmesí, violeta y turquesa, un brillo diagonal tenue y una trama de puntos fina. Las láminas blancas de cada cliente resaltan con claridad. Es igual en modo claro y oscuro.

### ClaroGo! 2.88.0 (09-12-2026)
- Mi Planilla, fondo nuevo: gris perla claro con luces suaves en las esquinas y una trama de puntos casi invisible, en vez del rojo con cintas. Barras y encabezados en cristal claro y sombras más suaves. En modo oscuro, la misma idea en azul noche.
- Ficha abierta: arriba queda fija una franja oscura con el nombre completo en grande o, si falta, "PIDE EL RUT DEL CLIENTE", junto con el fono de la llamada, su compañía y el RUT. Tiene su propio botón Cerrar ficha.
- Con la ficha abierta se ocultan la fila de resumen del cliente y la barra Deshacer/Guardar, para dejar más espacio. Nombre completo, RUT y tipificación ahora también están en la sección Cliente de la ficha.
- Vista de la lista: cada cliente es un poco más alto y la observación crece según lo escrito. En la ficha, la observación parte más chica y crece con el texto.
- Botón "Mismo número" de la fila, que copia el fono de contacto como número a portar: más ancho, en forma de botón.

### ClaroGo! 2.87.0 y GoExt 1.85.0 (09-12-2026)
- Ficha del cliente, zona Equipo: nueva lista "Modalidad" con Arriendo (18 cuotas), Venta o Sin equipo (propio). Reemplaza la casilla Sin equipo. Los clientes antiguos la toman de lo que ya tenían.
- Evaluar en Front no se envía si falta la modalidad: la ficha baja a la zona de Equipo y la lista queda en neón. Si es con equipo y falta cuál, queda en neón "Elegir en el Stock".
- Al elegir Arriendo o Venta sin equipo, "Elegir en el Stock" se marca en neón. Añadir equipo desde el Stock deja la modalidad en Arriendo, salvo que sea Venta.
- La vuelta desde el Stock se ancla mejor: la ficha se redibuja y la pantalla queda en la zona de Equipo, aunque la planilla tarde en dibujarse.
- Front en vivo: lo que se cambie en la planilla del cliente enviado al Front (plan, equipo, modalidad, líneas) llega solo a GoExt, sin volver a evaluar ni recargar.
- GoExt, botón amarillo de Equipo: muestra lo que dice la planilla ("Sin equipo (Propio)", "Arriendo: equipo" o "Venta: equipo") y se actualiza solo. Las opciones chicas son Arriendo, Venta y Sin equipo, con la de la planilla marcada.

### ClaroGo! 2.86.0 (09-12-2026)
- Mi Planilla: al elegir un equipo en el Stock desde la ficha del cliente y presionar "Añadir equipo", vuelves a la planilla con la ficha abierta y justo en la zona de Equipo, que se ilumina un momento.
- Antes, ese mismo clic contaba como un clic afuera y cerraba la ficha.

### ClaroGo! 2.85.0 y GoExt 1.84.0 (09-12-2026)
- Front, botón "📦 Equipo": si en Mi Planilla está marcado "sin equipo", elige el tipo de adquisición Propio. Si tiene equipo en cuotas, elige Arriendo.
- Con Arriendo: espera que se confirme el aviso del equipo, elige la marca de Mi Planilla y después pega el SKU en Modelo. Si la lista muestra un solo equipo con ese SKU lo elige; si no, el ejecutivo lo elige. Agregar lo presiona el ejecutivo.
- Al lado del botón quedan las opciones Arriendo, Venta y Propio para elegirlas a mano.
- Evaluar en Front ahora envía también si el cliente es sin equipo.

### ClaroGo! 2.84.0 y GoExt 1.83.0 (09-12-2026)
- Front: el botón de plan y el de equipo ahora van separados.
- "📱 Plan" (junto a la tarjeta Móvil o a "Buscar plan..."): elige Móvil, el plan por GB, la compañía donadora y el número a portar, y presiona Validar.
- "📦 Equipo" (junto a "Seleccionar tipo de adquisición"): elige Arriendo, espera que se confirme el aviso del equipo y busca el equipo de Mi Planilla primero por su SKU y, si no aparece, por marca y modelo. Si el cliente es sin equipo, avisa y no cambia nada.
- Evaluar en Front ahora envía también el SKU del equipo.
- Falta comprobar en una venta real si la lista de modelos del Front muestra el SKU.

### GoExt 1.82.0 (09-12-2026)
- Front: "📱 Plan y equipo" también aparece en la pantalla "¿Qué necesita el cliente?", a la izquierda de la tarjeta Móvil. Al presionarlo elige Móvil y sigue con el plan, la compañía donadora y el equipo (o sin equipo, si así está en Mi Planilla).

### ClaroGo! 2.83.0 (09-12-2026)
- Mi Planilla: nuevo fondo de cristal flexible. Cintas curvas e irregulares cruzan la pantalla en diagonal, unas claras y otras oscuras, sobre un rojo vino que va de oscuro a claro. Reemplaza al rojo parejo.
- Mi Planilla: cada cliente es una lámina blanca separada, con esquinas redondas, sombra y una franja de color a la izquierda. Entre cliente y cliente se ve el fondo, ya no es un solo bloque.
- Mi Planilla: la barra de filtros es una lámina blanca firme. La barra de Guardar y los títulos de columnas son de cristal oscuro.
- Mi Planilla: los cuadros de entrada tienen un gris muy claro con borde fino. Los vacíos se ven en amarillo suave con borde continuo, y el que se escribe queda blanco con borde rojo.

### ClaroGo! 2.82.0 (09-12-2026)
- Mi Planilla: los clientes a los que solo se les envió una propuesta desde GoExt y no tienen datos (sin RUT, plan, equipo, correo ni dirección) quedan ocultos por defecto. No se borran: aparecen al buscarlos o al marcar "Con oferta enviada", que muestra cuántos hay ocultos. Siguen visibles si son favoritos, tienen agenda pendiente o son venta.
- Mi Planilla: cada cuadro de entrada es blanco y tiene borde. Los vacíos se ven amarillo suave con borde punteado, para que se note qué falta llenar. Las celdas tienen fondo gris azulado y líneas divisorias marcadas.
- Mi Planilla: RUT y fecha se ven completos en su cuadro, y la barra de Guardar tiene un fondo firme para leer "Todo guardado".

### ClaroGo! 2.81.0 (09-12-2026)
- Mi Planilla: nuevo fondo exterior rojo corporativo con curvas claras, líneas diagonales suaves y efecto cristal en las barras. Es el mismo con la ficha abierta o cerrada y reemplaza al azul oscuro.
- Mi Planilla: con la ficha abierta, un clic en la zona exterior (el fondo, los títulos de columnas u otro cliente) la cierra. El botón "Cerrar ficha" sigue funcionando.
- Mi Planilla: con la ficha abierta, la fila de títulos de columnas ya no queda fija arriba.

### ClaroGo! 2.80.0 (09-12-2026)
- Mi Planilla: con una ficha abierta se quitan la barra de botones, los filtros y los contadores (antes quedaban oscurecidos y estorbaban). El cliente queda justo bajo los títulos de las columnas y la ficha usa toda la pantalla. Al cerrar la ficha vuelven.

### GoExt 1.81.0 (09-12-2026)
- Front: "📱 Plan y equipo" ya no sale en la zona de evaluación. Ahora aparece solo donde se elige el plan, al lado del buscador "Buscar plan..." (o de "Datos de portabilidad"), y siempre está a la vista: no tiene × para quitarlo.
- Front: en la zona de evaluación queda solo "⚡ Evaluación", que se puede mover o quitar con la ×.

### ClaroGo! 2.79.0 (09-12-2026)
- Mi Planilla: al abrir un cliente, el fondo de la planilla pasa a un azul muy oscuro. La fila del cliente y su ficha quedan en blanco, con un solo borde azul claro y luz alrededor, como una sola lámina.
- Los demás clientes, la barra de filtros y los contadores se oscurecen (los otros clientes además se difuminan). Al pasar el mouse vuelven a verse.
- El fondo oscuro es solo para Mi Planilla con una ficha abierta. Al cerrarla o ir a otra sección vuelve a lo normal.

### ClaroGo! 2.78.0 y GoExt 1.80.0 (09-12-2026)
- Mi Planilla: filas más altas en la vista grande, con más contraste entre clientes (borde marcado y franja de color) y más espacio para dirección, correo y fono.
- Mi Planilla: con un cliente abierto, los demás se apagan y se difuminan. Al pasar el mouse vuelven a verse.
- Mi Planilla: parte superior más compacta. Excel, exportar, importar y prueba quedan en el menú "Respaldo y archivos". En la vista chica los filtros van en dos columnas.
- Mi Planilla: cuando el cliente tiene plan y equipo (o sin equipo), "Evaluar en Front" se enciende en neón con un dedito.
- Evaluar en Front ahora también envía a GoExt el plan (GB y si lleva Netflix), el número a portar de la línea 1 y la marca y modelo del equipo.
- GoExt: todo activo por defecto, menos el reloj de Genesys.
- GoExt en el Front: botones chicos sin la etiqueta GoExt ("⚡ Evaluación" y "📱 Plan y equipo"), que se pueden mover arrastrando y quitar con la ×.
- GoExt en el Front, "Plan y equipo": elige Móvil, la tarjeta del plan por GB (la busca aunque no sea la primera), la compañía donadora, el número a portar, presiona Validar y, si hay equipo, Arriendo con marca y modelo. Agregar lo presiona el ejecutivo.
- GoExt en el Front: el cuadro "Información importante de tu equipo móvil" se marca en neón y pide confirmarlo. GoExt no lo marca solo.
- GoExt en el Front: el "RESULTADO VALIDACIÓN" (estado, número, compañía, mensaje OAP y posibles rechazos) queda en la observación del cliente en Mi Planilla.
- Probado con una copia guardada del Front, sin conexión al Front real. Falta probarlo en una venta real.

### GoExt 1.79.0 (2026-12-09) El tipificador de llamada cortada sale solo cuando la llamada terminó
- El recuadro de tipificación de abajo a la derecha (y la notificación de Windows) aparecía a veces con la llamada todavía en curso, porque se activa cuando Genesys muestra sus códigos de conclusión.
- Ahora, antes de mostrarlo, GoExt revisa en la pestaña de Genesys si sigue visible el botón rojo de colgar ("Desconectar"). Si la llamada sigue, espera (revisa cada 2 segundos, hasta 30 minutos) y recién cuando termina decide: si cortó el ejecutivo no sale nada; si cortó el cliente, sale el tipificador.
- Si GoExt no encuentra ese botón en Genesys, funciona igual que antes. Falta confirmarlo con llamadas reales.

### GoExt 1.78.0 (2026-12-09) Aviso de llamada cortada: Conforme con su compañía y Corta llamada
- La notificación de Windows de llamada cortada (que solo admite dos botones) muestra siempre "Conforme con su compañía" y un corte de llamada. Antes el segundo botón era la tipificación más usada, y salía "Mudo / sin audio".
- El botón de corte es "Corta en el saludo", o "Corta en conversación" si esa se usó más en los últimos 30 días.
- El recuadro dentro de la pestaña no cambia: sigue con "Conforme con su compañía" y las 6 más usadas.

### 2.77.0 (2026-12-03) Script: todos los números a portar en los datos del cliente
- En el paso de datos personales del Script salían solo el número de la línea 1 (el de contacto). Ahora, si el cliente porta 2 o más líneas, aparece cada número por separado: "Número a portar de la línea 1", "de la línea 2", etc., para leerlos completos.
- Con una sola línea queda igual que antes ("El número de teléfono que desea portar").

### 2.76.0 (2026-12-03) Excepción de boleta: Sí / No siempre a la vista en el Script
- Cuando la deuda cabe en la tabla, el paso de excepción del Script muestra siempre los círculos Sí / No, para activar o desactivar el beneficio en cualquier momento de la llamada.
- Sí: aparece el texto del beneficio para leerlo al cliente. No: queda el paso "Excepción de boleta: No" con un aviso de que el cliente paga su boleta y no se lee el beneficio. Sin decidir: el paso "por decidir".
- Antes, una vez elegido Sí o No, los círculos desaparecían del Script y solo se podía cambiar desde la planilla o la ficha.

### 2.75.0 (2026-12-03) Número de contacto junto a dirección y correo, y números a portar siempre visibles
- El número de contacto pasa a la columna de Dirección y Correo, junto a los datos que llegan solos desde GoExt. Se marca como "Fono".
- La columna A portar queda solo para los números a portar de cada línea. Se quitó la columna Contacto.
- Cuando la línea 1 es el mismo número de contacto, ahora se ve el número completo con su check (en la fila y en la ficha), en vez del texto "Mismo número". Así todos los números se pueden leer al cliente.
- En el celular, donde la columna de dirección no se ve, el contacto aparece arriba de los números a portar.

### 2.74.0 (2026-12-03) Contacto, A portar y Compañía en columnas separadas
- En la vista chica, el número de contacto, los números a portar y la compañía van cada uno en su propia columna. Ya no se mezclan en la misma celda.
- La columna Compañía tiene una compañía por cada línea, alineada con su número. Por defecto repite la de la línea 1; si una línea viene de otra compañía, se elige ahí y queda en azul (se guarda en "Compañía de las líneas adicionales", también en las exportaciones).
- Las líneas se marcan con un número en círculo (1, 2, 3...). Ajustes de tamaño para que nada se corte en pantallas de 1366 px.

### 03-12-2026: ClaroGo! 2.73.0, columna propia para la excepción de boleta

- Pedido de Eduardo: el botón de excepcionar quedaba apretado dentro del botón de deuda y costaba entenderlo en pantallas chicas. Ahora la excepción tiene su propia columna, "Excepción de boleta", después de Deuda, con dos círculos para elegir: Sí o No.
- La columna muestra "Sin deuda", "Falta el monto" (clic para escribirlo), "✗ No aplica" con lo que debe y con cuántas líneas sí aplicaría, o el monto frente al máximo con los círculos Sí y No. Con Sí, la celda queda en verde.
- La ficha y el Script usan los mismos círculos. Elegir en cualquiera de los tres lugares se refleja en los otros y en el Script.
- El botón de deuda volvió a su tamaño original. El check "Mismo número" de la fila se achicó un poco para que se lea completo en pantallas chicas.

### 03-12-2026: ClaroGo! 2.72.0, "Mismo número" u otro número, casilleros en neón y excepción decidida en la llamada

- Pedido de Eduardo: el número a portar debe ser por defecto el mismo número de contacto (el que llega desde GoExt), con un check "Mismo número". Si el cliente porta otro, se desmarca y se abre el casillero para escribirlo.
- Fila chica: "A portar" muestra el check "Mismo número". Al desmarcarlo aparece el casillero "Otro número" con el cursor puesto. En la ficha, la línea 1 tiene el mismo check y muestra el número de contacto.
- Al elegir 2 o más líneas (en la fila o en la ficha), se abre al tiro la ficha, el cursor queda en el primer casillero vacío y la pantalla baja a "Números a portar". Los casilleros que faltan brillan en neón, con el aviso "Escribe los números que te dicta el cliente", hasta que están todos.
- El formulario de venta usa el número de contacto como número a portar cuando está marcado "Mismo número".
- Excepción de boleta: depende de la conversación (si el cliente puede pagar o no) y de que la deuda quepa en la tabla. El texto del beneficio en el Script ahora sale solo cuando se marca "Sí". Mientras no se decide, el Script muestra el paso "Excepción de boleta: por decidir" con la pregunta y los botones Sí y No. Con "No" o con una deuda que supera el máximo, no sale nada. La decisión se toma desde la fila chica, la ficha o el Script.

### 03-12-2026: ClaroGo! 2.71.0, excepción de boleta automática

- Pedido de Eduardo: que la planilla y el Script indiquen solos cuándo Claro puede pagar la boleta del cliente en su compañía donante, cruzando la cantidad de líneas a portar con el monto de la deuda según la tabla de Excepciones de Boletas, con un botón para excepcionar la boleta (Sí o No), y que el Script lleve el texto del beneficio.
- Fuente del texto y de la tabla: script de excepción de boletas enviado por Eduardo el 03-12-2026 (1 línea hasta $18.000, 2 hasta $27.000, 3 hasta $36.000, 4 hasta $45.000, 5 hasta $54.000, 6 o más hasta $63.000). La tabla ya estaba en ClaroGo! y no cambió.
- Monto de la deuda: llega solo con la revisión de deuda de GoExt (si el portal muestra el monto) o se escribe en la ficha. Si la revisión sale sin deuda, se limpia.
- Fila chica: bajo el botón de deuda aparece "🎁 Excepción Sí / No" cuando aplica, "✓ Excepción" cuando se marcó Sí, "✗ Sin excepción" cuando la deuda supera el máximo (y con cuántas líneas sí aplicaría) o "Falta el monto". La columna Deuda quedó un poco más ancha.
- Fila chica: al elegir 2 o más líneas aparecen al tiro los casilleros "Línea 2", "Línea 3"… bajo el número a portar, para escribir cada número sin abrir la ficha. Es el mismo dato de la ficha.
- Ficha: la cantidad de líneas también se elige en "Números a portar", y en el módulo Venta está la caja "Excepción de boleta" con la deuda, el cálculo, el resultado, los botones Sí y No y la tabla con la fila que corresponde marcada.
- Script: la misma caja en el módulo Venta y un paso nuevo, "Beneficio de pago de boleta (excepción)", antes de Activación, con la compañía donante y el monto llenos. Sale cuando aplica y no se marcó No.
- Al marcar Sí queda anotado en la Observación con fecha y hora (una sola vez).

### 03-12-2026: ClaroGo! 2.70.0, respaldo en una carpeta fija y en tiempo real

- Pedido de Eduardo: que el respaldo, la exportación y la importación entre navegadores sean mucho más fáciles, en una ruta simple y común, con un solo formato y en tiempo real, porque la nube de OneDrive a veces no deja acceder.
- Respaldo: en vez de un archivo suelto en Documentos, se elige una carpeta con "📁 Elegir carpeta ClaroGo". Se recomienda `C:\ClaroGo` (Disco local, fuera de OneDrive). Adentro queda siempre el mismo archivo: `ClaroGo-planilla.json`.
- Tiempo real: se guarda 1,5 segundos después de cada cambio y cada 3 segundos se mira si otro navegador cambió el archivo. Si Chrome y Edge eligen la misma carpeta, los clientes de uno aparecen en el otro al instante. Solo se escribe cuando hay algo nuevo, así dos navegadores no se pisan.
- Si la carpeta ya tenía una planilla (por ejemplo, de otro navegador), se juntan las dos sin borrar nada.
- Un solo formato: el nuevo botón "⬇️ Exportar planilla" baja ese mismo `ClaroGo-planilla.json`, y "📂 Importar" lo junta en cualquier navegador o computador. También se puede arrastrar el archivo a la planilla.
- Quien ya tenía el archivo antiguo (`ClaroGo-planilla-control.json`) sigue respaldando igual y ve el botón "📁 Pasar a carpeta ClaroGo": al usarlo, sus clientes se juntan en la carpeta nueva. Importar sigue aceptando el archivo antiguo, el Excel de ClaroGo!, las copias automáticas y la exportación .txt.
- "Descargar como Excel" y las copias automáticas de cada hora siguen igual.
- MIGRACION.md actualizado con la carpeta nueva.

### 03-12-2026: ClaroGo! 2.69.0, entrada de Navidad tecnológica (todo diciembre)

- Pedido de Eduardo: volver a poner la entrada del Inicio, ahora más cyber y futurista, con los mismos colores, un árbol de Navidad lineal que se abre, nieve de engranajes y sonido navideño. Que dure un poco más, todo diciembre, y el doble hoy.
- Reemplaza la "puerta tecnológica" del 02-12-2026. Se mantiene la puerta blanca con cuadrícula y líneas rojas finas.
- Al centro se dibuja un árbol de Navidad de líneas rojas con guirnaldas, esferas que se encienden y apagan como nodos, engranajes chicos de adorno y una estrella roja dentro de un engranaje en la punta. Conectores tipo circuito salen del árbol hacia los bordes y atrás giran anillos de medición.
- Detalles cyber: esquinas tipo visor, los textos "SYS.NAVIDAD // 2026" y "NODOS EN LÍNEA", y una línea roja que barre la pantalla. Abajo dice "FELIZ NAVIDAD" y "CLAROGO! · DICIEMBRE 2026".
- Nieve tecnológica: caen engranajes chicos y copos hechos de líneas con nodos, en rojo y gris, girando.
- El árbol se parte al medio y la puerta se abre hacia los lados. Dura unos 3 segundos (el 03-12-2026, unos 6). Sin desvanecimientos. Un clic la abre al tiro.
- Sonido: un villancico de campanas (melodía tradicional de dominio público), hecho en la misma página, sin archivos externos. Respeta el botón "Sonidos" del pie. Edge no deja sonar una página antes de que la persona haga clic, así que normalmente suena con el primer clic sobre la puerta.
- Aparece del 01-12-2026 al 31-12-2026, solo al cargar el Inicio, y no aparece si el sistema pide reducir animaciones.

### 03-12-2026: ClaroGo! 2.68.0, observaciones desplegadas al expandir la ficha

- Pedido de Eduardo: al expandir un cliente, la observación tiene que aparecer al tiro y extendida, sin otro clic.
- En la ficha, el cuadro de Observaciones ahora va primero, antes de Cliente, Venta, Equipo y Despacho, y se ve completo: crece con todos los comentarios, sin barra interna. Se quitó el texto de ayuda que ocupaba espacio.
- Con la ficha abierta, la celda chica "Observación" de la fila muestra "▼ Abierta abajo". Al hacer clic ahí, el cursor va al final del cuadro grande, en vez de abrir el desplegable.
- Con la ficha cerrada, la celda chica funciona igual que antes.

### 03-12-2026: ClaroGo! 2.67.0 y GoExt 1.77.0, sucursales Chilexpress en el despacho

- Pedido de Eduardo: cuando el cliente no puede recibir en su dirección, el despacho va a una sucursal Chilexpress. Fuente de las sucursales: la página oficial https://centrodeayuda.chilexpress.cl/sucursales.
- En el módulo Despacho de la ficha y del Script de Cierre hay un check "Servicio disponible en domicilio" (marcado por defecto) y el botón "Buscar sucursales Chilexpress en (comuna)".
- La comuna se saca sola: del campo Comuna o de la dirección escrita en la planilla, la ficha o el Script (la que aparece al final, sin contar la región).
- GoExt abre la página de sucursales de Chilexpress en una pestaña de atrás, elige la comuna y lee lo que muestra: tipo (Centro de Servicios o Pick Up), nombre, dirección, horario de cada día y tamaño máximo. Las devuelve a ClaroGo!, que las muestra en tarjetas y las guarda por comuna en ese computador, así quedan siempre a mano.
- Se muestran solo las sucursales que entregan encomiendas. El horario sale en palabras ("Lunes a viernes de 10:00 a 21:00; sábado de 10:00 a 14:00; domingo cerrado").
- Al desmarcar el domicilio aparece al tiro el aviso "Despacho en sucursal Chilexpress"; si esa comuna todavía no tiene la lista, se busca sola. Con "Elegir" la sucursal queda en el cliente, con botón para copiarla.
- Script de Cierre: sin domicilio, el paso pasa a llamarse "Dirección y despacho a sucursal Chilexpress" y le lee al cliente la sucursal, su dirección y su horario. El resumen para WhatsApp suma la línea "Despacho".
- Sin GoExt actualizada, el botón abre la página de Chilexpress para buscar a mano.
- GoExt pide permiso para centrodeayuda.chilexpress.cl. Solo se envía la comuna, ningún dato del cliente. La privacidad de GoExt quedó actualizada.

### 03-12-2026: ClaroGo! 2.66.1 y GoExt 1.76.1, nuevo portal de pagos de Claro

- El portal de Claro para revisar deuda (sucursalvirtual.clarochile.cl/PagoExpress) estaba fallando. Ahora se usa https://pagos.clarochile.cl/landing, el que indicó Eduardo.
- Cambia en los enlaces "¿Tiene deuda?" del Inicio y de Enlaces (Claro, Pago en línea), en el botón de la ficha y en la revisión automática de GoExt.
- GoExt escribe el RUT con puntos y guion en el campo del nuevo portal y presiona "Ingresar". El portal usa reCAPTCHA invisible; si pide una verificación, la resuelve el ejecutivo.

### 03-12-2026: ClaroGo! 2.66.0, Mi Planilla con colores más claros y con más contraste

- Vista Mediana de Mi Planilla: fondo gris claro neutro en vez del azul grisáceo, títulos de columna en una franja oscura con letra blanca, cápsulas blancas y celestes intercaladas con borde más marcado y una línea suave entre columnas.
- Textos más oscuros y legibles: nombre y fecha en negrita, RUT más marcado, plan y compañía en gris oscuro, y los casilleros vacíos en un gris que se distingue del texto.
- En la celda del cliente, "Contacto" va en azul y "A portar" en naranjo, para distinguirlos de un vistazo.

### 03-12-2026: ClaroGo! 2.65.0, número de contacto y número a portar por separado en la fila

- En Mi Planilla, la celda del cliente ahora tiene tres líneas con su etiqueta: "Contacto" (el número que llega por defecto y al que se llama), "A portar" y la compañía de origen. Funciona en las vistas Compacta y Mediana.
- Si el número a portar es el mismo, no hay que escribir nada: el casillero muestra en gris el número de contacto. Si es distinto, se escribe ahí y queda como la línea 1 de "Números a portar" en la ficha, en el Script de Cierre y en el formulario de venta.
- El título de la columna pasó a "Contacto / A portar · Compañía".

### 02-12-2026: ClaroGo! 2.64.1 y GoExt 1.76.0, ventanita de GoExt redistribuida y sin barra de desplazamiento

- Tipificación más compacta: en "Por grupo" el nombre de cada grupo va a la izquierda de sus botones, separados por una línea suave, y los botones son de una sola línea y se acomodan según el largo de su texto. En "Más usados" y "A-Z" también quedan en una sola línea.
- Columna izquierda ordenada: WhatsApp en dos líneas (título con la casilla "Con lámina", y el plan con el botón al lado) y un solo recuadro "Opciones" en dos columnas con Enviar solo, Avisar al enviar, Reloj Genesys, Autorrellenar Front y Aviso de corte.
- Durante una llamada la ventanita mide unos 500 px de los 600 que permite el navegador. Si aun así no cabe (historial largo o letras de Windows más grandes), GoExt primero compacta los botones y, si hace falta, achica todo un poco de forma pareja, para que nunca aparezca la barra de desplazamiento.

### 02-12-2026: ClaroGo! 2.64.0, el Stock queda enlazado al cliente desde donde se entra

- En el módulo Equipo de la ficha (Mi Planilla) y del Script de Cierre hay un botón verde con carrito, "Elegir en el Stock", junto a "Pegar equipo del Stock" (que sigue igual). Lleva al Stock recordando para qué cliente se elige.
- El Stock muestra arriba, en un recuadro verde, para quién se está eligiendo ("Eligiendo equipo para Juan Pérez"), con las opciones "Volver sin elegir" y ✕. Los botones "Añadir equipo" se marcan en verde.
- Al presionar "Añadir equipo", el equipo queda en ese cliente (aunque haya otra ficha abierta) y se vuelve solo al lugar de donde se vino: a su ficha en Mi Planilla o a su Script de Cierre, con modelo, monto total, pago inicial y cuotas llenos, y el aviso de arriendo listo.
- Si se entra al Stock sin pasar por un cliente, el recuadro explica cómo hacerlo, y "Añadir equipo" ya no queda sin respuesta.

### 02-12-2026: ClaroGo! 2.63.0, prepago a pospago y línea nueva sin descuento, y botón Añadir equipo en el Stock

- Cambio de precios (fuente: Eduardo Pérez, 02-12-2026): la venta de prepago a pospago (PortIn Pre-Post) y la de línea nueva no tienen ningún descuento. Van con el valor normal del plan desde el primer mes (por ejemplo, Plan 500 a $9.990 y no $5.994 por 6 meses), y las líneas adicionales con su valor normal (por ejemplo, adicional a Plan 500 a $8.990 fijo). Se aplica en el precio de cada línea de la ficha en Mi Planilla (cambia al elegir el tipo de venta), en el Script de Cierre y en el mensaje de la propuesta por WhatsApp. En esa propuesta la lámina del plan no se adjunta por defecto, porque muestra el precio con descuento. La portabilidad de pospago a pospago sigue igual.
- Stock de Equipos: nuevo botón verde con carrito "Añadir equipo" junto a Copiar (al pasar el mouse dice "Añadir"). Pasa el equipo (modelo, SKU, pie, 18 cuotas y total) directo a la ficha del cliente abierta en Mi Planilla, o al cliente cargado en el Script de Cierre si no hay ficha abierta, y lleva a Mi Planilla con su ficha abierta. Con eso el Script de Cierre ya trae el paso Equipo y el aviso de arriendo.

### 02-12-2026: ClaroGo! 2.62.1 y GoExt 1.75.1, interruptores en la columna izquierda sin scroll

- El recuadro "Mostrar en pantalla" de GoExt pasó a la columna izquierda, en el espacio libre bajo "Enviar a Mi Planilla", con las tres opciones en formato compacto (Reloj Genesys, Autorrellenar Front y Aviso de corte). En la columna derecha generaba scroll vertical. Ahora la ventanita no tiene scroll, ni siquiera con los datos del cliente y WhatsApp a la vista.

### 02-12-2026: ClaroGo! 2.62.0 y GoExt 1.75.0, aviso de arriendo del equipo en el Script e interruptores en GoExt

- Script de Cierre: cuando la venta lleva equipo, aparece el paso "Arriendo del equipo" antes de la despedida, con el texto que pidió Eduardo: el equipo está en arriendo con opción de compra, hay que pagar las cuotas pactadas, mantener la cuenta al día evita el bloqueo del equipo en Chile y en el extranjero y las acciones de cobranza, y el contrato es independiente del servicio. El trato se adapta al cliente (Don o Sra., según su nombre o lo marcado en su ficha). Sin equipo, el paso no aparece.
- GoExt: en la columna derecha hay un recuadro "Mostrar en pantalla" con tres interruptores, todos apagados por defecto: reloj y botones de estado en Genesys, botón Autorrellenar en el Front y aviso de llamada cortada (tipificación rápida abajo a la derecha). Cada ejecutivo activa los que quiera. El antiguo "Avisar si corta" quedó reemplazado por el tercer interruptor.

### 02-12-2026: ClaroGo! 2.61.0 y GoExt 1.74.0, la desconexión de mediodía cuenta como colación y botón para reiniciar el reloj

- Al cerrar sesión en Genesys, el reloj ya no se queda en el último estado ("En la cola") sumando tiempo. Si la desconexión empieza entre las 12:00 y las 17:00 se cuenta como Colación, y fuera de ese horario como Desconectado. Mientras dure, mantiene el nombre con que empezó. Al volver a entrar, sigue con el estado real de Genesys.
- Botón ↺ en el reloj para reiniciar el contador si algo falla: vuelve a leer el estado real de Genesys y el tiempo parte de cero. La estadística del día se conserva.
- Al cambiar de estado desde el reloj, GoExt informa el estado que Genesys tiene de verdad ("Genesys confirma: Disponible"), también si el cambio no resultó.

### 02-12-2026: ClaroGo! 2.60.0 y GoExt 1.73.0, deudas sin llenar pestañas, Mundo Pacífico y reloj con cambio de estado

- Revisión de deuda: ahora va en una fila de espera, de a una, y siempre en la misma pestaña. Si ya hay abierta una pestaña del portal de esa compañía, se usa esa; si no, cualquier pestaña de deuda abierta; si no hay ninguna, se abre una sola. Antes, varias revisiones al mismo tiempo abrían una pestaña cada una. La revisión que pide el ejecutivo a la vista pasa adelante.
- Se agregó Mundo (Mundo Pacífico) a la revisión de deuda: portal Pago Fácil (pago-facil.tumundo.cl), botón en la ficha, opción "Mundo" en la compañía de origen y detección de "Mundo" o "Pacífico" en la columna Compañía. Si el portal pide "No soy un robot", lo resuelve el ejecutivo.
- Reloj del estado de Genesys: aparece solo en la pestaña de Genesys (ya no en ClaroGo! ni en el Front), por defecto a la izquierda bajo la lista de conversaciones y desplegado con la estadística del día. Se arrastra, se agranda o achica desde la esquina de abajo a la derecha manteniendo las proporciones, y siempre queda dentro de la pantalla.
- Desde el reloj se puede cambiar de estado con un clic (GoExt usa el mismo menú de Genesys) y entrar o salir de la cola. Los botones muestran los estados que tiene Genesys, que GoExt aprende la primera vez que abre su lista.
- La cápsula de la versión anterior que quedaba arriba al centro ya no aparece. Al actualizar GoExt, se quita también de las pestañas de ClaroGo! y del Front que estaban abiertas.
- El reloj tiene una × para cerrarlo: queda una píldora chica con el color del estado y el tiempo, y al tocarla se vuelve a abrir. GoExt recuerda si lo dejaste abierto o cerrado.

### 02-12-2026: ClaroGo! 2.59.0 y GoExt 1.72.0, reloj del estado más grande, arrastrable y con estadística del día

- El reloj del estado de Genesys ahora es una tarjeta blanca y más grande, abajo a la izquierda por defecto. Muestra el estado con su color, el tiempo en grande y desde qué hora.
- Se puede arrastrar con el mouse a cualquier lugar, y recuerda la posición en cada página (ClaroGo!, Genesys y el Front).
- Con el botón 📊 se despliega la estadística del día: tiempo total en cada estado, con porcentaje, barra de color y total del día. Se reinicia a medianoche. No cuenta doble con varias pestañas de Genesys, ni cuenta el tiempo con el computador suspendido.

### 02-12-2026: ClaroGo! 2.58.1 y GoExt 1.71.1, el reloj del estado aparece sin recargar pestañas

- Causa: Edge no agrega las funciones nuevas de una extensión a las pestañas que ya estaban abiertas antes de actualizarla, así que en un Genesys abierto desde antes el reloj no aparecía hasta recargar con F5.
- Ahora, al instalarse o actualizarse, GoExt carga sola el reloj en las pestañas abiertas de Genesys, ClaroGo! y el Front, sin duplicar la cápsula.

### 02-12-2026: ClaroGo! 2.58.0 y GoExt 1.71.0, contador del estado de Genesys

- GoExt lee el estado de Genesys (Disponible, En cola, Ocupado, Descanso, Colación, Desconectado, etc.) desde el botón del perfil y muestra una cápsula chica con el nombre del estado, los minutos y segundos que lleva en él y desde qué hora.
- La cápsula aparece arriba al centro en un espacio libre: en ClaroGo! en la segunda fila de la barra roja, y en Genesys y el Front en el centro de la barra superior. Tiene un punto de color según el estado (verde disponible, azul en cola, rojo ocupado, ámbar descanso o colación, gris desconectado).
- Si GoExt ve el cambio de estado en el momento, la hora es exacta. Si Genesys se abrió con el estado ya puesto, dice "aprox." hasta que se abra el panel del perfil en Genesys, de donde toma el tiempo exacto.
- Al cerrar Genesys, la cápsula desaparece.

### 02-12-2026: ClaroGo! 2.57.2 y GoExt 1.70.2, las 7 opciones del aviso de corte también desde otro programa

- Si la llamada se corta mientras el ejecutivo está en otro programa, GoExt trae al frente la pestaña de Genesys y muestra ahí el recuadro chico completo: "Conforme con su compañía" y las 6 tipificaciones más usadas. Antes salía la notificación de Windows, que solo admite dos botones.
- La notificación de Windows queda solo de respaldo, si no se puede mostrar el recuadro.

### 02-12-2026: ClaroGo! 2.57.1 y GoExt 1.70.1, aviso de llamada cortada chico, abajo a la derecha

- El aviso de llamada cortada ya no aparece al medio de la pantalla. Ahora es un recuadro chico abajo a la derecha con "Conforme con su compañía" (siempre, arriba) y las 6 tipificaciones que más usa el ejecutivo en los últimos 30 días (si todavía no hay uso: corta en el saludo, corta en conversación, mudo, buzón de voz, se envía info por WhatsApp y no molestar), más "Otra tipificación" para abrir la ventanita de GoExt.
- Cada botón hace el flujo completo: código en Genesys y formulario de no venta, con la compañía y el RUT de la llamada cuando corresponde (por ejemplo, "Conforme con su compañía" lleva la compañía).
- La notificación de Windows (cuando el navegador no está al frente) trae "Conforme con su compañía" y la más usada.
- Las tipificaciones quedaron en un solo archivo (extension/tipos.js), compartido por la ventanita y el aviso.

### 02-12-2026: ClaroGo! 2.57.0, entrada especial "puerta tecnológica" (solo hoy)

- Solo el 02-12-2026, al cargar el Inicio aparece una puerta blanca con una cuadrícula y un mecanismo de líneas rojas finas (anillos, engranajes y pistas tipo circuito) que gira, encaja, retrae sus pestillos y se abre hacia los lados. Dura 1,5 segundos, sin desvanecimientos, y un clic la abre al tiro.
- Desde el 03-12-2026 deja de aparecer sola. No aparece si el sistema pide reducir animaciones.

### 02-12-2026: ClaroGo! 2.56.4 y GoExt 1.70.0, tipificar la llamada cortada desde el aviso

- El aviso rojo "LLAMADA CORTADA" trae botones para tipificar ahí mismo, sin ir a Genesys: Corta en el saludo, Corta en conversación, Mudo / sin audio y Buzón de voz (el más probable queda primero, en amarillo), además de "Otra tipificación", que abre la ventanita de GoExt.
- Un clic hace el flujo de siempre: deja el código pedido en Genesys (conclusion.js lo marca en "Códigos de conclusión", sin presionar Listo) y llena el formulario de no venta. Con el envío automático activo, el formulario se envía en una pestaña de atrás y el ejecutivo sigue donde estaba.
- El aviso ya no se cierra al mover el mouse: se cierra al tipificar, con la X, con Esc o solo a los 2 minutos.
- Si el ejecutivo está en otro programa (el navegador no está al frente), además sale una notificación de Windows con dos botones: Corta en el saludo y Corta en conversación.

### 02-12-2026: ClaroGo! 2.56.3, nuevo enlace de Genesys

- El acceso a Genesys del Inicio y de la sección Enlaces ahora abre https://apps.sae1.pure.cloud/directory/ (antes la página de inicio de sesión de login.mypurecloud.com).

### 01-12-2026: ClaroGo! 2.56.2 y GoExt 1.69.6, Autorrellenar ya no cierra el cuadro Cambiar acreditación

- Causa: al cerrar una lista desplegable, GoExt presionaba Escape y hacía clic en el fondo de la pantalla. En el Front, ese fondo y Escape cierran el cuadro "Cambiar acreditación" entero, así que todo lo llenado se perdía aunque GoExt dijera "listo".
- Ahora GoExt cierra solo la lista que está abierta, nunca el cuadro. Al terminar comprueba que el cuadro siga abierto; si se hubiera cerrado, lo avisa en vez de decir "listo".

### 01-12-2026: ClaroGo! 2.56.1 y GoExt 1.69.5, la oferta de guardar la contraseña del Front no desaparece

- Al iniciar sesión a mano en el Front, la pregunta "¿Quieres que GoExt recuerde la contraseña?" aparece en su propio recuadro, arriba a la izquierda. Antes compartía el recuadro con los avisos de avance y se borraba a los pocos segundos si GoExt seguía trabajando con un cliente. Ahora se queda hasta responder "Sí, guardar" o "Ahora no".

### 01-12-2026: ClaroGo! 2.56.0, láminas verdes "Ya pagaron su boleta"

- Cuando un cliente tenía deuda y una nueva revisión sale sin deuda, queda marcado como "Ya pagó".
- En el sector de las láminas de agenda, al otro extremo y separado por una línea, aparece "✅ Ya pagaron su boleta", con una lámina en neón verde por cada cliente. Cada lámina muestra el ícono de su compañía de origen, el teléfono y hace cuánto pagó, y trae los botones Llamar, Ver ficha, Ir al Script y Listo (para sacarlo de la lista).
- Al hacer clic en la lámina o en "Ver ficha", se lleva al cliente con su ficha abierta. Ahí la cápsula "Ir al Script" se pone verde con "Ya pagó: lee el contrato".
- Un cliente sale de la lista al marcar "Listo", al tipificarlo como venta, si vuelve a salir con deuda o después de 7 días.

### 01-12-2026: ClaroGo! 2.55.0 y GoExt 1.69.4, eliminar a la izquierda, expandir a la derecha y cápsula amarilla

- Cada fila de Mi Planilla tiene ahora el botón rojo de eliminar (tarro de basura) al extremo izquierdo y, al extremo derecho, un botón azul con flecha para expandir la ficha. Con la ficha abierta, el botón se pone gris con la flecha hacia arriba para contraerla. Las flechas son "expand_more" y "expand_less" de Material Icons de Google (licencia Apache 2.0).
- GoExt en el Front: la cápsula "Autorrellenar evaluación" es amarilla con texto oscuro y un brillo amarillo, para no confundirse con los botones rojos del Front.

### 01-12-2026: ClaroGo! 2.54.3 y GoExt 1.69.3, el Front pasa más rápido a Nueva intención de venta

- GoExt ya no se queda pegado en el Dashboard Ejecutivo del Front. Si el Front estaba cargando, gastaba sus intentos antes de tiempo y después se quedaba esperando. Ahora espera a que termine de cargar sin gastar intentos, reintenta cada 2,5 segundos (antes cada 6) y, si el menú no responde, va directo a "Datos del cliente".
- El recuadro de GoExt muestra "Abriendo Nueva intención de venta…" mientras tanto.

### 01-12-2026: ClaroGo! 2.54.2 y GoExt 1.69.2, correo de respaldo y RUT obligatorio para el Front

- Evaluar en Front: si el cliente no tiene correo, se crea uno con su nombre completo, sin espacios ni tildes, más @gmail.com (por ejemplo josemunozpena@gmail.com). Queda guardado en la planilla y se puede cambiar. GoExt hace lo mismo si le llega un cliente sin correo.
- Si falta el RUT, no se envía: se abre la ficha, el cuadro de RUT queda marcado en rojo con el cursor puesto y un aviso dice que es obligatorio.

### 01-12-2026: ClaroGo! 2.54.1 y GoExt 1.69.1, compañía "Otra" en Cambiar acreditación

- Autorrellenar de Cambiar acreditación: la lista "Nombre Compania" del Front trae solo Entel, Movistar y Otra. Si la compañía de la planilla no está (por ejemplo WOM), GoExt elige "Otra". Antes quedaba sin elegir y Evaluar no hacía nada.
- El botón Evaluar lo presiona siempre el ejecutivo: GoExt solo lo marca y lo dice en su recuadro.

### 01-12-2026: ClaroGo! 2.54.0 y GoExt 1.69.0, Validar en el Front, todo en una sola observación y tarro de basura

- GoExt en el Front: cuando completa "Datos del cliente" sin faltas, presiona Validar y lee lo que responde el Front (el recuadro de error, "La evaluación falló..." o, si pasa, el monto disponible). La respuesta queda anotada sola en la observación del cliente en Mi Planilla, buscado por RUT o teléfono, aunque ClaroGo! se abra después.
- Agenda y observación en el mismo lugar: cada agendamiento, cambio, llamada hecha o agenda quitada, con su comentario, queda también en la observación del cliente con fecha y hora. El cuadro de agenda muestra lo último de la observación.
- El cuadro de observación ya no se pone encima de nada: se abre en su propio espacio bajo el cliente y empuja hacia abajo lo que sigue.
- La vista previa de la observación en la fila ocupa como máximo dos líneas y muestra primero lo más reciente.
- Eliminar registro: la X de la fila se cambió por un tarro de basura (ícono "delete" de Material Icons de Google, licencia Apache 2.0), también en la cápsula "Eliminar registro". "Cerrar ficha" sigue igual.
- Mi Planilla deja un margen a la derecha para que la burbuja "Mejorar ClaroGo!" no tape la tabla.

### 01-12-2026: ClaroGo! 2.53.1 y GoExt 1.68.9, observaciones en una línea y X roja para eliminar

- Observación: cada comentario queda en una sola línea, con la fecha, dos puntos, un espacio y el comentario ("📅 01-12-2026 18:27: Deuda revisada en WOM..."). Las observaciones guardadas con el formato anterior (fecha en una línea y comentario debajo) se unen solas al abrir ClaroGo!. GoExt también las lee así.
- El cuadro de observación ya no se mete bajo las cápsulas de la derecha: llega solo hasta el borde de la planilla.
- Cada fila tiene al extremo derecho una X roja para eliminar el registro. Pregunta antes de borrar y se puede recuperar en "Ver borrados".

### 01-12-2026: ClaroGo! 2.53.0 y GoExt 1.68.8, cantidad de líneas y autorrelleno de Cambiar acreditación

- Mi Planilla: debajo de "Tipo de venta" cada fila tiene la lista "Cantidad de líneas" (1 a 20). Con 2 o más, la ficha muestra un casillero en rojo por cada línea adicional hasta que se escriba su número, y "Subir venta" no avanza mientras falten números.
- Evaluar en Front envía también la cantidad de líneas y la compañía de origen del cliente.
- GoExt en el Front: bajo el botón "Cambiar acreditación" aparece la cápsula con neón "⚡ Autorrellenar". Completa siempre Tipo de acreditación "Cliente Competencia", Antigüedad 12 meses y Cargo fijo 30000, y la cantidad de líneas y la compañía donante de Mi Planilla (si el RUT de la pantalla es el del último cliente enviado). El botón Evaluar queda marcado para que el ejecutivo lo presione después de revisar.

### 01-12-2026: ClaroGo! 2.52.1 y GoExt 1.68.7, Eliminar registro visible y envío con solo RUT

- Ficha de Mi Planilla: "Eliminar registro" vuelve a estar a la vista como cápsula en el grupo lateral, antes de "Cerrar ficha". Pregunta antes de borrar y el registro se puede recuperar en "Ver borrados".
- La cápsula de WhatsApp ahora se llama "Enviar propuesta · Por WhatsApp".
- GoExt: con solo pegar o escribir un RUT válido se habilita "Enviar a Mi Planilla", aunque no haya llamada ni teléfono, y el cuadro se marca en verde. Si el RUT pegado no se reconoce del todo, se pega igual limpio en vez de dejar el cuadro en blanco.
- Mi Planilla: un cliente que llega desde GoExt solo con RUT se busca por RUT y, si ya existe, se abre su registro en vez de crear otra fila.

### 01-12-2026: ClaroGo! 2.52.0 y GoExt 1.68.6, el cliente enviado desde GoExt se abre solo

- Al enviar un cliente desde GoExt ("Enviar a Mi Planilla"), su ficha queda abierta de inmediato y la que estaba abierta se cierra. Si el cliente ya existía, se lleva a su registro con la ficha abierta.
- Los clientes a los que solo se les envió la oferta desde GoExt, sin conversar, ya no ocupan la planilla aunque traigan nombre o RUT de Genesys. Se ven marcando "Con oferta enviada". Vuelven a aparecer solos apenas se les trabaja: al editar la fila, escribir una observación, agendar, marcar favorito, cargar equipo o tipificar algo distinto de "envío de info".
- GoExt: el RUT del cliente queda sin puntos ni espacios y con guion (12345678-9). Al pegar, se busca el RUT dentro de todo lo copiado.

### 01-12-2026: ClaroGo! 2.51.2 y GoExt 1.68.5, el número queda sin espacios

- En el cuadro "Número sin llamada" de GoExt quedan solo los dígitos: al pegar o al escribir se quitan los espacios, el signo + y los guiones.

### 01-12-2026: ClaroGo! 2.51.1 y GoExt 1.68.4, pegar un número copiado desde WhatsApp

- En el cuadro "Número sin llamada" de GoExt, al pegar algo copiado desde WhatsApp (que puede traer una tarjeta de contacto completa, con ADDR, TEL y nombre) se busca el teléfono y queda solo el número de 9 dígitos. Si no hay número, GoExt lo avisa.

### 01-12-2026: ClaroGo! 2.51.0 y GoExt 1.68.3, fila limpia, acciones por grupo y Plan Persona Mayor en el Script

- Mi Planilla: la fila muestra solo los datos del cliente. Los botones de acción salieron de la fila y se agregó la columna "Tipo de venta", que por defecto es Porta Post-Post. La ficha y el formulario de Google también usan Post-Post por defecto.
- Un clic en cualquier parte de la fila abre la ficha. Si el clic fue en un cuadro, el cursor queda ahí para seguir escribiendo.
- Las acciones aparecen a la derecha, ordenadas en grupos con un espacio entre ellos: contacto (Llamar, WhatsApp), evaluación (Revisar deuda, Evaluar en Front, Rutificador), venta (Subir venta, Ir al Script) y ficha (Copiar, Guardar, Borrar y Cerrar ficha).
- Con la ficha abierta, la rueda del mouse se detiene arriba en la fila del cliente y abajo al final de su ficha, sin pasar a otros clientes.
- Script de Cierre: ahora se puede elegir el Plan Persona Mayor (Adulto Mayor) y llega desde la ficha. Su texto de "Plan contratado" usa los datos del plan (50 GB, 1.000 minutos, 500 SMS, $4.990 por 12 meses y luego $6.990), sin roaming, LDI ni líneas adicionales. Texto por revisar con Eduardo.
- GoExt en el Front: escribe primero el RUT y espera que el Front termine de buscarlo, y recién entonces elige Tipo de Cliente y Tipo de Venta (antes el Front las borraba). Reconoce los nombres reales de las opciones (PortIn POSTPAGO-POSTPAGO, PortIn PREPAGO-POSTPAGO, Venta 1ra/2das lineas, Migrar Claro).

### 01-12-2026: ClaroGo! 2.50.2 y GoExt 1.68.2, el Front ya no se queda con la lista abierta

- GoExt observa el formulario "Datos del cliente" del Front: elige primero Tipo de Cliente y Tipo de Venta y después escribe RUT, nombre, apellido, móvil y correo.
- Cada dato se comprueba. Si el Front lo borra, se vuelve a escribir.
- El recuadro de GoExt muestra cada paso, la versión de GoExt y lo que falte, con un botón "Volver a completar".
- Si se abre el formulario vacío, GoExt ofrece completarlo con el último cliente enviado desde ClaroGo! (hasta 30 minutos).

### 01-12-2026: ClaroGo! 2.50.1 y GoExt 1.68.1, Tipo de Cliente y Tipo de Venta automáticos en el Front

- Al evaluar en el Front, GoExt elige solo Tipo de Cliente "Persona natural" y Tipo de Venta "Portabilidad post-post", que es el caso normal.
- Si la ficha del cliente tiene otro tipo de venta (PortIn Pre-Post, Línea nueva o Migración), se elige ese.
- Si alguna opción no aparece en la lista del Front, GoExt avisa cuál falta para elegirla a mano.

### 01-12-2026: ClaroGo! 2.50.0 y GoExt 1.68.0, evaluar al cliente en el Front

- Nuevo botón "Evaluar en Front": cápsula roja en la ficha de Mi Planilla (también se ve en pantallas chicas) y botón "Front" en cada fila, en la vista mediana y en la compacta.
- GoExt usa la pestaña del Front que ya esté abierta; si no hay una, la abre al lado de la planilla. Abre "Nueva intención de venta" y completa RUT, nombre, apellido, móvil y correo. Tipo de Cliente y Tipo de Venta los elige el ejecutivo antes de presionar Validar.
- Si la sesión del Front se cerró, GoExt entra con la cuenta guardada. Al iniciar sesión a mano, GoExt ofrece guardar el RUT y la contraseña. Quedan solo en ese computador, dentro de la extensión, y se pueden olvidar desde la pantalla de inicio de sesión del Front.
- Con una versión antigua de GoExt, el botón abre el Front y copia el RUT.

### 01-12-2026: ClaroGo! 2.49.5, la planilla se ensancha de a poco al cerrar la ficha

- Al cerrar la ficha, la planilla vuelve a su ancho completo con una transición suave de casi un segundo (antes se ensanchaba de golpe), y al abrirla se angosta de la misma forma.
- Las cápsulas de la derecha salen deslizándose hacia el borde, una tras otra, en vez de desaparecer de golpe.

### 01-12-2026: ClaroGo! 2.49.4, cápsula "Mi Planilla" en el Script

- En el Script (con cliente vinculado) se agrega una tercera cápsula flotante "Mi Planilla" (verde azulado, con ícono de planilla) que vuelve a Mi Planilla con la ficha de ese cliente abierta. El aviso de arriba del Script queda solo con el texto y "Desvincular", porque Llamar, Subir venta y volver a Mi Planilla están en las cápsulas. El Script sigue usando todo el ancho.

### 01-12-2026: ClaroGo! 2.49.3, el Script vuelve a su ancho completo

- El carril libre para las cápsulas queda solo en Mi Planilla. El Script de Cierre vuelve a usar todo el ancho como antes, con sus cápsulas flotantes "Llamar" y "Subir venta" igual que estaban.

### 01-12-2026: ClaroGo! 2.49.2, cierre gradual de la ficha y neón moderado

- Al cerrar la ficha (cápsula "Cerrar ficha", botón de la fila o clic en la fila), la ficha se recoge hacia arriba de a poco (casi un segundo, sin desvanecerse) y al terminar la fila de ese cliente queda con neón para saber cuál se cerró.
- Todos los neón son moderados: solo el borde brilla, sin llenar de luz el interior (filas de la planilla, celdas destacadas y láminas vencidas de la agenda).

### 01-12-2026: ClaroGo! 2.49.1, carril libre para las cápsulas y cliente de prueba completo

- Mientras se ven las cápsulas de la derecha (ficha abierta o Script con cliente), toda la sección (barra de controles, títulos, clientes y ficha) se corre a la izquierda y deja un carril libre a la derecha solo para las cápsulas: nada queda debajo de ellas al subir y bajar.
- "🧪 Prueba" crea un cliente con todos los datos de una venta: nombre, RUT, nacimiento, correo, trato, contacto, compañía, campaña, 6 líneas (principal y 5 adicionales), plan, tipo de venta, validación, equipo con SKU y precios (del stock publicado si hay), dirección con comuna y región, referencia, despacho, deuda revisada y tipificación Venta. Revisado: no falta ningún campo del formulario de ventas.

### 01-12-2026: ClaroGo! 2.49.0, Excel en un solo botón, importar inteligente y respaldo en un solo botón

- Barra de Mi Planilla: se quitó "Pegar cliente desde Genesys". "Descargar Excel" y "Guardar clientes en archivo" pasan a ser un solo botón grande verde con el ícono de Excel, "Descargar como Excel": descarga siempre toda la planilla (todo el historial, también los borrados marcados) en la carpeta Descargas con la fecha y hora del respaldo en el nombre ("ClaroGo respaldo AAAA-MM-DD HH-MM.csv"). La última columna guarda cada cliente completo para recuperarlo tal cual.
- "📂 Importar" reconoce solo el formato: el Excel de ClaroGo! (recupera los clientes completos), un Excel .xlsx o .csv cualquiera con columnas como Nombre, RUT, Teléfono, Correo u Observaciones, o los archivos de clientes .txt/.json. Si el cliente ya existe (mismo registro, RUT o teléfono) se completa o actualiza; si no, se agrega. Nunca borra.
- Respaldo automático: un mensaje corto y un solo botón ("💾 Activar respaldo automático" o "🔑 Reactivar respaldo"). Activo, queda una sola línea "✅ Respaldo automático activo · último HH:MM". Las copias de cada hora siguen en segundo plano sin avisos.
- Borrar un cliente ahora pide confirmación con su nombre y avisa que se puede recuperar en "🗑 Ver borrados".

### 01-12-2026: ClaroGo! 2.48.0, botones de la ficha en cápsulas flotantes

- En PC, los botones de la ficha pasan a una columna de cápsulas flotantes a la derecha, igual que en el Script y en el mismo orden: Llamar (Genesys), Subir venta (Formularios de Google), Ir al Script, Copiar datos para WhatsApp, Guardar cliente en un archivo y Cerrar ficha. Cada una con su ícono en círculo blanco y su color; entran deslizándose desde la derecha y se deslizan suave con brillo al pasar el mouse.
- La ficha gana alto: se quitó la barra de botones de arriba (queda solo "¿Tiene deuda?") y la ficha deja libre el espacio de las cápsulas. En pantallas bajas las cápsulas se compactan para no tapar la barra de controles. En celular la ficha mantiene sus botones y solo flota "Llamar" y "Subir venta".

### 01-12-2026: ClaroGo! 2.47.0 y GoExt 1.67.0, número escrito a mano en GoExt

- GoExt tiene un cuadro "📞 Número sin llamada" en la línea de estado: al escribir un número de 9 dígitos se carga como si fuera una llamada (ficha de la planilla, WhatsApp, tipificación y Enviar a Mi Planilla), sin depender de Genesys. Las llamadas siguen funcionando igual.
- Al enviar a Mi Planilla un número escrito a mano que ya existe, ClaroGo! no crea otra fila: lleva al cliente (el registro más actualizado; si hay empate, el más completo) en neón, avisa "Este cliente ya existe en tu planilla" y le completa lo que le faltaba (RUT, nombre, etc.) y el comentario. Si el número no existe, se crea la fila como siempre.

### 01-12-2026: ClaroGo! 2.46.1 y GoExt 1.66.0, ficha de la planilla dentro de GoExt

- Se quitó de Mi Planilla el botón y la función "Traer teléfono desde Genesys" (los datos llegan desde GoExt o con "Pegar cliente desde Genesys").
- GoExt muestra, cuando el teléfono de la llamada ya está en Mi Planilla, un recuadro "📋 En tu planilla" con nombre y RUT (y ⭐ si es favorito), dirección y correo, tipificación, plan, deuda y agenda, las últimas observaciones con su fecha y cuántas veces se le llamó antes (en la planilla y tipificaciones de GoExt). Si la planilla tiene el RUT, el cuadro de RUT de GoExt se completa solo. La planilla busca el teléfono también en contacto y número a portar.

### 01-12-2026: ClaroGo! 2.46.0, botón Llamar flotante y ficha con botones fijos

- Mientras se ve a un cliente (ficha abierta en Mi Planilla o Script vinculado), aparece abajo a la derecha un botón flotante grande "Llamar" con el logo de Genesys, el nombre y el teléfono. En el Script aparece además "Subir venta" con el ícono de Formularios de Google. Llamar sigue el mismo flujo del botón de Genesys de la fila.
- La ficha tiene un botón "Llamar" con el logo de Genesys junto a los demás. Sus botones son más grandes y su barra queda fija arriba (debajo de los títulos) mientras se recorre la ficha.

### 01-12-2026: ClaroGo! 2.45.0, planilla sin clientes "solo oferta" y estrella automática por deuda

- Los clientes que solo tienen la oferta enviada desde GoExt y ningún otro dato (sin RUT, nombre, tipificación, agenda, correo, dirección, equipo ni observación propia) ya no se muestran por defecto. Se ven al marcar "📤 Con oferta enviada" (que indica cuántos hay) o al buscarlos. Apenas se les agrega un dato pasan a verse como cualquier cliente.
- Estrella automática: el cliente cuyo tema es la deuda (tipificación con "deuda", revisión de deuda con deuda o la palabra "deuda" en la observación, sin contar "sin deuda") queda como favorito, y así entra a la revisión automática de deuda. Si el ejecutivo le quita la estrella, no se vuelve a poner sola.

### 01-12-2026: ClaroGo! 2.44.1, llamar desde la lámina de agenda

- Cada lámina de la agenda tiene un botón naranja "Llamar ahora" con el ícono de Genesys, que sigue el mismo flujo del botón de Genesys de la fila (GoExt marca el número por la cola de salida). Todas las láminas siguen del mismo tamaño.

### 01-12-2026: ClaroGo! 2.44.0 y GoExt 1.65.0, llamar desde la planilla

- El botón de Genesys de cada fila ahora llama a ese número: copia el teléfono y GoExt trae Genesys al frente y hace los mismos pasos del ejecutivo (botón del teléfono "Iniciar llamada nueva", escribe 00, elige la cola COLA_CLARO_OUT_MOVIL_NO_CLIENTE_Q001, escribe el número y Enter dos veces). Si algún paso falla, avisa cuál y el número queda copiado para pegarlo a mano.
- La función anterior de ese botón (traer el teléfono desde Genesys a la fila) pasa a la ficha como "⬇ Traer teléfono desde Genesys".

### 01-12-2026: ClaroGo! 2.43.1, agenda con el aviso de siempre y láminas cuadradas en la planilla

- Se quitó la franja de láminas de abajo de la pantalla (tapaba los accesos). Vuelve el aviso flotante de siempre ("⏰ Llamar ahora" / "Hoy 14:30").
- Al hacer clic en el aviso se llega a la agenda de Mi Planilla, que ahora se ve como láminas cuadradas todas del mismo tamaño en cuadrícula: primero las vencidas (en neón rojo, la más reciente primero) y luego las de hoy (en amarillo) y las próximas. Cada lámina trae los mismos cuatro botones (Ver cliente, +15 min, Cambiar, ✓ Ya llamé) y un clic en ella lleva al cliente. Si son muchas, la agenda tiene su propio desplazamiento para no empujar demasiado la planilla.

### 01-12-2026: ClaroGo! 2.43.0, favoritos con deuda, láminas de agenda, ficha enfocada, botón de Formularios de Google y novedades

- Favoritos con deuda: cada cliente con estrella que tiene deuda se vuelve a revisar solo cada 30 minutos (uno a la vez, en segundo plano con GoExt y sin avisos mientras siga con deuda). Cuando aparece sin deuda: sonido, voz "Atención. Nombre Apellido, fila N, ya no tiene deuda", aviso y la fila en neón.
- Agenda: las llamadas vencidas (la más reciente a la izquierda, con neón rojo) y las de hoy aparecen abajo como láminas cuadradas con el resumen del cliente, con desplazamiento horizontal y el rótulo "AGENDA" en alerta. Un clic lleva directo a esa fila en Mi Planilla (en neón); "✓ Ya llamé" la marca como hecha. Reemplaza el panel de agenda de la planilla.
- Ficha más clara: al abrirla, los demás clientes se atenúan y el cliente sube hasta quedar justo debajo de los títulos.
- "Subir la venta al formulario" con el ícono morado de Formularios de Google, en la ficha y ahora también en el Script (cuando está vinculado a un cliente).
- Novedades: la primera vez del día que se abre el Inicio aparece un cuadrito con lo último que cambió; se desvanece solo.

### 01-12-2026: ClaroGo! 2.42.0, RememberGo! en Descargas

- Se agregó RememberGo! v1.x a Descargas (descargas/RememberGo.exe, compilado el 01-12-2026 desde Documents\apps\RememberGo): ventana pequeña para guardar los datos de acceso por etiqueta y copiarlos con un clic. Tarjeta con qué hace y cómo usarlo, igual que MuteReal. El aviso de Descargas del Inicio también lo menciona.

### 01-12-2026: ClaroGo! 2.41.0, se quita Black Friday

- Terminó la campaña (23 al 30 de noviembre de 2026): se quitó de todo ClaroGo! la pestaña y el botón de Inicio de Black Friday, la invitación del Inicio, la ventana al entrar a Stock, el catálogo, las láminas de Galería, las gráficas y el aviso al equipo, junto con las 33 fotos de ofertas/bf. Al pegar un equipo en la planilla ya no se marca "(Black Friday)". Si alguien abre el enlace antiguo de Black Friday, llega al Inicio.

### 26-11-2026: Actualizar horario ClaroGo, ventana para elegir el Excel siempre al frente

- Arreglo del .bat del horario: la ventana para elegir el Excel de turnos y los mensajes de resumen quedaban detrás de otras ventanas (por ejemplo, del navegador) y parecía que no pasaba nada. Ahora siempre aparecen al frente.

### 26-11-2026: ClaroGo! 2.40.0, horario que se actualiza desde el escritorio

- Nuevo "Actualizar horario ClaroGo" en el escritorio (herramientas/actualizar-horario.ps1 y su .bat): se elige el Excel de turnos, muestra el resumen (fechas y ejecutivos) y publica datos/horario.json con la sesión de GitHub del computador. Lee la fila de fechas, la columna "Ejecutivo" y los turnos ("10:00 a 19:00", "Sin turno" = libre); cualquier otra columna, como los grupos A, B, C y D, no se publica.
- Horario Ejecutivos lee ese archivo solo: cada navegador agrega los días del horario publicado una vez por publicación, por nombre, sin borrar los otros días. Reconoce al mismo ejecutivo aunque cambie una letra del apellido (por ejemplo Lazon y Lanzon).
- Arriba del horario se indica "Horario oficial publicado el …" con las fechas que trae.

### 26-11-2026: ClaroGo! 2.39.1, semanas del horario como botones

- En Horario Ejecutivos, el menú desplegable de semanas se reemplazó por botones: uno por semana ("23 nov al 29 nov"), la semana actual marcada con "★ Esta semana", las pasadas más tenues y la elegida en rojo. Brillo rojo al pasar el mouse.

### 26-11-2026: ClaroGo! 2.39.0, horario de diciembre

- Fuente: planilla "turnos diciembre.xlsx" enviada por Eduardo el 26-11-2026 (turnos del 01-12-2026 al 02-01-2027, 15 ejecutivos). No se incluyó la columna de grupos (A, B, C, D), que es solo para Eduardo.
- Horario Ejecutivos ya trae diciembre. En los navegadores que tenían un horario guardado se agregan solo los días de diciembre, una vez, sin tocar noviembre.
- "Sin turno" se muestra como día libre. Carla Daniela Gómez quedó con el mismo nombre de noviembre (en el Excel de diciembre dice "Lanzon") para no duplicarla.

### 26-11-2026: ClaroGo! 2.38.0, controles de Mi Planilla juntos, claros y fijos

- Los controles de Mi Planilla quedan juntos en una barra de dos filas: arriba las acciones y abajo la búsqueda y los filtros. En PC la barra y los títulos de las columnas quedan fijos arriba al bajar por la planilla (en celular se desplazan normal).
- "+ Fila vacía" pasa a ser un botón rojo grande "➕ Crear cliente nuevo"; al crearlo, la planilla sube a la primera fila. "Pegar desde Genesys" pasa a "Pegar cliente desde Genesys", y los demás botones tienen nombres más claros: "📊 Descargar Excel", "💾 Guardar clientes en archivo", "📂 Abrir clientes de un archivo", "📤 Con oferta enviada", "🗑 Ver borrados".
- Aspecto más premium: botones redondeados con brillo rojo corporativo al pasar el mouse.

### 26-11-2026: ClaroGo! 2.37.3, importar clientes siempre muestra lo importado

- Arreglo: al importar un cliente guardado con "💾 Guardar cliente en un archivo", si ese cliente estaba borrado en el otro computador quedaba borrado; ahora se recupera con los datos del archivo.
- Si el cliente ya estaba igual o más nuevo, ahora lo dice claramente ("ya estaba en tu planilla") en vez de "0 nuevos y 0 actualizados".
- Después de importar se quitan los filtros (período, búsqueda, tipificación) y el cliente importado queda iluminado y a la vista, aunque sea de otro día.

### 26-11-2026: ClaroGo! 2.37.2, más contraste alrededor de los clientes

- En la vista mediana, el fondo que rodea las cápsulas de los clientes pasa a un gris azulado medio con degradado, borde y sombra interior, para que no se pierda con el fondo de la página y las cápsulas resalten. Los títulos de las columnas quedan en un tono más oscuro.

### 26-11-2026: ClaroGo! 2.37.1, cliente abierto con zona premium y despliegue suave

- Al abrir la ficha o la observación de un cliente, toda su zona (la fila y lo que se despliega) toma un mismo tono azul perla con un borde azul continuo, para que se vea que es el mismo cliente.
- El despliegue ahora es lento y suave (alrededor de un segundo): la zona baja deslizándose desde la cápsula y el contenido aparece un poco después. Antes era brusco.

### 26-11-2026: ClaroGo! 2.37.0, planilla a todo el ancho, correo y observación desplegable

- Arreglo: en la vista mediana la planilla quedaba cargada a la izquierda con espacio vacío a la derecha (los separadores entre clientes declaraban más columnas de las que hay). Ahora usa todo el ancho, con filas un poco más altas y letra más grande.
- El correo del cliente se ve y se edita en la planilla, debajo de la dirección (columna "Dirección / Correo").
- Observación desplegable: al hacer clic en la observación, la cápsula del cliente se estira hacia abajo con un espacio grande para escribir libremente. Apenas se escribe algo nuevo se agrega sola la línea "📅 día-mes-año hora:minuto", y arriba se muestra cuál será. Enter hace línea nueva; "✓ Listo", Esc o un clic afuera la cierran. Se guarda mientras se escribe.

### 26-11-2026: ClaroGo! 2.36.0, Mi Planilla en vista mediana con cápsulas por cliente

- Nueva vista mediana, por defecto: cada cliente es una cápsula con puntas redondeadas, separada de la siguiente, con colores intercalados (blanco y celeste suave) sobre un fondo gris, filas más altas y letra más grande. La tipificación se ve como color en el número de la izquierda.
- El botón de la ficha ahora es "Ver ficha" con una flechita que se mueve hacia abajo. Al abrirla, la misma cápsula se estira hacia abajo con una animación suave y muestra todos los datos del cliente; al estar abierta la flecha gira y dice "Cerrar".
- Botón "☰ Vista compacta" para volver a una sola línea por cliente, como antes. Cada navegador recuerda la vista elegida (también después de "Limpiar caché").

### 26-11-2026: ClaroGo! 2.35.0, Black Friday se copia directo a la planilla

- En cada equipo de Black Friday el botón principal es "📋 Copiar": copia de inmediato, sin abrir otra ventana, con el mismo formato del botón Copiar del Stock (SKU, marca, modelo, pie, cuotas, total y stock) más la marca "BLACK FRIDAY" y el ahorro. Toma el SKU y el modelo del color con más unidades del stock publicado.
- En Mi Planilla, "Pegar equipo del Stock" lo reconoce y llena los casilleros solo; el equipo queda indicado como "(Black Friday)".
- Se reemplazó el botón "📋 Texto", que copiaba un texto que la planilla no reconocía. La lámina sigue disponible en "📸 Lámina".

### 25-11-2026: ClaroGo! 2.34.0 y GoExt 1.64.0, cada oferta enviada queda en Mi Planilla

- Cada vez que se envía la oferta por WhatsApp desde GoExt, queda registrada sí o sí en Mi Planilla: si el cliente ya tiene fila (mismo teléfono), se agrega a su observación "📤 fecha hora Oferta enviada por WhatsApp: plan"; si no, se crea la fila con los datos de la llamada (teléfono, nombre, RUT y comentario).
- Funciona en segundo plano: GoExt guarda el envío en una cola y lo entrega a ClaroGo! apenas está abierto, en cualquier sección y sin cambiar de pestaña. Si ClaroGo! está cerrado, se anota al abrirlo. Un mismo envío nunca se anota dos veces.
- Mi Planilla tiene un filtro nuevo "📤 Solo con oferta enviada" para llamar a todos los clientes a los que se les mandó la información.
- En GoExt, el botón "Volver a llamar (le interesa)" vuelve a llamarse "Se envía info por WhatsApp" (mismo cruce: Genesys "Volver a llamar (cliente no acepta, pero le interesa)" y formulario "SE ENVIA INFO POR WSP").

### 25-11-2026: GoExt 1.63.0, todos los códigos de Genesys como botones y ventana sin scroll

- Fuente: códigos de conclusión de Genesys enviados por Eduardo el 25-11-2026 y opciones del formulario de no venta leídas desde el formulario publicado.
- La ventana de GoExt tiene 31 botones de tipificación: los 26 códigos de Genesys y los 5 motivos que solo existen en el formulario (cliente ofensivo, sin stock, extranjero sin documentación, número no activo y otro). El cruce va en ambas direcciones: cada botón marca su código en Genesys y llena el formulario con su motivo.
- Los motivos de cliente evaluado (deuda > $14.000, deuda en Claro, deuda operador actual, no aprueba validación facial, ya es cliente) llenan la parte "cliente evaluado" del formulario con RUT, número, una línea y compañía donante. Buzón de voz, agendado y desconfía de la llamada van como "otro" con su texto. Los cuatro botones de venta solo marcan Genesys (la venta va en Ingreso de Venta).
- La compañía de "Conforme con su compañía" y "Paga menos" la toma GoExt de la llamada; ya no se pregunta.
- Ventana compacta: todo cabe sin barras de desplazamiento, ni vertical ni horizontal. Las opciones (enviar solo, avisar al enviar, avisar si corta) van en una sola línea.

### 25-11-2026: GoExt 1.62.0 (ClaroGo! 2.33.0), tipificar con un solo clic

- En GoExt, tocar el botón del motivo tipifica de inmediato: llena el formulario de no venta y marca en Genesys el código de conclusión que calza con ese motivo. Se quitaron el menú desplegable de Genesys y el botón rojo de abajo. Solo "Otro" pide escribir el motivo y confirmar; "Conforme con su compañía" y "Paga menos" toman la compañía de la llamada y, si no viene, la piden con botones.
- Segundo plano (archivo nuevo conclusion.js): el código pedido queda guardado y GoExt lo vuelve a marcar si el recuadro "Códigos de conclusión" aparece después o queda sin código, así la llamada se cierra con ese código aunque se acabe el tiempo. Nunca presiona "Listo" ni envía nada, y si el ejecutivo cambia el código a mano, se respeta. El pedido deja de valer al entrar otra llamada o a los 30 minutos.
- Calce nuevo para dos motivos que no tenían código: "Extranjero sin documentación" → Rechazo/Cliente con Serie No Vigente y "Número no activo" → Rechazo/No es el titular de la linea (pedir referido). "Otro" no marca código en Genesys.
- Más contraste en la ventana de GoExt: marco oscuro, fondo gris, paneles blancos con sombra y botones de motivo con borde y sombra.
- Pendiente: la guía en video todavía muestra el botón antiguo "Abrir el registro de no venta".

### 25-11-2026: ClaroGo! 2.32.1, tarjetas de Black Friday que se distinguen del fondo

- Las tarjetas de cada equipo en Black Friday (sección y ventana de Stock) eran casi del mismo negro que el fondo y se perdían. Ahora tienen un fondo más claro, borde dorado, sombra y la zona de la foto más iluminada.

### 25-11-2026: ClaroGo! 2.32.0 y GoExt 1.61.0, códigos de conclusión al día con Genesys

- Fuente: lista de códigos de conclusión de Genesys enviada por Eduardo el 25-11-2026 (26 códigos).
- Genesys agregó "Venta con excepción" y cambió "Venta Referido Outbound" por "Venta Referido Base". Se actualizaron GoExt y la tipificación de Mi Planilla: las dos listas quedan idénticas a Genesys, letra por letra. No se quitó ningún código; las filas ya tipificadas con el nombre antiguo se conservan tal cual.
- "Venta con excepción" y "Venta Referido Base" cuentan como venta (fila verde).

### 25-11-2026: ClaroGo! 2.31.3, el Inicio parte en modo claro

- El modo claro (el de más contraste) queda por defecto. Quien haya elegido el modo oscuro con el botón 🌙 lo mantiene.

### 25-11-2026: ClaroGo! 2.31.2, Limpiar caché ya no borra el nombre del ejecutivo

- Arreglo: "Limpiar caché" borraba el nombre, el teléfono, el mensaje y la firma de cada ejecutivo, y por eso el aviso de nombre volvía a salir. Ahora se conservan, junto con la planilla, la clave de GitHub, el modo administrador, el modo oscuro o claro y los sonidos. Probado en el navegador: lo demás se sigue borrando.
- El navegador donde se publica el stock (tiene guardada la clave de GitHub) se reconoce como el del autor y no muestra el aviso.

### 25-11-2026: ClaroGo! 2.31.1, el aviso de nombre ya no le sale al autor

- El nombre del ejemplo es el de Eduardo Pérez, por eso el aviso le salía a él. Ahora, si alguien guarda "Mi mensaje" con ese nombre, ClaroGo! pregunta "¿Tú eres Eduardo Pérez?". Si acepta, ese navegador no vuelve a mostrar el aviso ni la voz.
- La voz del aviso en Inicio ahora suena una sola vez por sesión del navegador (antes, cada 2 minutos).

### 25-11-2026: ClaroGo! 2.31.0, modo oscuro y modo claro en el Inicio

- Nuevo botón en el Inicio (al lado de "Mi mensaje") para elegir entre modo oscuro (el de siempre, por defecto) y modo claro. Cada navegador recuerda lo que eligió. En celular el botón se ve solo con el ícono ☀️ o 🌙.
- El modo claro ahora tiene más contraste que la portada blanca anterior: fondo gris perla con brillo rojo suave, botones blancos con borde y sombra marcados, íconos rojos, textos oscuros y títulos en rojo.

### 25-11-2026: ClaroGo! 2.30.0, Inicio premium y aviso solo por el nombre

- El Inicio en PC deja de ser blanco: fondo oscuro con brillo rojo, botones tipo vidrio con íconos rojos, textos blancos de alto contraste, enlaces de abajo en recuadros oscuros y pie oscuro. En celular se usa el mismo estilo.
- El aviso con el dedito ahora depende solo del nombre: apenas el ejecutivo cambia su nombre y guarda, el aviso no vuelve a aparecer (aunque no cambie el teléfono).

### 25-11-2026: ClaroGo! 2.29.2 y GoExt 1.60.1, RUT sin ceros a la izquierda

- Arreglo: en las bases que traen RUT, Genesys lo entrega con dos ceros a la izquierda (0012345678-9) y GoExt lo pasaba así a Mi Planilla. Ahora los ceros a la izquierda se quitan siempre: al llegar desde GoExt, al crear cualquier fila y en la ventana de GoExt.
- Las filas que ya habían quedado con ceros se limpian solas al abrir ClaroGo!.

### 25-11-2026: ClaroGo! 2.29.1, Inicio sin botones cortados

- Arreglo: desde que se agregó Black Friday había 13 botones y en pantallas bajas de PC se armaba una cuarta fila que aplastaba los botones y cortaba sus nombres (por ejemplo "Black Friday"). En PC ahora van 5 columnas y, en pantallas bajas, el ícono va al lado del nombre. En celular los íconos son un poco más chicos para que los nombres de dos líneas se lean completos.
- El aviso de nombre y teléfono ahora es amarillo, del mismo alto que la barra de Descargas y va en su lugar (Descargas vuelve cuando el ejecutivo guarda sus datos). En celular es más corto y se esconde la línea del truco mientras está el aviso.

### 25-11-2026: ClaroGo! 2.29.0, aviso para que cada ejecutivo ponga su nombre y su teléfono

- En Inicio aparece un aviso rojo con un dedito si el ejecutivo todavía tiene el nombre o el teléfono de ejemplo. El botón de arriba cambia a "👉 Pon aquí TU nombre y TU teléfono" en amarillo y late. No se muestra en el equipo administrador.
- Aviso de voz en español (voz chilena de Edge si está, si no la voz en español del navegador): al tocar la página en Inicio (máximo una vez cada 2 minutos), al abrir la ventana, al cerrarla sin guardar y al guardar.
- La ventana "Mi nombre y mi mensaje" es más compacta: la vista previa es pequeña y se desliza, y la barra con el botón 💾 Guardar queda siempre fija abajo, con un dedito "No olvides guardar" cuando hay cambios sin guardar.

### 25-11-2026: ClaroGo! 2.28.1, los filtros de Black Friday a la vista apenas se entra

- Arreglo: en la sección Black Friday, el título negro se corría hacia abajo y tapaba los filtros. Ahora el título queda fijo en su lugar y los filtros se ven apenas se entra.
- Los filtros quedan ordenados como en el Stock: el buscador grande, los menús de marca, pie y orden, y "Solo con stock" en una fila. Abajo van "Filtro rápido (Pie $0 + stock)" y "Limpiar".

### 25-11-2026: ClaroGo! 2.28.0, invitación a Black Friday en el Inicio

- Al entrar al Inicio aparece una ventana negra y dorada con tres equipos, "NUEVO EN ClaroGo!", BLACK FRIDAY y lo que trae la sección. Tiene dos botones: "Ver las ofertas ›", que lleva a la sección, y "Ahora no".
- Sale una vez por sesión del navegador y solo durante la campaña (23 al 30 de noviembre). No aparece si ya hay otra ventana abierta.
- "📣 Avisar al equipo" ahora solo se ve en el equipo administrador (el de Eduardo), igual que "Actualizar stock".
- Arreglo: la letra de los botones de Black Friday no tomaba el grosor indicado (la regla de fuente estaba mal escrita).

### 25-11-2026: ClaroGo! 2.27.2, arreglo visual en la gráfica de aviso

- Se quitó una línea que cruzaba el fondo a la altura del recuadro de abajo. El degradado oscuro ahora cubre toda la imagen.

### 25-11-2026: ClaroGo! 2.27.1, la gráfica de aviso no lleva enlace

- Pedido de Eduardo: en una imagen no se puede hacer clic, así que la gráfica "Avisar al equipo" ya no muestra el enlace. Ahora dice "Entra a ClaroGo! y busca la pestaña BLACK FRIDAY".
- El enlace va solo en el mensaje ("💬 Copiar mensaje con enlace" o "🔗 Copiar enlace"), que se pega junto a la imagen en el grupo.

### 25-11-2026: ClaroGo! 2.27.0, sección Black Friday con enlace directo y aviso para el equipo

- **Sección propia:** el enlace directo es https://cotizadora.github.io/clarogo/#blackfriday.
  - Tiene pestaña en el menú y en el inicio solo del 23 al 30 de noviembre.
  - Muestra el mismo catálogo de la ventana de Stock (un solo catálogo que se muestra en ambos lugares) y carga el stock sola si se entra directo por el enlace.
  - Terminada la campaña, el enlace muestra "La campaña Black Friday ya terminó".
- **"📣 Avisar al equipo":** gráfica cuadrada de 1080 × 1080, animada, con "NUEVO EN ClaroGo!", tres equipos de fondo, lo que trae la sección y el enlace. Botones para copiar la imagen, copiar un mensaje con el enlace para el grupo de WhatsApp, copiar solo el enlace y descargar.

### 25-11-2026: ClaroGo! 2.26.0, Black Friday (23 al 30 de noviembre de 2026)

- **Fuente de precios:** "Oferta Black Friday 2026.xlsx" (hoja Resumen), entregado por Eduardo el 25-11-2026. Son 41 ofertas, vigentes del 23-11-2026 al 30-11-2026.
  - Precio de portabilidad: columnas **REB** (pie, 18 cuotas y total), confirmado por Eduardo.
  - "Antes": columnas **PEB** (el precio normal de hoy). El ahorro es PEB total menos REB total.
  - También se muestra el **precio referencia**.
- **Fotos oficiales:** la imagen principal (vista frontal) de cada equipo en tienda.clarochile.cl, convertida a WebP de 585 × 750 con fondo transparente, en `ofertas/bf/`. Son 33 fotos y pesan 0,72 MB en total. H400 Lite y Magic 7 Pro no están en el sitio de Claro: quedan sin foto, con un recuadro "Imagen no disponible".
- **Stock de Equipos:**
  - Banner negro "BLACK FRIDAY" y una ventana que se abre sola al entrar a Stock, una vez por sesión del navegador.
  - Tiene la misma interfaz del stock: buscador, marca, pie, "Solo con stock", "Filtro rápido (Pie $0 + stock)", "Limpiar" y orden (mayor ahorro, menor cuota, menor pie, menor total, marca).
  - Las unidades se cruzan con el stock publicado, sumando todos los colores: en verde con más de 60 unidades y en rojo si no pasa por el Front.
- **Láminas de 1080 × 1350 por oferta**, estilo campaña: negro, dorado y rojo, foto oficial, sello "Ahorras", 18 cuotas, pie, total y "antes". Se copian o descargan para WhatsApp, y también se pueden copiar como texto.
- **Galería:** muestra todas las láminas de Black Friday al comienzo mientras dure la campaña.
- **Gráfica cuadrada negra de 1080 × 1080**, animada. Lleva de fondo el iPhone 17 Pro y las 4 ofertas con más ahorro, solo entre equipos con más de 60 unidades en stock.
- Después del 30-11-2026, el banner, la ventana y las láminas dejan de mostrarse solos.

### 25-11-2026: ClaroGo! 2.25.0, gráfica "Stock actualizado" para WhatsApp

- Al publicar el stock aparece sola una gráfica cuadrada para compartir por WhatsApp. Funciona desde el acceso "Actualizar stock ClaroGo" del escritorio, que abre ClaroGo! con `?stocklisto`, y desde "Publicar para todos" en el portal.
- Qué muestra: un teléfono con la lista del stock, un visto bueno verde, un calendario de fondo con el día marcado y "STOCK ACTUALIZADO". También la fecha, la hora de publicación y los números reales: equipos con stock y cuántos pasan por el Front (más de 60 unidades).
- Entra con animación (el teléfono sube, el visto bueno aparece con destellos, los textos entran en orden). La imagen que se copia es plana, de 1080 × 1080 en PNG.
- Botones: "Copiar imagen para WhatsApp", "Descargar" y "Ver animación". En el equipo administrador hay un botón en Stock para volver a abrirla.
- Se actualizó `herramientas/actualizar-stock.ps1` y su copia en `Documentos\CLARO\ClaroGo\actualizar-stock.ps1`, que es la que usa el acceso del escritorio.

### 25-11-2026: GoExt 1.60.0 y ClaroGo! 2.24.3, sin el aviso de Windows de llamada entrante

- Se quitó el aviso de Windows "📞 ENTRÓ UNA LLAMADA". Eduardo lo encontró innecesario: el aviso verde "LLAMADA ENTRANTE" y el salto inmediato a Genesys bastan.
- Todo lo demás sigue igual: al entrar la llamada, Genesys pasa al frente maximizado en menos de 1 segundo.

### 24-11-2026: GoExt 1.59.0 y ClaroGo! 2.24.2, la llamada entrante se detecta al tiro

- Antes GoExt revisaba Genesys cada 2,5 segundos, y si los datos de la llamada venían dentro de componentes encapsulados, solo cada 10 segundos. Ahora reacciona apenas cambia la pantalla de Genesys y además revisa cada 0,7 segundos.
- Medido en el navegador de prueba: Genesys pasa al frente en menos de 1 segundo (0,6 s con los datos a la vista y 0,8 s con los datos encapsulados).
- Al detectar la llamada, primero se trae Genesys al frente y después se guarda el resto.

### 24-11-2026: GoExt 1.58.0 y ClaroGo! 2.24.1, la llamada entrante lleva a Genesys

- Cuando entra una llamada, GoExt pone al frente la pestaña de Genesys, restaura la ventana si estaba minimizada y la maximiza. Dentro de Genesys aparece un aviso verde "LLAMADA ENTRANTE".
- Si el ejecutivo estaba en otro programa, Windows a veces no deja que el navegador se ponga encima. Por eso aparece además un aviso de Windows, "📞 ENTRÓ UNA LLAMADA", que no se va solo; al hacerle clic, Genesys queda al frente y maximizado. Si estaba en el mismo navegador, solo cambia a Genesys, sin el aviso de Windows.
- GoExt no abre ventanas nuevas: usa la pestaña de Genesys que ya está abierta.

### 24-11-2026: ClaroGo! 2.24.0, la guía cubre todo ClaroGo! (menos Horario)

- Cuatro capítulos nuevos, con capturas reales tomadas hoy:
  - 6. Ofertas: Planes Libres, Copiar lámina y texto, los 3 planes en una imagen, la calculadora multilínea, Persona Mayor y PNG con la validación en el SII.
  - 7. Mi Planilla, agenda y WhatsApp: los botones de la planilla, dónde guardarla, los botones de cada fila, favoritos, tipificación, agendar, la lista de llamadas agendadas y el aviso, y el envío por WhatsApp.
  - 8. Script de Cierre e Ingreso de Venta: el script vinculado a la fila, el guion que se arma solo y el formulario lleno desde la planilla.
  - 9. Preguntas y Respuestas, y Excepciones de Boletas.
- La guía queda en 97 pasos y 9 capítulos. Se usó una fila de prueba con el número 912345678, sin datos de clientes.

### 24-11-2026: ClaroGo! 2.23.0, la guía suma el Stock y control de velocidad

- Nuevo capítulo "5. Stock de Equipos" (23 pasos con capturas reales del stock publicado hoy):
  - La fecha de actualización y la regla de más de 60 unidades (verde y rojo).
  - La búsqueda, los filtros de marca, pie y "Solo con stock".
  - Filtro rápido, Limpiar, copiar el SKU con un clic y ordenar por columna.
  - Copiar lista filtrada, el botón Copiar de cada equipo y Mostrar todos.
  - Cómo pegar el equipo en la ficha con "Pegar equipo del Stock".
- La guía queda en 55 pasos y 5 capítulos.
- Selector de velocidad: 0,75×, 1×, 1,25×, 1,5×, 1,75× y 2×. Acelera la voz, el zoom, el mouse y las pausas. Se recuerda en el navegador.

### 24-11-2026: ClaroGo! 2.22.1, la guía pasa a Tutoriales

- La guía animada ya no es una pestaña aparte: es la primera tarjeta de Tutoriales ("Guía completa: ClaroGo! y GoExt paso a paso") y se abre en pantalla completa.
- La voz dice "Claro Gou" y "GouEx". Los subtítulos siguen escritos como ClaroGo! y GoExt.
- Enlace directo: https://cotizadora.github.io/clarogo/tutoriales/guia/

### 24-11-2026: ClaroGo! 2.22.0, pestaña Tutorial con guía animada

- Nueva pestaña "Tutorial": se abre en pantalla completa con una guía de 32 pasos. Tiene capturas reales, zoom, mouse animado, subtítulos y voz en español. En Edge usa la voz natural de Chile.
- Capítulos: instalar GoExt (instalador o .zip, en Edge o Chrome), atender una llamada con GoExt, nombre, dirección y deuda que se llenan solos, y la ficha del cliente.
- Las capturas se tomaron de ClaroGo!, GoExt 1.57.0, la página de instalación, las extensiones de Edge y el portal de pago de WOM. La llamada es simulada con un número de prueba. El RUT, la cuenta y los datos del cliente aparecen difuminados. El RUT no está guardado en ningún archivo.
- Falta una captura real del Rutificador: bloquea al navegador automático, así que esa parte se explica sobre la planilla.
- Archivos: `tutoriales/guia/index.html` y sus capturas en `tutoriales/guia/`.

### 24-11-2026: ClaroGo! 2.21.1, formulario de no venta en Enlaces

- En Enlaces, Gestión Operativa, se agregó "Formulario No Venta", para los ejecutivos que tipifican sin la extensión GoExt.

### 24-11-2026: ClaroGo! 2.21.0 y GoExt 1.57.0, deuda en segundo plano al escribir el RUT

- RUT en Mi Planilla: se borran los puntos y espacios al escribir. El guion queda solo si el ejecutivo lo pone. Basta con presionar Enter, hacer clic afuera o pasar a otra celda.
- Con el RUT listo, nombre, dirección y deuda se buscan solos en segundo plano. La deuda se revisa en una pestaña de atrás (GoExt 1.57.0) y el ejecutivo no sale de la planilla. El botón de la fila dice "Revisando…" y el resultado queda en la fila y en Observación, con la fila en neón. Si la fila no tiene compañía, se pide elegirla y al elegirla se revisa sola. Si en 2 minutos no hay resultado, se avisa que se use el botón "Revisar".
- Ficha: el teléfono de contacto es por defecto el mismo número de la fila (el número por el que se llegó al cliente). Si el ejecutivo escribe otro, se respeta.
- Ficha: Observaciones crece para mostrar todos los comentarios. Si son muchos, se desliza dentro del cuadro o se agranda arrastrando la esquina.
- Ficha: botones con nombres más claros ("Ir al Script de Cierre con este cliente", "Subir la venta al formulario", "Copiar datos del cliente para WhatsApp", "Guardar cliente en un archivo", "Cerrar esta ficha").

### 24-11-2026: GoExt 1.56.0, la deuda se lee desde "Total a pagar"

- Probado en WOM con un RUT con deuda que dio Eduardo: WOM muestra una tabla con cada cuenta y "Total a pagar", y GoExt lo lee como "tiene deuda".
- Si la página tiene una línea de total ("Total a pagar", "Total deuda", "Deuda total"), GoExt toma ese monto primero. Antes tomaba el primer monto de la tabla, que con varias cuentas no es el total. Vale para todas las compañías.

### 24-11-2026: GoExt 1.55.0, revisión de deuda en WOM arreglada

- Después de consultar, WOM lleva a otra página, pagofacilwom.cl (no es wom.cl), y GoExt no tenía permiso para leerla. Ahora sí. Probado con el RUT de prueba 11.111.111-1 (con autorización de Eduardo): WOM muestra "De este lado no tienes deudas" y GoExt lo lee como sin deuda.
- El texto de WOM cuando sí hay deuda no se pudo ver (el RUT de prueba no tiene deuda). Si no lo lee, sale el aviso "GoExt no pudo leer el resultado".

### 24-11-2026: ClaroGo! 2.20.1 y GoExt 1.54.0, "sin deuda" también queda en Observación

- Cada revisión de deuda queda anotada en Observación con su fecha y hora, también cuando no hay deuda ("✅ Deuda revisada en Entel: sin deuda").
- Si GoExt ya salió del formulario del portal y en 30 segundos no logra leer el resultado, muestra un aviso: "GoExt no pudo leer el resultado de… Revísalo en pantalla", en vez de quedar en silencio.
- Según Eduardo, la revisión funciona en Entel, Claro y Movistar. WOM sigue pendiente: falta saber a qué página lleva WOM después de consultar.

### 24-11-2026: ClaroGo! 2.20.0 y GoExt 1.53.0, fila en neón y estrella de favorito con destellos

- Después de revisar la deuda, GoExt muestra el aviso y vuelve sola a la pestaña de ClaroGo! (3 segundos si hay deuda, 2 si no). Mi Planilla lleva a la fila revisada y la deja en neón celeste hasta el primer clic (o 30 segundos).
- "Ver fila" de un agendado también deja la fila en neón y la centra en la pantalla.
- La estrella de favorito es más grande y más fácil de presionar. Al marcar un cliente como favorito salen estrellas doradas destellando por toda la pantalla (no se muestran si Windows tiene las animaciones reducidas).

### 24-11-2026: GoExt 1.52.0 y ClaroGo! 2.19.1, actualización guiada para quienes usan el .zip

- La página de actualización sigue intentando primero el actualizador del escritorio (instalador .bat), igual que antes. Si en 10 segundos no responde, o si ese PC ya se actualizó antes con el .zip, muestra una guía: el botón "Descargar GoExt" baja goext.zip a Descargas (siempre con el mismo nombre, reemplazando el anterior) y abre la carpeta con el archivo marcado; luego Extraer todo → Extraer → Reemplazar. La página espera hasta 15 minutos y activa la versión nueva sola.
- GoExt pide el permiso "downloads" para eso.
- Se probó que una extensión no puede reemplazar sus propios archivos: Edge marca como peligrosos los .js descargados por una extensión. Por eso la extracción del .zip la sigue haciendo el ejecutivo.
- Sección Descargas: nuevo texto de "Para actualizar" del .zip.
- Quienes tengan una versión anterior a la 1.52.0 instalada con el .zip deben actualizar esta vez a mano.

### 24-11-2026: ClaroGo! 2.19.0 y GoExt 1.51.0, deuda anotada en Observación y arreglo de Claro y WOM

- Cuando GoExt detecta deuda, Mi Planilla agrega al tiro en Observación una línea con la fecha y hora de la revisión, por ejemplo "⚠️ Deuda revisada en WOM: tiene deuda de $25.990". Una sola vez por revisión. Sin deuda no se anota nada.
- Claro (Cloudflare) y WOM (reCAPTCHA) tienen una verificación de seguridad que habilita el botón sola. GoExt antes forzaba el botón antes de que terminara y el portal rechazaba la consulta. Ahora escribe el RUT, espera hasta 3 minutos a que el portal habilite el botón (si aparece una casilla, la marca el ejecutivo) y recién ahí lo presiona. Entel y Movistar siguen igual.

### 24-11-2026: ClaroGo! 2.18.1, botones de la planilla otra vez en una sola fila

- Los botones de cada fila (WhatsApp, Genesys, Copiar, Ficha, RUTIFICADOR, Script y Borrar) vuelven a ir en una sola fila con su texto, como antes. En dos filas no se entendía qué hacía cada uno.
- Dirección y Observación se reparten en partes iguales el espacio que queda.

### 24-11-2026: ClaroGo! 2.18.0, Mi Planilla ordenada en dos líneas

- Cada fila usa dos líneas para que todo calce sin apretarse: Fecha con Hora abajo, Nombre con los nombres arriba y los apellidos abajo, Dirección en dos líneas, Teléfono con Compañía abajo y Tipificación con Plan abajo. Los títulos de la tabla muestran las dos etiquetas.
- Los botones de cada fila van en dos filas (WhatsApp, Genesys, Copiar y Ficha arriba; RUTIFICADOR, Script y Borrar abajo), sin quitar ningún texto.
- La columna "Notas" ahora se llama "Observación" y se ve en dos líneas con el espacio que quedó libre.
- Los anchos de columna que se habían arrastrado con el diseño anterior se reinician (se guardan con otro nombre).

### 24-11-2026: ClaroGo! 2.17.1, hora debajo de la fecha en Mi Planilla

- La hora va en la segunda línea de la celda Fecha (se puede editar ahí mismo) y la columna Hora ya no se muestra. Su espacio queda para Notas en todos los tamaños de pantalla.

### 24-11-2026: ClaroGo! 2.17.0, notas siempre a la vista en Mi Planilla

- La columna Notas ya no se oculta en pantallas de hasta 1500 px (por ejemplo 1366 px). Para darle espacio, Dirección quedó en 70 px y se achicaron un poco Nombre, Fecha, RUT, Teléfono, Compañía, Tipificación, Plan y Agendar. En pantallas grandes, Dirección pasó de 260 a 170 px.
- La celda de Notas muestra solo el texto de los comentarios, separados por " · ". Las líneas de fecha y hora siguen guardadas y se ven al pasar el mouse o al abrir el editor.

### 24-11-2026: GoExt 1.50.0, aviso de tipificación más corto

- El aviso "¡Tipificado por GoExt correctamente!" dura la mitad (antes unos 3 segundos antes de desvanecerse, ahora 1,6) y la vuelta a Genesys ocurre a la mitad del tiempo (2,2 segundos en vez de 4,4). Lo mismo para el aviso de venta enviada y la notificación de respaldo.

### 24-11-2026: GoExt 1.49.0, no venta siempre con "NO" marcado

- En el formulario de no venta, GoExt hace clic directamente en "No" de "CLIENTE EVALUADO" (primera hoja) y en "NO" de "CLIENTE NO EVALUADO" (segunda hoja) cuando están sin marcar. Antes dependía solo de la dirección del formulario y Google a veces no lo aplicaba en la segunda hoja.

### 24-11-2026: GoExt 1.48.0, actualización obligatoria con aviso elegante

- Caso: algunos ejecutivos no actualizaban con el botón amarillo.
- Si hay una versión nueva (descargada o en internet), al abrir la ventanita aparece un aviso al centro que la tapa: ícono G!, "Hay una versión nueva de GoExt", flecha amarilla animada y el botón amarillo "Actualizar ahora".
- Se puede postergar 10 minutos, solo 2 veces por versión (para no trabar una llamada en curso). Después ya no se puede seguir sin actualizar.
- Voz suave y corta (voz natural en español de Windows/Edge, de preferencia de Chile, volumen 70 %): "Hay una nueva versión de GoExt. Actualízala con el botón amarillo." Suena como máximo una vez cada 2 horas por versión.

### 24-11-2026: GoExt 1.47.0, el neón va en el botón "Listo" de Genesys

- Captura de Eduardo: en "Códigos de conclusión" de Genesys el botón para terminar se llama **"Listo"**, no "Enviar". GoExt solo buscaba "Enviar" y por eso el neón no aparecía. Ahora reconoce "Listo" (y también "Enviar", "Done" y "Submit").

### 24-11-2026: GoExt 1.46.0, neón en Enviar de Genesys hasta que lo presionen

- Al volver a Genesys después del registro de no venta, el neón del botón Enviar ya no se apaga a los 2 minutos: queda encendido hasta que el ejecutivo presiona Enviar. Cada medio segundo GoExt revisa el botón y, si Genesys lo redibujó, le vuelve a poner el brillo. También se apaga si el recuadro de tipificación se cierra (Genesys ya registró el envío) o si el botón no aparece en 3 minutos.

### 24-11-2026: ClaroGo! v2.16.1, calce de tipificaciones con Genesys

- Regla de Eduardo: **nunca se elimina ninguna tipificación**. Se mantienen las 12 de Mi Planilla y los 25 códigos de Genesys.
- Calce aprobado (`TIPIF_EQUIV`): Venta → Venta Outbound; Volver a llamar → Volver a llamar (cliente no acepta, pero le interesa); Pendiente validación, volver a llamar → Agendado / Pre-Cierre; Buzón de voz y No contesta → Buzón de Voz; Mudo o corta llamada → Mudo / Sin Audio; No interesado → Rechazo/Conformidad con su compañía actual; No molestar → Cliente no desea que lo vuelvan a llamar (No Molestar); Ya es cliente Claro → YA ES CLIENTE; Rechazo de evaluación → No Venta / Deuda > $14.000; Número equivocado → Rechazo/No es el titular de la linea; Otro sin código.
- En los menús, cada tipificación de la planilla muestra su código de Genesys al lado (se guarda la misma tipificación de siempre). Al filtrar por un código de Genesys también aparecen las filas con su equivalente de la planilla.

### 24-11-2026: GoExt 1.45.0, una sola pestaña del formulario de no venta

- Caso: seguían abriéndose pestañas nuevas del registro de no venta. Con sesión de Google iniciada, el formulario queda en `docs.google.com/forms/u/0/d/e/...` (con /u/0/ o /u/1/) y GoExt solo buscaba `docs.google.com/forms/d/e/...`, así que no reconocía la pestaña ya abierta.
- Ahora GoExt busca la pestaña por el código del formulario en cualquier forma de la dirección y la reutiliza. Lo mismo para el formulario de venta, el aviso al enviar y el script que trabaja dentro del formulario (manifiesto con los patrones `/forms/u/*/d/e/...`).

### 24-11-2026: ClaroGo! v2.16.0, códigos de Genesys en la planilla

- El menú de tipificación de Mi Planilla (y el filtro de arriba) suma el grupo "Códigos de Genesys" con los 25 códigos de conclusión tal como aparecen en Genesys (lista enviada por Eduardo). Se mantienen las 12 tipificaciones propias de la planilla; los valores ya guardados no cambian. GoExt ya tenía los 25 códigos.
- Los códigos de venta de Genesys (Venta Outbound, Venta + Equipo Outbound, Venta Referido Outbound) cuentan como venta (fila verde, primeros en Ingreso de Venta). "Rechazo/…", "No Venta/…", "No Molestar" y "YA ES CLIENTE" van en rojo. "Agendado / Pre-Cierre" y "Volver a llamar (…)" abren la agenda, como "Volver a llamar".

### 20-11-2026: ClaroGo! v2.15.1, volver a la planilla desde el Script

- El aviso de arriba del Script trae siempre el botón rojo "← Volver a Mi Planilla". Sin cliente vinculado lleva a la planilla; con cliente vinculado abre su ficha (antes solo existía "Ver en la planilla" con cliente vinculado).

### 20-11-2026: ClaroGo! v2.15.0, comentarios con fecha y Script con módulos

- **Comentarios con fecha y hora:** todo comentario nuevo lleva antes una línea "📅 DD-MM-AAAA HH:MM" con el momento en que se escribió: columna Notas (editor ampliado), Observaciones de la ficha, botones de observación rápida, "Oferta enviada por WhatsApp" y el comentario que llega desde GoExt. Si se corrige algo en medio de un comentario, se respeta tal cual.
- **Retroactivo:** los comentarios guardados sin fecha reciben la fecha y hora del registro del cliente; cada "Oferta enviada por WhatsApp ... a las HH:MM" queda en su propia línea con esa hora. Se aplica al abrir la planilla, al importar y al combinar con el archivo.
- **Script de Cierre:** "Datos de la venta" usa los mismos módulos, orden y colores que la ficha de Mi Planilla: Cliente (azul), Venta (verde, con "📱 Números a portar": línea 1 con su plan y precio, adicionales con su plan de adicional), Equipo (morado, solo si aplica) y Despacho (naranjo). Los campos internos no cambiaron, así que la sincronización con la planilla sigue igual.
- Datos críticos del Script con asterisco rojo (*): nombre, RUT, fecha de nacimiento, correo, teléfono de contacto, validación enviada por, tipo de venta, número a portar y plan de la línea 1, calle, número, comuna, región, tiempo de despacho y nombre del ejecutivo. Son una guía: se puede avanzar sin ellos.

### 20-11-2026: ClaroGo! v2.14.0, Horario Ejecutivos en el teléfono

- En el teléfono ya no se ocultan los días: la tabla muestra la semana completa, se desliza hacia el lado y el nombre del ejecutivo queda fijo a la izquierda.
- Teléfono vertical: al entrar a Horario se pone en pantalla completa y horizontal (Android con Chrome o Edge; usa `screen.orientation.lock`). En iPhone el navegador no lo permite: aparece el aviso "Gira el teléfono" con el botón "↻ Ver en horizontal". Al salir de Horario vuelve a la normalidad.
- Teléfono horizontal: la semana completa cabe en pantalla; el menú rojo se va al deslizar y se esconden los botones flotantes solo en esta sección. En el computador no cambia nada.

### 20-11-2026: guía de migración a un computador nuevo

- `MIGRACION.md`: cómo respaldar, instalar Git, conectarse a GitHub (código de dispositivo), poner al día el repo, instalar y actualizar GoExt, recuperar Mi Planilla, recrear accesos del escritorio, publicar cambios, reglas aprendidas, pendientes e historial con fechas. `CLAUDE.md` avisa leerla primero.
- `herramientas/` suma `armar-zip.ps1`, `login-github.ps1` (sin rutas fijas del PC), `servidor-prueba.ps1`, `leer-formulario.ps1` e `imagen-goext.ps1`, que antes estaban solo en carpetas temporales.

### 19-11-2026: ClaroGo! v2.13.1, números a portar solo en Venta

- Pedido de Eduardo: los números a portar no pueden estar en dos módulos. Ahora "📱 Números a portar" va solo dentro del módulo verde Venta (línea 1 con su plan y precio, adicionales con su plan de adicional). Cliente queda solo con el teléfono de contacto. Ya no hay rectángulo aparte.
- Se quitó "Oferta de la campaña (Genesys)" de la ficha (el dato se sigue guardando).

### 19-11-2026: ClaroGo! v2.13.0, módulo "Números a portar"

- Ficha del cliente: módulo propio "📱 Números a portar", primero y a lo ancho, aparte del teléfono de contacto (que sigue en Cliente). Línea 1 con su número, su plan (para elegir) y su precio; debajo cada línea adicional con su número y, al lado, su plan de adicional y precio. "+ Agregar línea" y ✕ para quitar. Muestra cuántas líneas son.
- Se quitaron "Número a portar" de Cliente y "Líneas adicionales" de Venta para que no estén repetidos. Cambiar el plan en el módulo actualiza la columna Plan de la fila y los precios.

### 19-11-2026: GoExt 1.44.0, sin apertura automática

- Pedido de Eduardo: se elimina la apertura automática de GoExt al entrar una llamada (la ventana aparte se montaba sobre todo y aparecía en la barra de tareas). GoExt se abre solo de forma manual: ícono o Alt+Shift+G. Se quitó la casilla "Abrir GoExt sola".
- La alerta "LLAMADA CORTADA" ya no es una ventana: es un recuadro rojo dentro de la pestaña que se está mirando (Genesys, ClaroGo!, WhatsApp, etc.), que no bloquea los clics y se desvanece con el mouse o el teclado. Si GoExt no puede dibujar en esa pestaña, queda una notificación de Windows. Al abrir GoExt con el ícono en los 2 minutos siguientes, el motivo "Corte de llamado" aparece listo.
- Se borraron `cortada.html` y `cortada.js`. `llamada.js` sigue, solo para anotar la hora de la llamada y revisar si hay versión nueva.

### 19-11-2026: GoExt 1.43.0, la ventanita sí aparece al entrar la llamada

- Caso: la ventanita no se abría al entrar una llamada.
- El vigilante de llamadas (`llamada.js`) solo llegaba a las pestañas de Genesys cargadas después de instalar o actualizar GoExt. Ahora se conecta solo a las pestañas de Genesys ya abiertas (al instalar, al actualizar y al abrir el navegador), sin recargar.
- Si el navegador no deja abrir la ventanita sola (`chrome.action.openPopup`), GoExt la abre como ventana propia arriba a la derecha (`popup.html?sola=1`). Lo mismo después de la alerta de llamada cortada.

### 19-11-2026: ClaroGo! v2.12.2 y GoExt 1.42.0, GoExt se actualiza sola

- Por qué Eduardo dejó de ver el aviso: después de cada publicación se ejecutaba el actualizador en su PC para comprobar, así su carpeta ya estaba al día. Ya no se hace: Eduardo actualiza igual que sus compañeros.
- El instalador programa la tarea de Windows del usuario "GoExt actualizar" (sin administrador): cada 2 horas ejecuta `goext-silencioso.vbs`, que corre el actualizador sin abrir ventanas (`/silencioso`: sin mensajes, sin portapapeles, sin accesos). Al abrir el navegador, GoExt parte con la versión nueva.
- GoExt avisa con una notificación de Windows al abrir el navegador y con las llamadas (máximo cada 2 horas): "GoExt X está lista: clic para activarla" (si ya está en la carpeta) o "Hay una versión nueva: clic para actualizar". No se reactiva sola en medio del día para no cortar el seguimiento de una llamada.
- Para pruebas, la variable `GOEXT_BASE` hace que el instalador use otra carpeta y otra tarea, sin tocar la instalación real.

### 19-11-2026: GoExt 1.41.0, alerta de llamada cortada

- Cuando termina una llamada, Genesys muestra la tipificación (recuadro `acw-gadgets-wrap-up`). `llamada.js` detecta cuando ese recuadro se hace visible y avisa al fondo. También detecta si el ejecutivo presionó el botón Desconectar.
- Si no fue el ejecutivo (no presionó Desconectar en los últimos 8 segundos), se abre al centro de la ventana una alerta roja "📵 LLAMADA CORTADA" (`cortada.html`, ventana emergente encima de cualquier pestaña). Se desvanece al mover el mouse, hacer clic, usar la rueda o presionar una tecla (después de 0,9 s), o sola a los 10 segundos.
- Al cerrarse, GoExt se abre con el motivo "Corte de llamado" marcado. Si el cliente cortó en los primeros 25 segundos, el código de Genesys sugerido es "Cliente Corta Llamada en saludo".
- Casilla en la ventanita: "📵 Avisar si el cliente corta la llamada" (activada por defecto).

### 19-11-2026: GoExt 1.40.0, se abre sola al entrar una llamada

- Nuevo `llamada.js` (en todos los marcos de Genesys): cada 2,5 segundos lee los cuadros del panel "Interacción de llamada" y, cuando aparece un teléfono de cliente nuevo, avisa al fondo. Solo lee, no cambia nada en Genesys.
- El fondo abre la ventanita de GoExt sola (`chrome.action.openPopup`), una vez por llamada. Si el navegador no lo permite (ventana no visible o versión antigua), muestra una notificación "📞 Llamada nueva" para abrirla con el ícono o Alt+Shift+G.
- Casilla en la ventanita: "📞 Abrir GoExt sola al entrar una llamada" (activada por defecto). La apertura manual sigue igual.
- Se quitó el mensaje "No se pudo copiar: … Document is not focused": si el navegador no deja copiar, prueba otro método y sigue sin mostrar error.

### 19-11-2026: ClaroGo! v2.12.1, oferta de cada línea al subir la venta

- Aclarado con Eduardo: el formulario de ingreso de venta se envía uno por línea, cada uno con su plan normal ("Plan Vendido" solo tiene Plan 500/800/1000 GB y Adulto Mayor). Que una línea es adicional se marca en el Front, donde lleva su oferta de adicional.
- La lista "Subir la venta línea por línea" muestra la oferta de cada línea: la principal con el precio del plan y las adicionales, en verde, con su precio de adicional (ADICIONALES), más el recordatorio "en el Front márcala como adicional". Plan Persona Mayor: avisa que no tiene adicionales.

### 19-11-2026: ClaroGo! v2.12.0 y GoExt 1.39.0, Rutificador automático en segundo plano

- Apenas se pega un RUT válido (columna RUT de la planilla, fila que llega de Genesys o RUT del Script), GoExt busca en el Rutificador **en segundo plano**: abre o reutiliza su pestaña sin activarla y no cambia de ventana.
- Mientras tanto, la celda del nombre muestra "⏳ Buscando en el Rutificador…" y aparece un aviso. Cuando llega, se llenan nombre y dirección, el nombre se ilumina (si se está en la planilla) y el ejecutivo no se mueve de la sección donde está. Una sola búsqueda automática por RUT; el cliente de prueba no se busca. Si en 30 segundos no responde, avisa y queda el botón RUTIFICADOR.
- El botón RUTIFICADOR de la fila sigue igual (abre el Rutificador a la vista y vuelve a la planilla).

### 19-11-2026: ClaroGo! v2.11.5, alternativa .zip a la vista

- En Descargas y en la página de instalación, la alternativa "si el computador no te deja abrir el instalador" queda completa y visible justo debajo del botón del instalador (ya no hay que hacer clic para desplegarla).

### 19-11-2026: GoExt 1.38.0, la lámina se adjunta siempre

- Desde la planilla (botón WhatsApp) y desde GoExt el envío es el mismo: mensaje y lámina. Antes la lámina solo se adjuntaba en el modo rápido; si WhatsApp Web no estaba abierto o había que recargarlo (número que no está en los contactos), salía solo el texto.
- Ahora, en esos casos, GoExt espera a que WhatsApp cargue el chat (hasta 45 segundos) y pega la lámina como imagen (`soloLamina` / `laminaAlCargar` en fondo.js). Si WhatsApp no la acepta, avisa que está copiada para Ctrl+V.
- El .zip sigue siendo solo una alternativa opcional para cuando Windows bloquea el instalador; el instalador .bat es el camino principal.

### 19-11-2026: ClaroGo! v2.11.4 y GoExt 1.37.0, instalar sin instalador

- Caso: en Windows 11 el **Control inteligente de aplicaciones** bloquea el instalador .bat porque no tiene firma digital. No se debe desactivar.
- Descargas y la página de instalación tienen ahora "¿El computador bloquea el instalador?": descargar GoExt en .zip (se guarda como `goext.zip`), Extraer todo, y Cargar desempaquetada la carpeta `Descargas\goext`. Para actualizar: Extraer todo el .zip nuevo en esa misma carpeta, Reemplazar, y "Activar versión nueva".
- La pestaña de actualización de GoExt, si el actualizador no responde, ofrece el .zip y espera la versión nueva para activarla sola.
- Pendiente para una solución definitiva: publicar GoExt en la tienda de complementos de Edge (se instala con un clic, se actualiza sola y no la bloquea Windows). Requiere una cuenta de Microsoft Partner Center de Eduardo.

### 19-11-2026: ClaroGo! v2.11.3, enlace para compartir GoExt

- Enlace para WhatsApp: **https://cotizadora.github.io/clarogo/goext/**. Su vista previa es `goext/goext-invitacion.png` (1200×630, estilo de la imagen de ClaroGo!, ícono G! y "ClaroGo! funciona mucho mejor con GoExt") y al abrirlo lleva a ClaroGo! #descargas.
- Descargas: en Chrome el botón Copiar muestra y copia `chrome://extensions` (antes siempre copiaba `edge://extensions`, que no abre en Chrome).

### 19-11-2026: ClaroGo! v2.11.2 y GoExt 1.36.0, actualizar con un clic

- El instalador registra, solo para el usuario y sin administrador, el enlace `goext://` (HKCU\Software\Classes\goext) que ejecuta `Documentos\ClaroGo\actualizar-clarogo.bat`.
- En GoExt, el aviso de versión nueva ahora dice "⬇ Actualizar a X.Y.Z": abre `actualizar.html`, que lanza `goext://actualizar`, revisa cada 2 segundos la versión de la carpeta y recarga GoExt sola cuando llega la nueva. La primera vez el navegador pregunta si abre el actualizador ("Permitir siempre").
- Si el PC tiene un instalador antiguo (sin el enlace), la página explica que hay que usar "Actualizar GoExt" del escritorio una vez; desde ahí queda el enlace.
- Archivos nuevos en la extensión: `actualizar.html` y `actualizar.js` (agregados a `ext/extension-archivos.txt`). Probado en el PC de Eduardo: abrir `goext://actualizar` ejecuta el actualizador.

### 19-11-2026: ClaroGo! v2.11.1 y GoExt 1.35.0, la lámina llega a WhatsApp

- Problema: en un PC donde GoExt se instaló con ClaroGo! ya abierto, WhatsApp salía solo con el texto. ClaroGo! manda las láminas a GoExt solo al cargar la página, así que GoExt nunca las recibía.
- Ahora, apenas GoExt se conecta a una pestaña de ClaroGo! ya abierta, la página le reenvía nombre, mensaje y láminas (`clarogo-ext-hola`). Además, si al abrir WhatsApp a GoExt le faltan láminas, se las pide directo a ClaroGo! (`window.clarogoLaminasWA`).
- Si WhatsApp Web no acepta pegar la imagen, aparece un aviso de Windows: la lámina ya está copiada y se pega con Ctrl+V.

### 19-11-2026: ClaroGo! v2.11.0, sección Descargas

- La sección de MuteReal pasa a ser **Descargas** (#descargas; el enlace antiguo #mute lleva ahí). Tiene dos bloques: **GoExt** (destacado: "ClaroGo! funciona mucho mejor con GoExt", botón del instalador, pasos para instalar con botones de copiar y cómo actualizar, enlace a la guía completa) y **MuteReal**.
- La franja roja del inicio y el menú llevan a Descargas.
- Tutoriales: tarjeta nueva "Instalar y actualizar GoExt" que abre la guía de instalación (ext/).

### 19-11-2026: ClaroGo! v2.10.1 y extensión 1.34.0, la extensión se llama GoExt

- Nombres: **ClaroGo!** es la página y **GoExt** es la extensión (antes "ClaroGo! Genesys"). Cambiado en el manifiesto, la ventanita, el Historial, los avisos de deuda, Rutificador y formularios, la página de instalación, la guía antigua, la página de privacidad y los textos de ClaroGo!.
- El acceso del escritorio ahora se llama **Actualizar GoExt**. El instalador borra el antiguo "Actualizar ClaroGo!" para que no queden dos. El archivo del instalador sigue siendo `ext/instalar-clarogo.bat` porque los accesos ya instalados lo buscan por ese nombre.
- Sin cambiar: el script de Tampermonkey (`ext/clarogo-genesys.user.js`, opción antigua).

### 18-11-2026: extensión 1.33.0, el formulario de venta no toca Genesys

- El formulario de **venta** es un trámite administrativo que se hace después de cerrar y tipificar en Genesys: al enviarlo solo aparece la animación "¡Formulario de venta enviado!". Si quedan líneas de la misma venta, vuelve a ClaroGo! para la siguiente; con la última se queda ahí. Ya no lleva a Genesys ni enciende el neón.
- El registro de **no venta** sigue igual: animación, vuelta a Genesys y neón en Enviar.

### 18-11-2026: ClaroGo! v2.10.0 y extensión 1.32.0, varias líneas

- **Subir la venta línea por línea:** el formulario de venta se envía una vez por número. Si el cliente tiene más de una línea, "Subir venta" (ficha, Ingreso de Venta) abre la lista de líneas: cada una abre el formulario con su número en "número a portar", siempre en la misma pestaña, y queda marcada en verde. El botón rojo abre la siguiente pendiente.
- **Agregar líneas fácil:** en la ficha y en el Script, un cuadro por número con "+ Agregar línea" y ✕ para quitar. Pegar varios números de una vez los separa solos (quita el 56). Se guarda en el mismo dato de siempre (`adic`), así planilla, Script y extensión siguen conectados. La línea 1 es el número a portar.
- **Extensión:** mientras queden líneas por subir, después de enviar cada formulario vuelve a ClaroGo! para la siguiente; con la última va a Genesys con el neón en Enviar.
- **Cliente de prueba:** botón "🧪 Cliente de prueba (6 líneas)" en Mi Planilla. Crea "PRUEBA NO ENVIAR" con 6 números distintos para ver el flujo; el formulario muestra un aviso para no enviarlo.

### 18-11-2026: ClaroGo! v2.9.0, sección MuteReal

- Sección nueva **MuteReal** (#mute): programa de Eduardo para Windows que muestra si el micrófono está realmente silenciado. Botón grande de descarga (`descargas/MuteReal.exe`), qué hace y cómo usarlo.
- Destacada en el inicio de PC con una franja roja sobre los botones; en celular aparece como botón con la etiqueta "Importante". También está en el menú superior.

### 18-11-2026: ClaroGo! v2.8.2, Script y planilla siempre al día

- Planilla → Script: si la fila vinculada cambia (editada en la planilla, con el Rutificador, desde la extensión o en otra pestaña), el Script de Cierre toma los datos nuevos al entrar o apenas llegan. No se toca mientras se escribe en el Script.
- Script → planilla ya funcionaba: todo lo escrito en el Script queda en la fila y la extensión recibe la planilla al día en cada guardado.
- Dirección corregida a mano en la columna Dirección: reemplaza la que estaba separada en calle, número, comuna y región, así el Script y el formulario de venta usan la nueva.

### 18-11-2026: ClaroGo! v2.8.1 y extensión 1.31.0

- Mi Planilla: la dirección pasa a su propia columna **Dirección**, después de Nombre, editable (por si el Rutificador no la trae al día). Es el mismo dato que el campo Dirección de la ficha. Reemplaza la línea bajo el nombre de la v2.8.0.
- Deuda: el resultado en el portal de pago sale como aviso grande arriba al centro, rojo "TIENE DEUDA" con el monto o verde "SIN DEUDA". En la planilla el botón "Sin deuda" ahora es verde sólido (el de "Con deuda" ya era rojo).
- Menos pestañas: los portales de deuda se abren siempre en la misma pestaña, el formulario de ingreso de venta reutiliza su pestaña y la extensión reutiliza la pestaña del registro de no venta si ya está abierta.

### 18-11-2026: ClaroGo! v2.8.0 y extensión 1.30.0

- Extensión: después de enviar el formulario de **ingreso de venta** también aparece la animación y luego vuelve a Genesys con el botón Enviar en neón (antes solo pasaba con el registro de no venta).
- Mi Planilla: la dirección del cliente (por ejemplo la que trae el Rutificador) se ve bajo el nombre en una sola línea: calle número, comuna, región. Completa al pasar el mouse. La columna Nombre es más ancha; en pantallas de hasta 1500 px se oculta la hora (sigue en la ficha) para que todo quepa.

### 18-11-2026: acceso "Actualizar ClaroGo!" y página para PC

- El instalador deja el acceso "Actualizar ClaroGo!" en el escritorio (también si el escritorio está en OneDrive). Ese acceso baja siempre el instalador más nuevo y lo ejecuta.
- La página https://cotizadora.github.io/clarogo/ext/ es más grande, pensada para PC, y tiene un tercer paso que explica cómo actualizar.

### 18-11-2026: instalación simple de la extensión

- Página nueva https://cotizadora.github.io/clarogo/ext/ con dos pasos: descargar el instalador y elegir Edge o Chrome.
- `ext/instalar-clarogo.bat` rehecho: una sola descarga (el zip), reemplaza todos los archivos en `Documentos\ClaroGo\extension`, no abre ventanas y se cierra solo. Tarda alrededor de un segundo.
- `.gitattributes` para que los .bat se publiquen con saltos de línea de Windows.

### 18-11-2026: ClaroGo! v2.7.4, inicio más ordenado

- Inicio en PC: los enlaces de abajo (Canales críticos, Gestión operativa, Consultas y herramientas, ¿Tiene deuda?) tienen el mismo ancho que los botones de arriba y cada grupo va en su propio recuadro, todos de la misma altura. Canales críticos queda en una columna y el título de ¿Tiene deuda? cabe en una línea.

### 18-11-2026: ClaroGo! v2.7.3 y extensión 1.29.0

- Extensión: después de la animación "¡Tipificado por ClaroGo! correctamente!" vuelve sola a la pestaña de Genesys y el botón Enviar del recuadro de conclusión brilla en neón verde hasta que el ejecutivo lo presiona (o 2 minutos). Nunca lo presiona por su cuenta. Si no encuentra el botón en 20 segundos, igual deja Genesys a la vista.
- Mi Planilla: los botones de cada fila (WhatsApp, Genesys, copiar, Ficha, Rutificador, Script y borrar) quedan separados, con bordes redondeados y un poco más altos. En pantallas de hasta 1500 px el botón Genesys muestra solo el ícono para que todo quepa sin barra lateral.

### 18-11-2026: ClaroGo! v2.7.2, importar la planilla completa

- Mi Planilla: "Importar clientes" ahora también acepta el archivo de la planilla (`ClaroGo-planilla-control.json`) y las copias automáticas descargadas, no solo la exportación de clientes en .txt. Sirve para pasar los clientes a un computador nuevo. Se suman a los que ya hay y no se borra nada.

### 18-11-2026: ClaroGo! v2.7.1 y extensión 1.28.1

- Arreglo del Rutificador: después de activar una versión nueva, la pestaña de ClaroGo! ya abierta quedaba desconectada y el Rutificador no se abría. Ahora la extensión vuelve a conectarse sola a las pestañas abiertas.
- Si aun así la extensión no responde en 1,5 segundos, ClaroGo! abre el Rutificador igual (con el RUT copiado) y avisa que hay que recargar con F5.

### 18-11-2026: ClaroGo! v2.7.0 y extensión 1.28.0

- Nueva tipificación "Pendiente validación, volver a llamar" en Mi Planilla (en verde y con la misma agenda que "Volver a llamar").
- Botón "📋 Historial" en la extensión: abre una página con todos los clientes, juntando Mi Planilla y las tipificaciones enviadas desde la extensión. Busca por teléfono, RUT, nombre o tipificación.
- La planilla se copia a la extensión en tiempo real cada vez que se guarda un cambio, así el Historial y el aviso de cliente repetido siempre tienen los datos al día.

### 18-11-2026: ClaroGo! v2.6.4 y extensión 1.27.0

- El neón del nombre dura hasta 30 segundos (se apaga al hacer clic en la celda) y el título de la pestaña de la planilla parpadea "🟢 ¡Nombre listo!" hasta que se ve.
- La extensión abre el Rutificador al lado de la planilla o reutiliza el que ya esté abierto (permiso nuevo: nombrerutyfirma.com). Con una extensión antigua, la planilla lo sigue abriendo como antes.

### 18-11-2026: ClaroGo! v2.6.3 y extensión 1.26.4

- El pedido del Rutificador pasa por el fondo de la extensión, que anota la pestaña de la planilla que lo hizo y vuelve exactamente a ella. El brillo neón solo se enciende en esa pestaña y espera a que esté a la vista.

### 18-11-2026: ClaroGo! v2.6.2 y extensión 1.26.3

- Después del Rutificador la extensión vuelve a la pestaña de Mi Planilla y la celda del nombre de esa fila se ilumina con efecto neón unos segundos.

### 18-11-2026: ClaroGo! v2.6.1

- El nombre del Rutificador (APELLIDO1 APELLIDO2 NOMBRES) se pasa a "Nombres Apellido1 Apellido2", manteniendo juntos los apellidos compuestos (de la, del, san...).

### 18-11-2026: extensión 1.26.2, Rutificador más seguro

- rutif.js espera hasta 6 segundos el pedido de la planilla, cambia a la pestaña "RUT" antes de escribir, reenvía la búsqueda si la página no cambia y muestra un sello abajo a la izquierda con el paso en que va.

### 18-11-2026: extensión 1.26.1

- Rutificador: el título "Nombre" puede venir dentro de un enlace de publicidad; ahora se busca la palabra dentro del texto de cada título. Probado con una página de resultados real guardada por Eduardo.

### 18-11-2026: ClaroGo! v2.6.0 y extensión 1.26.0, Rutificador automático

- El botón RUTIFICADOR de Mi Planilla, con la extensión, pide la búsqueda: rutif.js escribe el RUT en nombrerutyfirma.com, busca, lee Nombre, Dirección y Ciudad/Comuna del resultado y los devuelve a la fila (nombre con mayúscula inicial y dirección ordenada). Sin extensión sigue copiando el RUT y abriendo la página.
- ext/extension-archivos.txt incluye rutif.js.

### 18-11-2026: extensión 1.25.1

- "Activar versión nueva" ahora pide la recarga al fondo de la extensión y cierra la ventana antes, en vez de recargar desde la misma ventana.

### 18-11-2026: extensión 1.25.0, activar versión nueva sin ir a Extensiones

- La ventana de la extensión compara su versión con la de la carpeta: si ya se descargó una más nueva muestra "⟳ Activar versión nueva", que recarga la extensión (chrome.runtime.reload). Si en internet hay una versión más nueva, muestra "⬇ Hay versión…" con la indicación de usar el acceso directo.
- El instalador se cierra solo al terminar y explica los dos casos (primera vez y actualización).

### 18-11-2026: favorito de Extensiones

- Edge no deja que otro programa abra edge://extensions (quedaba en blanco): el instalador ya no lo intenta y explica dónde ir. La guía parte abriendo edge://extensions (o chrome://extensions) con un botón Copiar y guardándola en favoritos con Ctrl+D; para actualizar se usa ese favorito.

### 18-11-2026: guía solo de instalación y actualización

- ext/instalar.ps1 (se usa con `irm https://cotizadora.github.io/clarogo/ext/instalar.ps1 | iex`): crea Documentos\ClaroGo\extension, baja los archivos, deja Documentos\ClaroGo\actualizar.ps1 y el acceso directo "Actualizar ClaroGo!" en el escritorio, copia la ruta y abre edge://extensions.
- La guía queda solo con instalar, actualizar y problemas frecuentes, para ejecutivos sin conocimientos técnicos.

### 18-11-2026: instalación por comando (sin .bat)

- El Control Inteligente de Aplicaciones de Windows 11 bloquea el .bat descargado. La guía ahora usa un comando de PowerShell que se copia y se pega en la Terminal: descarga los archivos de la lista a Documentos\ClaroGo\extension, copia la ruta y abre edge://extensions. El .bat queda como alternativa para equipos sin ese control.

### 18-11-2026: instalador .bat y guía completa

- ext/instalar-clarogo.bat: crea Documentos\ClaroGo\extension, descarga cada archivo de la extensión desde GitHub Pages (lista en ext/extension-archivos.txt), copia la ruta al portapapeles y abre edge://extensions. Para actualizar se vuelve a ejecutar y se presiona "Volver a cargar". Al publicar una versión nueva hay que regenerar ext/extension-archivos.txt si cambian los archivos.
- ext/guia.html: guía con instalación, actualización, uso con demostraciones animadas, funciones, problemas frecuentes y una sección de Claude Code. Vista previa para WhatsApp en ext/guia-preview.png.

### 18-11-2026: extensión 1.24.0, código de conclusión en Genesys

- Segunda tipificación: al elegir un motivo de no venta se sugiere el código de conclusión de Genesys (menú "Genesys", se puede cambiar o dejar en "No marcar"). Al presionar "Tipificar en formulario" la extensión marca ese código en el recuadro Códigos de conclusión de Genesys (acw-gadgets-wrap-up) sin enviarlo; el ejecutivo lo envía en Genesys. Si el recuadro no está abierto, avisa con una notificación para marcarlo a mano.

### 18-11-2026: extensión 1.23.3, avisos compactos

- Cliente repetido en una sola línea: "🔁 Ya tipificado: motivo · fecha (N veces)"; el detalle completo al pasar el mouse. Aviso de llamada anterior más corto. La ventana cabe sin scroll aunque aparezcan los dos avisos.

### 18-11-2026: extensión 1.23.2 y guía para ejecutivos

- Corrección: después de un envío, el registro siguiente se quedaba en la primera hoja (confundía la primera hoja con la confirmación del envío anterior). Ahora solo se reconoce la confirmación en "formResponse" sin preguntas, y cada registro nuevo borra el envío anterior.
- Guía para compartir: https://cotizadora.github.io/clarogo/ext/guia.html (instalar, durante la llamada, WhatsApp, tipificar, llamada cortada, clientes repetidos y Mi Planilla).

### 18-11-2026: extensión 1.23.1, aviso final al centro

- Al enviar la tipificación aparece al centro del formulario una tarjeta con los colores del formulario de Google (morado #5746E3): carita sonriente, "¡Tipificado por ClaroGo! correctamente!" y el motivo con el teléfono. Se desvanece sola en unos 4 segundos. Si no se puede mostrar en la página, queda la notificación de Windows como respaldo.

### 18-11-2026: ClaroGo! v2.5.0 y extensión 1.23.0, historial de contactos

- La extensión guarda cada tipificación enviada (teléfono, motivo y fecha, hasta 5.000). Al leer una llamada avisa "Ya contactado N veces. Última: fecha · motivo" y manda ese historial a Mi Planilla.
- Mi Planilla cruza el teléfono con sus filas anteriores: la fila nueva queda con la marca 🔁, la ficha muestra "Contactado antes" (tipificaciones de la extensión y llamadas previas con su tipificación) y aparece un aviso. Se incluye en "Exportar clientes".
- Un solo aviso de "Tipificación enviada" por envío.

### 18-11-2026: extensión 1.22.1, aviso de envío garantizado

- "Enviar automáticamente" viene marcado por defecto; la elección de cada ejecutivo se guarda y no cambia sola.
- Al enviar la tipificación, además del aviso dentro del formulario aparece una notificación de Windows "Tipificación enviada" con el motivo y el teléfono, que se cierra sola a los 6 segundos (permiso nuevo: notificaciones).

### 18-11-2026: extensión 1.22.0, envío automático opcional

- Motivos ordenados por grupo por defecto. El botón dice "Tipificar en formulario".
- Casillas que cada ejecutivo decide y que se recuerdan: "Enviar automáticamente" (después de recorrer las respuestas, la extensión presiona Enviar) y "Avisar cuando se envíe" (aviso verde que se desvanece solo: "Tipificación enviada", con el motivo y el teléfono).

### 18-11-2026: extensión 1.21.0, motivos de no venta a la vista

- Ventana de 790 px: a la izquierda los datos de la llamada, RUT, comentario, Mi Planilla y WhatsApp; a la derecha los 16 motivos de no venta más "Otro" como botones, con colores por grupo (Seguimiento verde, Rechazo del cliente rojo, Requisitos naranjo, Llamada gris, Otro lila).
- Orden elegible y recordado: Más usados (cada uso pesa la mitad cada 14 días, así se adapta solo), A-Z o Por grupo. Cabe completa sin scroll (máximo 594 px de alto).

### 18-11-2026: extensión 1.20.1, sin panel de resumen

- Se quita el panel "Listo para enviar" con el resumen: en el formulario quedan el recorrido por las respuestas marcadas y el botón Enviar de Google parpadeando hasta que el ejecutivo lo presiona.

### 18-11-2026: extensión 1.20.0, tipificar la llamada anterior

- La extensión guarda la última llamada que leyó. Si al abrirla ya no hay llamada en Genesys (se cortó), muestra esa llamada en amarillo con el teléfono, el nombre y hace cuánto se leyó, para tipificarla o enviarla a la planilla. Solo durante 15 minutos y avisa si ya se registró la no venta de esa llamada. Si hay una llamada activa, siempre se muestra la actual.

### 18-11-2026: extensión 1.19.0, el script llega a la segunda hoja

- En la segunda hoja del registro de no venta (formResponse) Edge no activaba formas.js. Ahora fondo.js vigila la pestaña del formulario y le inyecta el script cada vez que la hoja cambia (permiso nuevo: docs.google.com/forms). El script corre una sola vez por página.

### 18-11-2026: extensión 1.18.1, sello de estado en los formularios

- Sello abajo a la izquierda en los formularios de ventas y no venta con la versión y el estado (revisando, activo, esperando la segunda hoja, listo para enviar, o por qué no actúa), para saber si la extensión está corriendo.

### 18-11-2026: extensión 1.18.0, panel "Listo para enviar" y ventana en dos columnas

- Causa del recorrido que no funcionaba: Google Forms bloquea armar HTML con texto (Trusted Types) y el script se detenía. Ahora todo se crea elemento por elemento.
- formas.js vigila la página: cuando aparece el botón Enviar (con o sin recarga) muestra un panel fijo con las respuestas llenadas, un botón "Enviar formulario" que parpadea y que solo envía si el ejecutivo lo presiona, y deja parpadeando el Enviar de Google hasta que se envía.
- Ventana de la extensión en dos columnas (620 px de ancho) para verla completa sin scroll.

### 18-11-2026: extensión 1.17.2, recorrido en la segunda hoja

- Con la sesión de Google iniciada, el formulario cambia a la segunda hoja sin recargar la página y el recorrido no partía. Ahora, después de presionar Siguiente, la extensión espera ahí mismo a que aparezca el botón Enviar y sigue con el recorrido.

### 18-11-2026: extensión 1.17.1, recorrido visible en los formularios

- El recorrido espera a que la pestaña esté a la vista, mueve la pantalla de forma directa a cada respuesta (sin depender del desplazamiento suave), la ilumina y oscurece el resto. Una lista fija abajo a la derecha muestra cada respuesta llenada y trae el botón "Ir al botón Enviar".

### 18-11-2026: extensión 1.17.0, formularios que se recorren solos

- formas.js: en el registro de no venta abierto desde la extensión, pasa solo a la segunda página. En ese formulario y en el de ventas abierto lleno desde ClaroGo!, recorre con la pantalla cada respuesta escrita, la marca en azul y termina en el botón Enviar con el aviso "Listo para enviar". Enviar lo presiona siempre el ejecutivo.

### 18-11-2026: ClaroGo! v2.4.0, fila abierta y ficha como un solo bloque

- La fila abierta y su ficha comparten el mismo fondo y un marco azul grueso alrededor de ambas.
- Módulos de la ficha con colores más intensos y bordes más marcados (Cliente azul, Venta verde, Equipo lila, Despacho naranjo, Observaciones gris).

### 18-11-2026: extensión 1.16.0, registro de no venta

- En la ventana de la extensión: "No venta: registro de atención" con los 16 motivos del formulario "Registro de atención (NO VENTA)" y "Otro (escribir)". Abre el formulario con Cliente evaluado: No, NO, el teléfono de la llamada, el motivo (o el texto de Otro), la compañía si el motivo es "conforme" o "paga menos", y el comentario como observación. El ejecutivo revisa, presiona Siguiente y Enviar.

### 18-11-2026: ClaroGo! v2.3.0, columna Agendar y ficha por módulos

- Nueva columna "Agendar" con ícono de calendario: azul si hay llamada agendada, amarillo si es hoy y rojo si está atrasada.
- Ficha del cliente: botones de acción y revisión de deuda arriba; módulos Cliente, Venta, Equipo, Despacho y Observaciones en marcos con esquinas redondeadas y fondo propio, con íconos de línea.

### 18-11-2026: ClaroGo! v2.2.0 y extensión 1.15.1

- Mi Planilla más ancha (hasta 1680 px) y filas de dos líneas. Botón de deuda con el logo arriba y el estado abajo (Revisar, Sin deuda, Con deuda).
- Extensión 1.15.1: si la planilla tarda en responder (por ejemplo recién encendido el computador) espera hasta 5 segundos, prueba cada pestaña libre y abre la nueva en segundo plano para que la ventana de la extensión no se cierre antes de entregar el cliente.

### 17-11-2026: ClaroGo! v2.1.0, número de versión visible

- La versión de ClaroGo! se ve arriba en todas las secciones, en la portada y en el pie (constante APP_VERSION). Se sube en cada cambio publicado.

### 17-11-2026: formulario de ventas lleno y exportar o importar clientes

- "📤 Subir venta al formulario" en la ficha y "Llenar con un cliente de Mi Planilla" en Ingreso de Venta: abren el formulario de Google con las respuestas escritas (enlace prellenado). Quedan para el ejecutivo: RAC Ejecutivo, Número de TRX, Tipo de Delivery y Origen Venta. Nunca se envía solo.
- "💾 Exportar cliente" (ficha) y "💾 Exportar clientes" (lista filtrada): archivo de texto legible en el celular, con los datos completos al final para importarlos. "📂 Importar clientes" los carga en otro computador (gana el registro más nuevo).

### 17-11-2026: Stock, solo pasan por el Front los equipos con más de 60 unidades

- Stock en verde si tiene más de 60 unidades y en rojo si tiene 60 o menos. Los verdes se ordenan primero.
- "Copiar lista filtrada" copia solo los equipos con más de 60 unidades. Aviso para los ejecutivos arriba de la tabla y al copiar un equipo de 60 o menos.

### 17-11-2026: Oferta PNG solo para Persona Natural con Giro

- Se quita la oferta PYME "RUT mayor a 50 millones" (otro segmento, pendiente de confirmar).
- Oferta PNG Móvil: 500 GB $7.555 monolínea y $6.716 multilínea; 800 GB $8.733 y $7.423; 1000 GB $9.071 y $8.315 (por línea, más IVA, 12 meses de descuento; multilínea desde 2 líneas; full $9.990, $12.990 y $17.990). Fuente: láminas "Oferta PNG Móvil" enviadas por Eduardo el 17-11-2026.
- La tabla de precios es la lámina oficial (ofertas/png-tabla.webp). Aviso para validar al cliente en el SII y pregunta frecuente actualizada.

### 17-11-2026: columna Deuda y RUT desde la extensión (1.15.0)

- Compañía ahora es un menú (Claro, Entel, Movistar, WOM, VTR, Virgin, Otra). Parte con la compañía que trae Genesys.
- Nueva columna Deuda al lado: botón con el logo de la compañía elegida que revisa el RUT de la fila en esa compañía. Para revisar otra, se cambia la compañía en el menú.
- Extensión 1.15.0: casilla "RUT del cliente" en la ventana; el RUT llega a la fila nueva de Mi Planilla.

### 17-11-2026: botón de deuda en cada fila

- En la columna Compañía de Mi Planilla hay un botón con el logo de la compañía del cliente para revisar su deuda, y una flecha ▾ para elegir otra compañía.
- La columna Plan muestra el plan sin la palabra "Plan" (el dato guardado no cambia).

### 17-11-2026: revisar deuda desde Mi Planilla (extensión 1.14.0)

- En la ficha del cliente, bajo "Cliente", hay botones "¿Tiene deuda?" de Claro, Entel, Movistar y WOM: copian el RUT y abren el portal de pago de esa compañía.
- Extensión 1.14.0 (deuda.js): escribe el RUT en el portal, presiona el botón y lee el resultado; muestra un aviso y lo devuelve a la fila (campo "deuda"). El captcha de cada portal lo resuelve el ejecutivo. Política de privacidad actualizada.

### 17-11-2026: accesos para revisar deuda en otras compañías

- Nuevo grupo de enlaces "¿Tiene deuda? Pago de cuentas con RUT" en el Inicio y en Enlaces: Claro (Pago Express), Entel, Movistar y WOM, con sus íconos en logos/. Los enlaces salen de los sitios oficiales de cada compañía (17-11-2026).
- El Inicio muestra los enlaces en 4 columnas.

### 17-11-2026: láminas con foto para los planes 500, 800, 1000 y 500 + Netflix

- Gráficas hechas por Eduardo con ChatGPT (prompts en herramientas/prompts-laminas.txt), guardadas en ofertas/plan-500.webp, plan-800.webp, plan-1000.webp y plan-500-netflix.webp. Precios revisados contra PLANES_VIGENTES, sin cambios de precios.
- Oferta Personas, el WhatsApp de Mi Planilla y la extensión usan estas gráficas en vez de la lámina dibujada. Para la extensión se achican a 800 px.

### 17-11-2026: extensión 1.13.1, ventana más corta

- Se quitan de la ventana de la extensión los dos textos de ayuda del final (lámina copiada y "Los datos ya quedan copiados...").

### 17-11-2026: extensión ClaroGo! Genesys para descargar

- Extensión 1.13.0 enviada a la tienda de Edge (Edge Add-ons), visibilidad oculta, en revisión. Política de privacidad en ext/privacidad.html.
- Se publica la extensión 1.13.0 como zip en ext/clarogo-genesys-extension.zip para que los compañeros la instalen con "Cargar desempaquetada".

### 17-11-2026: script ClaroGo! Genesys 2.0 (Tampermonkey)

- `ext/clarogo-genesys.user.js` 2.0.0 queda igual de completo que la extensión: botón "ClaroGo!" y panel dentro de Genesys (Alt+Shift+G), datos copiados, comentario y plan que llegan a Mi Planilla, y WhatsApp Web con el mensaje corporativo y la lámina (abre el chat sin recargar en la pestaña de WhatsApp ya abierta). Gratis, se instala desde un enlace y se actualiza solo.

### 17-11-2026: script ClaroGo! Genesys para Tampermonkey

- Nuevo `ext/clarogo-genesys.user.js` (versión 1.1.0): la misma lectura de Genesys de la extensión, instalable desde un enlace con Tampermonkey y con actualización automática. Publicado en https://cotizadora.github.io/clarogo/ext/clarogo-genesys.user.js
- Ajustes respecto del borrador: acepta pestañas de la planilla en segundo plano (antes abría una nueva cada vez), teléfono sin espacios, limpia avisos de pestañas cerradas y, si la pestaña elegida no responde en 6 segundos, abre una nueva.
- Para publicar una versión nueva: subir el número de `@version` en la cabecera y subir el archivo a `ext/` con el mismo nombre.

### 17-11-2026: Excepciones de Boletas nítida

- El cuadro de Excepciones de Boletas muestra la tabla como texto (nítida y de buen tamaño) en vez de una imagen reducida. La imagen para copiar o descargar sale más grande (1560 px de ancho), con letras más grandes y sin margen sobrante. Los montos no cambiaron.

### 17-11-2026: plan completo en la fila

- Mi Planilla: la columna Plan muestra el nombre completo del plan (hasta dos líneas, como el nombre del cliente), por ejemplo "Plan Persona Mayor" o "Plan 500 + Netflix". Se sigue eligiendo con un clic en la celda.

### 17-11-2026: notas en grande, plan y comentario desde la extensión (1.13)

- Mi Planilla: al hacer clic en la celda de Notas se abre encima un cuadro grande para leer y escribir el comentario; se guarda mientras se escribe, Enter o Esc lo cierran y Shift+Enter hace otra línea.
- Extensión 1.13: cuadro "Comentario para la planilla". Al enviar a Mi Planilla, la fila nueva llega con el plan elegido en el selector de WhatsApp y con ese comentario en Notas.
- La lámina del Plan Persona Mayor ahora se entrega en PNG, igual que las demás, porque WhatsApp no tomaba la JPG al pegarla.

### 17-11-2026: botón Ficha, sonidos y trucos

- Mi Planilla: el botón de la ficha ahora dice "▾ Ficha", es más ancho y azul, con una ola de luz que recorre las filas una tras otra para que se note que hace algo. En celular muestra solo la flecha.
- Sonido muy suave al pasar el mouse por botones y opciones que se pueden presionar. Se activa después del primer clic en la página (así lo exige el navegador) y se apaga o prende en el pie de página ("Sonidos: sí/no").
- Inicio: una línea en cursiva con un truco distinto en cada visita (22 trucos sobre las distintas secciones). Clic en ella para ver otro.

### 17-11-2026: columna Nombre con ancho fijo y hasta dos líneas

- La columna Nombre parte con 150 px (antes quedaba casi sin ancho en algunas pantallas) y Notas toma el espacio que sobra. El nombre se ve en hasta dos líneas; el completo aparece al pasar el mouse o al hacer clic en él.

### 17-11-2026: nombre completo, columnas ajustables y ficha con clic

- Mi Planilla: el nombre del cliente se ve siempre completo (si es largo, la celda crece hacia abajo). En celular, el nombre aparece debajo del teléfono.
- Ancho de columnas ajustable arrastrando el borde derecho del título; se recuerda en el navegador y doble clic en el borde vuelve al ancho original. Las columnas crecen hasta donde cabe la tabla, sin desplazamiento lateral.
- La ficha se abre o se cierra con un clic en el espacio vacío de cualquier celda, o con doble clic en un cuadro vacío o en el número de la fila (en un cuadro con texto, el doble clic sigue seleccionando la palabra).

### 17-11-2026: extensión 1.12.1, lámina sin texto repetido

- Al adjuntar la lámina, WhatsApp copiaba el mensaje como pie de la imagen y llegaba repetido. La extensión ahora vacía ese pie: la lámina va sola y el mensaje va aparte.

### 17-11-2026: trato según el género (extensión 1.12)

- Sin nombre del cliente (y siempre en la extensión) el saludo es cordial y sin "estimado(a)": "Hola, muy buenas tardes. Mi nombre es..."
- Desde la planilla, con el nombre del cliente: "estimada María" o "estimado Juan", según un diccionario de unos 600 nombres frecuentes (Chile, Latinoamérica, España y otros países) y, si no está, la terminación del nombre (-a, -o). Si no se puede saber, solo el nombre ("Hola, muy buenas tardes, Kyrie.").
- Trato manual por cliente en la ficha y en el cuadro de WhatsApp: Automático, Mujer, Hombre o Sin estimado(a). Nueva marca {trato} para el mensaje personal.

### 17-11-2026: mensaje corporativo y lámina adjunta (extensión 1.11)

- Mensaje corporativo para clientes: saludo según la hora, "estimado(a)" con el nombre del cliente si se sabe, nombre del ejecutivo y *Claro Chile* en negrita, oferta del plan y firma con nombre, cargo, *Claro Chile* y teléfono (+56 9 9796 6724 por defecto). En Inicio > Mi mensaje se cambian nombre, teléfono, presentación y firma.
- Casilla "Adjuntar la lámina del plan" en la planilla y en la extensión (se recuerda la elección). La extensión pega la lámina en el chat de WhatsApp después del mensaje (experimental); además la lámina queda copiada para pegarla con Ctrl+V si no aparece. Sin la extensión, la planilla copia la lámina para Ctrl+V.
- Extensión: se quitó el botón Copiar de nuevo y la ventanita tiene un marco con sombra para distinguirla de páginas blancas.

### 17-11-2026: copiado más ordenado

- Copiado para la supervisora: el equipo va en varias líneas (Equipo, SKU, Pie, Cuotas y Precio total).
- Dirección ordenada al terminar de escribirla: número y comuna separados por coma y mayúscula inicial en calle y comuna ("Las Zinnias 5790, Huechuraba, Región Metropolitana"), también si el número venía pegado a la comuna.
- Referencia o entrecalles con mayúscula inicial en cada palabra (salvo y, e, o, de, del) y sin espacios de más, en la ficha y en el Script.

### 17-11-2026: extensión 1.10, saludo y oferta juntos

- ClaroGo! le entrega a la extensión el detalle de cada plan junto con el nombre y el mensaje del ejecutivo. La extensión arma al instante el saludo según la hora más la oferta, con el Plan 500 elegido por defecto, y copia todo junto, aunque la pestaña de ClaroGo! esté dormida. Si ClaroGo! responde, usa sus mensajes, que saludan al cliente por su nombre si está en la planilla.

### 17-11-2026: Deshacer y Guardar

- Mi Planilla y Script de Cierre: barra fija arriba con "↶ Deshacer" (también Ctrl+Z fuera de los cuadros de texto), "💾 Guardar" y la hora del último guardado. Deshacer vuelve atrás paso a paso (hasta 60 pasos) sin perder nada: lo que se había agregado queda en Ver borrados. Guardar fuerza la copia local, el archivo y una copia automática, aunque todo ya se guarda solo con cada cambio.

### 17-11-2026: favoritos, colores por tipificación y extensión 1.9.2

- Mi Planilla: estrella al inicio de cada fila para marcar clientes favoritos, y filtro "★ Solo favoritos".
- Color de toda la fila según la tipificación: verde (Venta y Volver a llamar), amarillo (Buzón de voz, No contesta, Mudo o corta llamada, Otro) y rojo (No interesado, No molestar, Ya es cliente Claro, Rechazo de evaluación, Número equivocado).
- Extensión 1.9.2: en el modo rápido de WhatsApp, si WhatsApp borra el mensaje al terminar de cargar el chat, la extensión lo vuelve a pegar.

### 17-11-2026: equipo desde el Stock y Sin equipo

- Ficha de Mi Planilla, sección Equipo: casilla "Sin equipo" (bloquea y limpia los campos del equipo) y botón "Pegar equipo del Stock", que lee el texto del botón Copiar de Stock de Equipos y llena equipo (marca y modelo), SKU, pago inicial, forma de pago (18 cuotas de ...) y monto total. Nuevo campo SKU. El copiado para WhatsApp, la exportación y el Script usan estos datos; con Sin equipo el Script no muestra el paso del equipo.

### 17-11-2026: teléfonos sin espacios (extensión 1.9.1)

- Todos los teléfonos quedan juntos, sin espacios (por ejemplo 912345678): los que llegan de Genesys o la extensión, los que se escriben o pegan en la planilla, la ficha, el Script y el cuadro de WhatsApp. Los registros guardados antes se limpian solos al abrir la página.

### 17-11-2026: copiado rápido, Genesys y RUTIFICADOR, correo limpio

- Mi Planilla: botón 📋 en cada fila (y en la ficha) que copia los datos del cliente para WhatsApp, una línea por dato: cliente, RUT, teléfono, contacto, número a portar, nacimiento, correo, compañía, dirección, referencia, plan, líneas adicionales, tipo de venta, equipo, tipificación y observaciones (solo los que tienen información).
- Los botones de la fila muestran el nombre completo: "Genesys" junto a su ícono y "RUTIFICADOR" en negrita.
- Correo electrónico (ficha y Script): al escribir o pegar queda en minúsculas, sin espacios, con ñ cambiada por n y sin tildes.
- En pantallas de hasta 1500 px la columna Notas se oculta para dar espacio al nombre (las notas siguen en la ficha y en el copiado).

### 17-11-2026: dirección en una sola línea

- En la ficha de Mi Planilla la dirección es un solo campo, para pegarla tal como se copia ("Las Zinnias 5790 Huechuraba, Región Metropolitana"). Al pasar al Script de Cierre se separa sola en calle, número, interior, comuna y región; si se corrige en el Script, la línea de la planilla se actualiza. Las filas antiguas muestran su dirección armada en una línea. La exportación a Excel trae una sola columna Dirección.

### 17-11-2026: saludo con el nombre del cliente (extensión 1.9)

- El mensaje saluda al cliente por su primer nombre cuando la planilla lo tiene ("Hola María, muy buenos días..."); si no lo tiene, queda "Hola, muy buenos días...". Nuevas marcas para el mensaje personal: {cliente} (primer nombre) y {compania} (compañía de origen).
- La extensión busca al cliente en la planilla por su teléfono para usar su nombre; si no está, usa el nombre que traiga Genesys.

### 17-11-2026: mi nombre y mi mensaje (extensión 1.8)

- Inicio: botón "👤 Nombre · Mi mensaje" para que cada ejecutivo ponga su nombre (por defecto Eduardo Pérez) y personalice su presentación, con vista previa. {saludo} cambia solo según la hora (muy buenos días, muy buenas tardes, muy buenas noches) y {nombre} es su nombre. Se usa en WhatsApp, la planilla, el Script y la extensión.
- Al abrir WhatsApp (planilla y extensión) el mensaje completo, presentación y plan, también queda copiado para pegarlo con Ctrl+V.
- Extensión 1.8: guarda el nombre y el mensaje del ejecutivo (permiso storage) para usarlos aunque ClaroGo! no responda. El modo rápido de WhatsApp también se usa desde la planilla cuando la extensión está instalada.

### 17-11-2026: extensión 1.7.1, sin esperas trabadas

- Ninguna pestaña puede dejar la ventanita esperando: cada consulta tiene un límite de tiempo y se ignoran las pestañas dormidas de Edge. El botón de WhatsApp aparece de inmediato (con la presentación) y se completan los planes si ClaroGo! responde. Si la planilla no responde, Enviar a Mi Planilla abre una pestaña nueva.

### 17-11-2026: extensión 1.7, modo rápido de WhatsApp (experimental)

- Si WhatsApp Web ya está abierto, la extensión presiona Nuevo chat, busca el número, abre el chat solo si hay exactamente un resultado y deja el mensaje escrito, sin recargar. Si algo no calza (número que no está en tus chats o contactos, cambio en WhatsApp), recarga la pestaña como antes. El mensaje nunca se envía solo.

### 17-11-2026: Plan Persona Mayor, agenda de llamadas y mensaje de WhatsApp

- Oferta Personas: nueva fila con el Plan Persona Mayor (50 GB, 1.000 minutos y 500 SMS a todo destino, $4.990 por 12 meses y luego $6.990, solo Portabilidad PosPos). Fuente: gráfica enviada por Eduardo el 17-11-2026, guardada en `ofertas/plan-persona-mayor.webp`. Se puede ver en grande, copiar la gráfica y copiar el texto. Va aparte de los planes 5G: no entra a la calculadora ni al Script.
- WhatsApp (planilla y extensión 1.6): el mensaje parte con la presentación del ejecutivo ("Hola, muy buen día, mi nombre es ... Tal como conversamos telefónicamente, le envío la propuesta por este medio. Estoy a su disposición para aclarar cualquiera de las dudas.") y el Plan 500 por defecto. En la planilla se puede cambiar el plan (incluye Persona Mayor) y el nombre antes de enviar.
- Mi Planilla parte siempre sin filtros (todo el historial), aunque el navegador intente recordar los anteriores.
- Agenda de llamadas: botón ⏰ en cada fila (y se ofrece al tipificar Volver a llamar) con día, hora, atajos y observación. A la hora suena un aviso suave (una sola pestaña lo hace sonar), aparece un reloj rojo parpadeando abajo a la izquierda en todas las secciones y el título de la pestaña avisa. Se repite cada 10 minutos hasta marcar Ya llamé. Panel de agenda en la planilla con atrasados, +15 min, Cambiar y Ya llamé. La agenda se exporta a Excel.

### 17-11-2026: ícono de Genesys

- El botón 📞 de cada fila y el botón Pegar desde Genesys usan ahora un ícono naranjo simple que recuerda a Genesys (dibujado para ClaroGo!, no es el logo oficial).

### 17-11-2026: todo el historial por defecto y extensión 1.5

- Mi Planilla abre siempre con Todo el historial a la vista.
- Extensión 1.5: el botón WhatsApp Web abre la pestaña directamente desde la ventanita, sin depender del proceso de fondo. Reutiliza la pestaña de WhatsApp Web abierta o abre una nueva.

### 17-11-2026: aviso de registros de otros días

- Si el período elegido (por ejemplo Hoy) no tiene llamadas pero hay registros de otros días, Mi Planilla lo dice con la cantidad y ofrece botones para ver todo el historial o los últimos 7 días. Los registros no se habían borrado: el filtro Hoy los ocultaba.

### 17-11-2026: extensión 1.4, funciona desde cualquier pestaña

- La extensión busca la pestaña de Genesys aunque estés mirando otra (en cualquier ventana). Prefiere la que estás mirando si es Genesys; si no, la usada más recientemente que traiga teléfono.
- La ventanita muestra arriba la versión instalada.

### 17-11-2026: extensión 1.3, versión visible

- La ventanita de la extensión muestra arriba la versión instalada (por ejemplo v1.3.0), para ver de inmediato si se actualizó.

### 17-11-2026: WhatsApp Web con la oferta

- Mi Planilla: botón de WhatsApp en cada fila. Abre un cuadro para elegir el plan (por defecto el de la fila o el Plan 800), revisar el mensaje (saludo con el nombre del cliente y del ejecutivo, más el detalle del plan) y abrir WhatsApp Web con ese cliente. Anota en Observaciones la hora y el plan enviado.
- Extensión 1.2: botón WhatsApp Web en la ventanita, con los mensajes de los planes tomados de ClaroGo!. Reutiliza la pestaña de WhatsApp Web que ya esté abierta (la más antigua) y si no hay, abre una nueva. Con la extensión instalada, el botón de la planilla también reutiliza esa pestaña. Sin la extensión, la planilla usa siempre la misma pestaña que abrió.

### 16-11-2026: extensión 1.1, elige la pestaña de la planilla

- Al enviar a Mi Planilla, la extensión usa la pestaña de ClaroGo! más antigua que ya esté en la planilla; si no hay, la más antigua que esté en otra sección libre (inicio, galería, etc.) y la lleva a la planilla. Las pestañas en Oferta, PNG, Stock o Script no se tocan: en ese caso abre una pestaña nueva en la planilla. Si la pestaña no responde, abre una nueva desde cero. Siempre termina mostrando la planilla.

### 16-11-2026: Compañía de origen en la vista simple

- Mi Planilla muestra siempre la columna Compañía (de origen) en la fila, sin abrir la ficha. Se ajustaron los anchos: en PC chico se ocultan Hora, Plan y Notas (siguen en la ficha), y en celular se ven Teléfono, Compañía y Tipificación.

### 16-11-2026: extensión ClaroGo! Genesys

- En Genesys los datos del cliente (FONO_CONTACTO, RUT_PERSONA, etc.) están dentro de cuadros de texto, y Ctrl+A no copia lo escrito en ellos. Nueva extensión para Chrome y Edge en la carpeta `extension/`: con un clic en su ícono (o Alt+Shift+G) lee esos cuadros en la llamada, copia los datos y puede enviarlos a Mi Planilla como fila nueva.
- Mi Planilla recibe los datos de la extensión con `window.clarogoDesdeGenesys`.
- Instalación: en chrome://extensions o edge://extensions activar Modo de desarrollador, Cargar descomprimida y elegir la carpeta `extension` (en el PC de Eduardo: Documentos\CLARO\ClaroGo\extension-genesys). Luego fijar el ícono con el botón de extensiones.

### 16-11-2026: lectura de Genesys con Ctrl+A en la llamada

- La planilla ahora lee el texto que copia Ctrl+A y Ctrl+C en una llamada en línea de Genesys (campos CLAVE: y valor). El teléfono sale de FONO_CONTACTO (o Fono1, Fono2, LEGACY_ID). También toma RUT_PERSONA y FIRST/SECOND/THIRD_NAME cuando vienen, la campaña (vNombre_Campana), la compañía de origen (Segment_of_Origin), la oferta de la campaña (Glosa_Descripcion) y la fecha (vContactDate). Los campos vacíos, que Genesys copia con su propio nombre, se ignoran.
- Se dejó de leer el HTML del portapapeles, que traía un número fijo que no era del cliente. Se quitó la opción del archivo guardado.
- Pegar desde Genesys (arriba) crea siempre una fila nueva. El botón 📞 de una fila reemplaza su teléfono por el copiado y completa lo que falte.
- La ficha suma Compañía de origen y Oferta de la campaña, y se exportan a Excel.

### 16-11-2026: botón Genesys en cada fila

- Cada fila de Mi Planilla tiene el botón 📞, siempre visible sin abrir la ficha: pega en esa fila los datos que traiga lo copiado de Genesys (hoy, el teléfono). Solo llena lo vacío y nunca reemplaza lo que ya está escrito.
- Pegar desde Genesys ya no abre la ficha. Se abre solo cuando se presiona ▾.

### 16-11-2026: teléfono desde Genesys

- Genesys guarda el teléfono solo en una etiqueta oculta (la que aparece al pasar el mouse sobre "Mobile Number, Chile"), que Ctrl+A y Ctrl+C no copian como texto. Ahora la planilla lee también el formato HTML que se copia junto al texto, y de ahí saca el teléfono.
- Nuevo botón "Elegir archivo de Genesys" en el cuadro de pegar, para usar la página guardada con Ctrl+S.
- La hora de conexión se lee también en formato de 24 horas.
- Probado con una página real de Genesys enviada por Eduardo (no se guardó en el repositorio).

### 16-11-2026: títulos fijos en la tabla de Stock

- En Stock de Equipos, al bajar por los resultados la fila negra de títulos (Modelo, SKU, Marca, Pie, Cuotas, Total, Stock) queda fija bajo el menú. En celular la tabla se muestra como tarjetas con sus etiquetas, como antes.

### 16-11-2026: sin enlace a la Bandeja

- Se quitó el enlace Bandeja (SharePoint Excel), a pedido de Eduardo. Quedan 7 enlaces.

### 16-11-2026: ficha completa por cliente, planilla y Script conectados, copia cada hora

- Mi Planilla: cada fila tiene una ficha que se abre bajo ella (botón ▾ o clic en el número) con todos los datos que pide el Script de Cierre: nacimiento, correo, número a portar, contacto, validación, tipo de venta, líneas adicionales, equipo, despacho y observaciones con frases rápidas. Al cerrarla, la fila muestra los datos principales. Al pegar desde Genesys la ficha se abre sola.
- Planilla y Script conectados: el botón ▶ carga todos los datos de la fila en el Script y lo deja vinculado. Lo que se completa en el Script se guarda en la misma fila, sea venta o no. Si el Script se usa sin venir de la planilla, al escribir el RUT o el nombre se crea la fila sola.
- Copia automática en silencio cada hora en el navegador (se guardan las de las últimas 24 horas y una por día del último mes). Botón "Copias automáticas" para recuperar clientes que falten (suma, nunca borra) o descargar una copia. Limpiar caché no las borra.
- Exportar a Excel incluye todos los datos de la ficha.

### 16-11-2026: Oferta Personas en dos filas

- Fila 1: los tres planes (500, 800 y 1000). Fila 2: el Plan 500 + Netflix a la izquierda y el área multilínea, con fondo azul propio, con la calculadora al medio y la oferta calculada a la derecha. En celular todo queda en una columna.

### 16-11-2026: enlaces sin Planilla de Trabajo ni Buk

- Se quitaron los enlaces Planilla de Trabajo (ahora se usa Mi Planilla, integrada en el portal) y Buk, a pedido de Eduardo. Quedan 8 enlaces.

### 16-11-2026: reintento al publicar desde el escritorio

- Si alguien publica al mismo tiempo, el programa del escritorio se pone al día y reintenta la subida, en vez de mostrar error.

### 16-11-2026: fecha y hora de actualización del stock

- El recuadro de Stock muestra en grande la fecha y la hora de la actualización, por ejemplo "Lunes 16-11-2026 · 11:01 h". Si se publicó otro día, lo indica debajo.

### 16-11-2026: ícono de escritorio para actualizar el stock

- Nuevo programa `herramientas/actualizar-stock.ps1` con su ícono en el escritorio. Lee el Excel diario, muestra el resumen con la fecha y publica en GitHub con la sesión del computador, sin claves.
- Probado con el Excel del 16-11: genera el mismo stock.csv que el portal, byte a byte, y la publicación real quedó en línea.

### 16-11-2026: entrada directa del administrador

- Nueva dirección de administrador: https://cotizadora.github.io/clarogo/#admin. Pide la clave la primera vez y abre directo Actualizar stock. En ese navegador las veces siguientes entra sin pedir la clave.

### 16-11-2026: menú superior sin desplazamiento

- El menú superior ya no se desplaza de lado. Es una grilla pareja de 12 botones, siempre todos visibles: 12 en una fila en PC ancho, 6 por fila en PC y tablet, 3 por fila en celular y 2 en celulares muy angostos.
- Se agregó Inicio al menú y se quitó Enlaces, porque los enlaces ya están en el inicio. En celular el inicio mantiene el botón Enlaces.

### 16-11-2026: herramientas de stock ocultas

- El botón Actualizar stock ya no se ve para el público. Se activa en un equipo tocando 5 veces la fecha del stock e ingresando la clave de administrador. En el código solo queda su huella SHA-256, no la clave.
- La activación queda guardada en ese navegador y Limpiar caché no la borra.

### 16-11-2026: stock del 16-11 y actualización diaria desde el portal

- datos/stock.csv se reemplazó con `Stock Diario + Planilla de precios 16-11.xlsx` (fuente: archivo enviado por Eduardo; precios de la hoja Planilla 13-11). Quedaron 315 equipos: 130 con stock y 185 vigentes sin stock. No se incluyen 22 productos sin pie o cuota (#N/A).
- Dos SKU venían en dos filas con stock distinto (70011841 y 70016652). Ahora se suma su stock.
- Actualizar stock ahora lee el Excel diario directo y publica para todos con un botón, usando una clave de GitHub guardada solo en el navegador de quien publica.
- La sección Stock muestra siempre, destacada, la fecha de la última actualización (datos/stock-info.json).
- El enlace para crear la clave de GitHub llega con el nombre, el dueño, el vencimiento de un año y el permiso Contents ya puestos.

### 13-11-2026: enlaces en el inicio (PC)

- En PC (pantallas de 900 px o más) los enlaces aparecen en el inicio, debajo del menú, y el botón Enlaces se oculta. Todo cabe sin bajar, probado desde 1000x700 hasta 1920x1000.
- En el inicio se muestra solo el nombre de cada enlace; la descripción aparece al pasar el mouse.
- En celular el inicio queda igual. La sección Enlaces sigue disponible en el menú superior.

### 13-11-2026: Enlaces compactos

- La sección Enlaces pasó de botones grandes a filas compactas (ícono, nombre y descripción corta). Ahora cabe completa en pantalla sin bajar, en PC y en celular.
- En PC se muestra en tres columnas, una por grupo. La Planilla de Trabajo quedó dentro de Canales Críticos.

### 13-11-2026: horario precargado

- Horario Ejecutivos trae precargado el horario de la planilla del 13-11-2026 (12-11 al 29-11) con los 15 ejecutivos, transcrito de la imagen enviada por Eduardo, quien autorizó publicar los nombres. Los RUT no se incluyeron.
- En las semanas completas (16 al 22 y 23 al 29) los 15 ejecutivos dan 42 horas. Esta semana (9 al 15) es parcial porque la planilla parte el jueves 12.
- Pegar un horario nuevo reemplaza los datos precargados.

### 13-11-2026: horario con celdas vacías

- Horario Ejecutivos: una celda vacía cuenta como día sin turno y ya no marca la semana como incompleta.
- Si la planilla no trae algunos días de la semana (por ejemplo, esta semana parte el jueves 12), se avisa arriba de la tabla y el estado dice "Parcial".

### 13-11-2026: Horario Ejecutivos

- Nueva sección "Horario Ejecutivos": se copian los turnos desde la planilla (fila de días y fechas más las filas de ejecutivos) y se pegan con "Pegar horario".
- Tabla tipo Excel por semana (lunes a domingo) con los turnos, horas trabajadas y estado contra la meta de 42 horas: cumple, faltan horas, sobran horas o semana incompleta.
- Cálculo: duración de cada turno menos 1 hora de colación por día trabajado (ajustable). Con ese criterio las semanas completas de la planilla dan 42 horas.
- Los datos quedan solo en el navegador. El RUT no se guarda y ningún nombre queda en el código publicado.
- El menú de inicio se ajustó para que las 13 secciones quepan sin scroll en celulares chicos.

### 13-11-2026: varias pestañas abiertas sin perder registros

- La copia local del navegador ahora también se combina antes de guardar. Una pestaña antigua ya no puede reemplazar lo que guardó otra más nueva.
- Candado entre pestañas del mismo navegador: solo una escribe el archivo a la vez.
- Las pestañas abiertas se actualizan solas cuando otra guarda, sin recargar.
- La barra de guardado avisa cuántas otras pestañas de ClaroGo! están abiertas.
- Criterio: no gana la pestaña, gana cada registro en su versión editada más reciente. Los borrados también llevan fecha de edición, así que una pestaña antigua no los revive.

### 13-11-2026: se quita Prospectos

- Se quitó el acceso "Prospectos" (formulario de campaña digital) de Enlaces, a pedido de Eduardo.

### 13-11-2026: Prospectos y limpieza de caché sin preguntas

- Enlaces: Prospectos ahora abre el formulario para responder (`/viewform`) en vez del editor del formulario (`/edit`).
- Limpiar caché ya no muestra el cuadro de confirmación. Siempre guarda primero la planilla en el archivo del PC, limpia, recarga y avisa "Caché limpiada. Tu planilla está a salvo". La planilla y el archivo elegido nunca se borran.

### 13-11-2026: nuevo formulario de Ingreso de Venta

- El formulario de Google de Ingreso de Venta cambió al enlace indicado por Eduardo (`1FAIpQLSe3nbhazUn9...`). Se usa en la sección Ingreso de Venta y en Enlaces.

### 13-11-2026: lo que se ve es lo que se copia

- Oferta Personas, la calculadora, Oferta PNG y Excepciones de Boletas muestran en la página la misma lámina que se copia: el botón copia esa misma imagen, no una distinta.
- Debajo de cada lámina, "Ver el texto que se copia" muestra el mensaje exacto que copia el botón de texto.
- La calculadora muestra la cotización al lado de las líneas (debajo en celular) y se actualiza al cambiar cada línea.
- Oferta PNG muestra arriba la tabla de precios que se copia.
- Los botones se llaman "Copiar lámina" y "Copiar texto" en todas las secciones.

### 13-11-2026: lámina y texto de la calculadora multilínea

- La lámina de la cotización ahora muestra una tarjeta por línea (plan, gigas, roaming, larga distancia y precio), el total destacado, los íconos de redes sociales, lo que incluyen todas las líneas y la nota de evaluación comercial.
- El texto para WhatsApp detalla cada línea con sus atributos, los totales y lo que incluyen todas las líneas.
- Los botones se llaman "Copiar lámina" y "Copiar texto".

### 13-11-2026: ícono propio

- Nuevo ícono redondo rojo con "G!" para la pestaña, los marcadores y el acceso directo en celular: `favicon.svg`, `favicon-32.png`, `icono-192.png` y `apple-touch-icon.png`. También se agregó a los tutoriales.

### 13-11-2026: vuelve el Plan 500 + Netflix

Fuente: imagen "Plan 500 + Netflix, entretención sin límites" enviada por Eduardo el 13-11-2026.

- Se agregó Plan 500 + Netflix Estándar: $17.990 mensual, 500 GB a alta velocidad, roaming 2 GB + 40 minutos, larga distancia internacional 40 minutos, minutos libres a 300 números y 500 SMS.
- Aparece en Oferta Personas, la calculadora, el Script, Mi Planilla y Preguntas y Respuestas.
- No muestra valor de línea adicional porque la imagen no lo indica. Plan 800 + Netflix y Plan 1000 + Netflix siguen fuera.

### 13-11-2026: paso VDI simplificado

- El paso 1 del Script usa la opción 1 elegida por Eduardo: menciona la Resolución Exenta N.º 566 de SUBTEL, el medio por el que se envió el enlace y confirma que la validación fue exitosa y quedó aprobada.
- Nuevo selector "Enlace de validación enviado por" (correo electrónico, WhatsApp o SMS) en el formulario del Script.

### 13-11-2026: paso VDI en pasado

- El paso 1 del Script de Cierre (Validación de identidad) se lee una vez que el cliente ya validó. Se redactó en pasado, con la misma información, y termina dando paso a la lectura del contrato. El aviso "Leer una vez aprobada la VDI" pasó del paso 2 al paso 1.

### 13-11-2026: Mi Planilla nunca pierde registros

- Guardado en un archivo único del PC (`ClaroGo-planilla-control.json`, sugerido en Documentos). Se elige una sola vez por navegador y se reemplaza en cada guardado, sin acumular copias. Funciona en Chrome y Edge.
- Todos los navegadores del mismo PC que apunten a ese archivo quedan sincronizados. Al sincronizar se mezclan los registros: si uno cambió en dos lados, gana la versión editada más tarde.
- Se guarda solo: a los 4 segundos de cada cambio, cada 30 minutos, al cambiar de sección, al cambiar de pestaña o minimizar y al cerrar el navegador. Requiere que ClaroGo! esté abierto en alguna pestaña.
- Copia local en el navegador además del archivo. Si el archivo está dañado, no se sobrescribe y se avisa.
- Borrar ya no elimina: marca el registro como borrado y se recupera con "Ver borrados". Se quitó el botón "Borrar todo".
- Historial filtrable por período (hoy, 7 días, 30 días, este mes, entre fechas, todo), segmento (campaña y cola), tipificación y texto.
- Limpiar caché ahora guarda la planilla antes y no la borra, ni tampoco el archivo elegido.

### 13-11-2026: Mi Planilla con estilo de hoja de cálculo

- Una línea por registro y sin scroll horizontal: las columnas se ajustan al ancho de la pantalla.
- Estilo de Excel: cuadrícula, encabezado gris, números de fila, celdas sin bordes y celda activa con borde verde. Las ventas se marcan en verde.
- En pantallas medianas se ocultan Hora y Plan. En celular quedan N°, RUT, Nombre, Tipificación y el botón para pasar al Script.
- La campaña y la cola se ven al pasar el mouse sobre el número de fila y siguen saliendo en la exportación a Excel.

### 13-11-2026: Mi Planilla de Control

- Nueva sección "Mi Planilla": en Genesys se hace Ctrl+A y Ctrl+C, y el botón "Pegar desde Genesys" crea una fila con campaña, RUT, nombre, teléfono, cola, fecha y hora.
- El lector se armó con una página de Genesys guardada por Eduardo el 13-11-2026. Usa el título de la interacción (campaña, RUT y nombre separados por |), la línea "Teléfono:", la cola y la línea "Conectado a la conversación". La página original no se subió al repositorio.
- Cada fila se edita libremente y tiene tipificación, plan de interés y notas. Botones por fila: copiar el RUT y abrir el Rutificador, pasar los datos al Script de Cierre y borrar.
- Tipificaciones: Venta, Buzón de voz, Mudo o corta llamada y No molestar (de la Inducción VR de Genesys), más Volver a llamar, No contesta, No interesado, Ya es cliente Claro, Rechazo de evaluación, Número equivocado y Otro.
- Filtros por período, tipificación y búsqueda, resumen de llamadas por tipificación y exportación a Excel (CSV).
- Los datos se guardan solo en el navegador de cada ejecutivo (almacenamiento local). No se envían a ningún servidor.
- Pendiente: la carpeta de recursos de la página guardada no venía, así que no se pudo revisar el panel interno de Scripts de Genesys ni la lista de códigos de conclusión.

### 13-11-2026: nuevo Script de Cierre de Ventas

Fuente: planilla de Google Sheets "Cierre de ventas, Portabilidades conectados" indicada por Eduardo el 13-11-2026.

- El Script de Validación se reemplazó por el Script de Cierre de Ventas: validación de identidad (VDI), documentación, confirmación de datos, plan contratado, planes adicionales, activación (PortIn, Migración o Línea nueva), equipo, dirección y tiempo de despacho, y despedida.
- Arriba hay un formulario con los datos de la venta y el guion se completa solo. Los datos que faltan aparecen marcados en amarillo. Los pasos de adicionales y equipo aparecen solo si se completan.
- El plan, los valores, el roaming y la larga distancia salen de la Oferta Personas vigente.
- Se quitó la carga rápida desde Excel. Eduardo configurará más adelante la carga de datos desde Genesys.
- La planilla de origen trae datos reales de una clienta. No se copiaron al portal.

### 13-11-2026: se retiran los planes con Netflix

- Eduardo confirmó que los planes con Netflix (Plan 500, 800 y 1000 + Netflix) ya no van. Se quitaron de Oferta Personas, la calculadora, el Script y Preguntas y Respuestas.
- Quedan solo Plan 500, Plan 800 y Plan 1000 con los precios de las imágenes del 13-11-2026.

### 13-11-2026: precios Planes 5G, adicionales, calculadora y enlaces nuevos

Fuente: imágenes "Planes 5G Claro" y "Planes Adicionales Claro" enviadas por Eduardo el 13-11-2026.

| Plan | Meses 1 a 6 | Desde el mes 7 | Línea adicional |
|---|---|---|---|
| Plan 500 | $5.994 | $9.990 | $4.990 por 6 meses, después $8.990 |
| Plan 800 | $7.923 | $12.990 | $6.990 por siempre |
| Plan 1000 | $16.990 | $17.990 | $4.990 por 6 meses, después $6.990 |

- Los planes con Netflix siguen con el cargo fijo del documento Producto Móvil ($17.990, $20.990 y $25.990), porque las imágenes no los incluyen.
- Nueva calculadora de líneas en Oferta Personas: cada línea puede ser un plan base distinto o una línea adicional. Muestra el total de los meses 1 a 6 y desde el mes 7, avisa si una adicional no tiene su plan base, y copia la cotización como imagen o mensaje.
- Se agregaron 5G y llamadas ilimitadas a los atributos de cada plan.
- Enlaces: Genesys pasa a `login.mypurecloud.com` (org clarochilepersonas) y Front FVC pasa a `fvc-dev.clarovtrcloud.com`, según indicó Eduardo.

### 13-11-2026: Oferta Personas más completa

Fuente indicada por Eduardo: los documentos adjuntos (`PRODUCTO MÓVIL 14082026.pdf` y `producto-movil.md`). Los valores de la página de Claro no se usan, porque difieren de los documentos.

- Precios sin cambios: Plan 500 $9.990, Plan 800 $12.990, Plan 1000 $17.990 y con Netflix $17.990, $20.990 y $25.990 (cargo fijo normal).
- Cada tarjeta ahora muestra los íconos de WhatsApp, Instagram, Facebook, TikTok y X, y los atributos de los documentos: internet, minutos, 500 SMS a todo destino, roaming en 51 países los 365 días, larga distancia internacional, Netflix cuando corresponde, Claro Drive 100 GB gratis, Claro Club, equipos hasta 24 cuotas sin interés, cobro de minutos y SMS adicionales y uso justo.
- La imagen que se copia y el mensaje para WhatsApp incluyen esos mismos atributos.
- La portada vuelve a ser clara en PC (pantallas de 900 px o más). En celular sigue la versión oscura.

### 12-11-2026 (séptima entrega): ClaroGo! 2.0

- Miniatura nueva para compartir por WhatsApp: `clarogo-2026.png` (1200x630, 130 KB). Reemplaza a `og-preview.png`, que era la imagen del sitio antiguo y sigue guardada en `original/`.
- Se completaron los metadatos para compartir (dirección, tipo y tamaño de la imagen).
- Portada renovada con fondo oscuro y la marca "ClaroGo! 2.0 · 2026".
- El menú de inicio se ajusta al alto de la pantalla y se ve completo sin scroll. Probado en 320x520, 360x640 y 1366x640.
- La firma queda en un marco fijo al pie de todas las secciones.

### 12-11-2026 (sexta entrega): Oferta PNG pasa a la oferta PYME

Fuente: imagen "Oferta Móvil PYME, RUT mayor a 50 millones" enviada por Eduardo el 12-11-2026. La imagen no trae fecha de vigencia.

| Plan | Portabilidad hasta 3 líneas | Portabilidad desde 4 líneas |
|---|---|---|
| Plan L | $7.000 + IVA | $6.000 + IVA |
| Plan XL | $7.500 + IVA | $6.500 + IVA |
| Plan Premium Pro | $9.000 + IVA | $8.000 + IVA |

- Se eliminaron los planes PNG antiguos (Plan S, Max L, Max XL y Max Libre Pro, individuales y multilínea).
- La sección calcula el total según las líneas a portar. Supuesto: desde 4 líneas, el valor menor se aplica a todas las líneas.
- La imagen no indica gigas, minutos ni duración del precio, por eso la sección no los muestra.
- Se agregó una pregunta sobre la oferta PYME en Preguntas y Respuestas.

### 12-11-2026 (quinta entrega): se retiran los planes antiguos

Fuente: Eduardo confirmó el 12-11-2026 que los planes con letras ya no existen.

- Oferta Personas: se eliminó la "Oferta anterior del portal" (Max M, Max L Libre, Max XL Libre, Max Libre Pro, sus variantes de Línea Nueva y Port. Prepago, el adicional Max M y Plan Persona Mayor). Quedan solo Plan 500, Plan 800 y Plan 1000, con y sin Netflix.
- Script: la lista de planes ahora es la misma de Oferta Personas y muestra el cargo fijo normal. Ya no muestra precio promocional, valor desde el mes 7 ni redes sociales, porque no hay fuente vigente para esos datos.
- Oferta PNG: sigue con sus planes antiguos (S, Max L, Max XL, Max Libre Pro), ahora con aviso de "sin verificar". Falta confirmar si también dejaron de existir.
- Los planes retirados siguen disponibles en `original/oferta.html` y `original/Script.html`.

### 12-11-2026 (cuarta entrega): stock del 12-11

- datos/stock.csv se reemplazó con el archivo `Stock Diario, Planilla de precios 12-11.xlsx` que envió Eduardo.
- Quedaron 316 equipos: 131 con stock (hoja Stock) y 185 vigentes sin stock (hoja Planilla), para que al buscarlos aparezcan como sin stock.
- El nombre de cada equipo es el Modelo Comercial de la Planilla. Pie y 18 cuotas son los valores referenciales de Financiamiento Portabilidad.
- No se incluyeron 22 productos con stock que en el Excel no traen precio (#N/A): tablets, routers y equipos MDT, LS o ECOM.
- No se incluyeron los 508 equipos marcados como Antiguo en la Planilla.

### 12-11-2026 (tercera entrega): revisión de la oferta y Preguntas y Respuestas

Fuente indicada por Eduardo: `PRODUCTO MÓVIL 14082026.pdf` (Entrenamiento Técnico Comercial, 100 láminas) y los cuatro resúmenes de la carpeta "MD DE APOYO PRODUCTOS Y PROCESOS". Leídos el 12-11-2026.

- Oferta Personas: se agregó el bloque "Planes Libres vigentes" con Plan 500, Plan 800 y Plan 1000, y sus versiones con Netflix, tal como aparecen en las láminas 11 a 13 del PDF. Los valores son cargo fijo normal, sin descuentos.
- Oferta Personas: los planes que traía el sitio antiguo (Max M, Max L Libre, Max XL Libre, Max Libre Pro, Persona Mayor y sus variantes) quedaron bajo el título "Oferta anterior del portal" con un aviso de "sin verificar". No se borraron ni se cambiaron sus valores.
- Script: se agregó un aviso en el paso 4, porque su lista de planes es la del sitio antiguo.
- Nueva sección "Preguntas y Respuestas" con 61 preguntas en 12 categorías, con buscador y fuente en cada respuesta.

### 12-11-2026 (segunda entrega): portal nuevo integrado

- `index.html` se rehízo completo: una sola dirección con todas las secciones (Stock, Oferta Personas, Oferta PNG, Script, Ingreso de Venta, Enlaces, Galería, Excepciones de Boletas, Tutoriales, Audios y sugerencias por WhatsApp). Ya no carga nada desde Neocities.
- Se eliminaron las dependencias externas: Google Fonts, Tailwind por CDN, html2canvas y Font Awesome. Las capturas de tarjetas ahora se dibujan con canvas propio.
- El stock salió del código y pasó a `datos/stock.csv` (754 equipos, los mismos valores del original). Se agregó la herramienta "Actualizar stock".
- Las imágenes de la galería pasaron de 51 MB a 3,8 MB en total.
- Los precios, planes, textos del Script y la tabla de Excepciones de Boletas son los mismos del original. No se cambió ningún valor.
- La sección Enlaces se integró desde `claro-catalogo.neocities.org/Link`.
- La limpieza de caché quedó como botón manual en el pie de página, con confirmación. Usa las mismas funciones del original. En el original estaba en una pantalla que no se mostraba.

No se trasladó al portal nuevo (sigue disponible en `original/`):

- El módulo "Black Sale 2026" del Stock, porque la campaña venció el 05-04-2026.
- La cuenta regresiva del pie de página.
- Los sonidos al pasar el cursor y al capturar, y las ondas animadas de la portada.

### 12-11-2026 (primera entrega)

- Se descargó el sitio original desde Neocities y se guardó en `original/`.
- Se creó el repositorio público `cotizadora/clarogo` y se activó GitHub Pages desde la rama `main`.

## Cambios de precios y planes

| Fecha | Cambio | Fuente |
|---|---|---|
| 12-11-2026 | Se agregan Plan 500 ($9.990), Plan 800 ($12.990), Plan 1000 ($17.990), Plan 500 + Netflix ($17.990), Plan 800 + Netflix ($20.990) y Plan 1000 + Netflix ($25.990) como cargo fijo normal | `PRODUCTO MÓVIL 14082026.pdf`, láminas 11 a 13 |

No se modificó ningún valor que ya existía.

## Pendientes

- **Promociones vigentes.** El PDF solo trae cargos fijos sin descuento y remite al "Plan Comercial vigente" (ID Clave Claro 335). Sin ese documento no se pueden actualizar los precios promocionales, los adicionales ni la Oferta PNG.
- Con el Plan Comercial vigente: decidir si se elimina la "Oferta anterior del portal" y actualizar la lista de planes del Script.
- La tabla de Excepciones de Boletas no aparece en el PDF. Lo único que dice sobre deuda es que una deuda vencida con Claro mayor a $50.000 debe pagarse antes de contratar. Falta la fuente de la tabla.
- Los resúmenes de apoyo mencionan el derecho a retracto de 10 días y la plataforma "No Molestar". No se incluyeron en Preguntas y Respuestas porque no aparecen en el PDF.
- Las preguntas de Genesys, Front Comercial y Técnicas de venta salen de los resúmenes, no de los PDF originales.
- Buscar la oferta pública en el sitio oficial de Claro Chile, citando fecha de consulta.
- Diferencias que ya venían en el original y hay que aclarar con fuente:
  - Max L Libre aparece con 600 GIGAS en Oferta Personas y con 300 GB en el Script. Max XL Libre aparece con 1.000 GIGAS y 500 GB.
  - Línea Nueva de Max M dice 30% de descuento en Oferta Personas y 35% en el Script.
- Stock: los datos son los del sitio original. Falta una carga actualizada.
- La sección Preguntas y Respuestas publica contenido de entrenamiento interno en un sitio público. Revisar si alguna respuesta debe quitarse.
- Decidir si vuelve la cuenta regresiva del pie de página.
- Las imágenes originales de la galería (4384 px, 51 MB) no se subieron al repositorio. Siguen en Neocities.
- No se probó en un teléfono real: copiar imágenes al portapapeles, el formulario de Google incrustado y la limpieza de caché.
- Aclarar qué significa "encode" en el pedido original.

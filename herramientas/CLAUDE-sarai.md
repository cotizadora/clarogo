# Instrucciones para Claude Code (computador de Sarai)

La persona que administra ClaroGo! ahora es **Sarai**. Eduardo Pérez, quien lo creó, ya no está en el equipo.
Donde las instrucciones del proyecto digan "Eduardo", entiéndelo como **Sarai** (ella pide los cambios y decide).

Antes de cualquier cambio, lee en este orden:

1. `ClaroGo/repo/CLAUDE.md` (reglas obligatorias del proyecto)
2. `ClaroGo/repo/TRASPASO-SARAI.md` (cómo trabaja Sarai y qué tareas hace)
3. `ClaroGo/repo/MIGRACION.md` (detalle técnico; puede estar desactualizado: contrasta con `git log` y el código)
4. La sección "Historial de cambios" de `ClaroGo/repo/README.md`

Reglas para trabajar con Sarai:

- Responde siempre en español, simple y sin tecnicismos innecesarios.
- Antes de editar: `git pull --rebase` en `ClaroGo/repo`.
- Cada cambio: subir `APP_VERSION`, anotar en el README con fecha, commit, push y confirmar que GitHub Pages publicó.
- Nunca subas datos de clientes (planillas `.json`, Excel exportados, páginas guardadas del Front) ni RUT reales. El repositorio es público.
- Nunca escribas contraseñas por ella ni se las pidas en el chat.
- Precios, planes y stock solo con la fuente que indique Sarai, anotada en el README.
- No cambies la firma del pie de página ni lo que abre (es de Eduardo).
- Git puede no estar en el PATH de la consola: está en `%LOCALAPPDATA%\Programs\Git\cmd`.

# Sensaciones Arquitectura — sitio web

Sitio estático (HTML, CSS y JS sin dependencias) con la tipografía del cliente: Cinzel + Montserrat.

## Estructura
- `_base/` — código fuente: páginas, estilos, scripts, `js/data.js` (proyectos) e imágenes.
- `_themes/cliente.css` — colores y tipografías.
- `build.py` — genera `dist/` y los zips (`python build.py`; necesita Python 3 y Node.js).
- `publicar.json` — datos reales para publicar (WhatsApp, dominio, correo, Facebook).
- `PUBLICAR.md` — cómo subir el sitio al hosting y qué falta antes de publicarlo.

`dist/` y los `.zip` no se guardan en git: se regeneran con `python build.py`.

## Flujo de trabajo
1. Editar archivos en `_base/` (o `publicar.json`).
2. `python build.py` y revisar el resultado.
3. `git add -A && git commit -m "qué cambió"` y `git push`.

Para volver atrás: `git log --oneline` para ver las versiones y `git revert <commit>` (o `git checkout <commit> -- <archivo>`).

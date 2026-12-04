# Cómo publicar la web de Sensaciones

## Qué zip usar
Elige **uno** de los dos (solo cambia la tipografía):

| Zip | Tipografías |
|---|---|
| `sensaciones-propuesta-publicar.zip` | Unbounded + Archivo (la del diseño original) |
| `sensaciones-cliente-publicar.zip` | Cinzel + Montserrat (cercana a la marca del cliente) |

Los zips **sin** `-publicar` son borradores para revisar: tienen `noindex` (Google no los muestra) y avisos internos.
No los subas como sitio definitivo.

## Antes de subirlo: lo que falta
Estos datos solo los tiene el cliente. Se escriben en `publicar.json` y se vuelve a generar todo con `python build.py`
(en esta carpeta; necesita Python 3 y Node.js). Si un dato está vacío, el sitio se genera igual, pero **sin** ese elemento.

| Dato | Campo en `publicar.json` | Si falta |
|---|---|---|
| **WhatsApp** (con código de país, ej. `50255551234`) | `whatsapp` | **Todos los botones «Cotizar» van a un número de muestra que no existe.** |
| **Proyectos y fotos reales** | editar `_base/js/data.js` y `_base/img/`, luego `"contenido_real": true` | Se publicarían proyectos y fotos de muestra (generadas con IA) como si fueran del estudio. |
| Dominio (`https://midominio.com`) | `dominio` | Sin `sitemap.xml`, `canonical` ni imagen completa al compartir el enlace. |
| Correo | `correo` | Se omite la fila de correo en Contacto. |
| Facebook (dirección completa) | `facebook` | Se omite el icono del pie. |
| Reseñas reales de Google | pedírselas a quien arma la web | Se omite la sección de opiniones (las preguntas frecuentes sí salen). |

También hay que **validar con el cliente** el proceso de avalúo (pestaña de «Cómo trabajamos») y las respuestas de preguntas frecuentes.

`"indexar": false` en `publicar.json` oculta el sitio de Google: sirve para subir una demo antes de que el contenido sea real.

## Cómo subirlo
El zip trae `index.html` en la raíz, así que se extrae directamente en la carpeta pública del hosting. No hay nada que compilar.

- **Hosting con cPanel:** Administrador de archivos → `public_html` → Cargar el zip → Extraer. Comprueba que `index.html` quede directamente en `public_html` y no dentro de otra carpeta.
- **Netlify:** descomprime el zip y arrastra la carpeta a <https://app.netlify.com/drop>.
- **Cloudflare Pages:** Workers y Pages → Crear → Pages → Subir activos, y sube la carpeta descomprimida.
- **Vercel:** dentro de la carpeta descomprimida, `vercel --prod`.
- **GitHub Pages:** sube el contenido a un repositorio y activa Pages.

Para **solo mostrarlo**, también funciona abrir `index.html` con doble clic (las tipografías necesitan internet).

El zip incluye `.htaccess` (hosting Apache/cPanel: compresión, caché y página 404) y `_headers` (Netlify/Cloudflare).
Cada hosting usa el suyo e ignora el otro. Si al subirlo en cPanel aparece «Error 500», borra `.htaccess`: el sitio funciona igual sin él.

## Después de publicar
1. Abre cada página y prueba un botón de WhatsApp desde el celular.
2. Comparte el enlace por WhatsApp para ver la vista previa (necesita el dominio configurado).
3. Google Search Console: agrega el sitio y envía `sitemap.xml`.
4. Crea o vincula el perfil de Google Business.
5. Si tu hosting ya tiene certificado https, descomenta las 3 líneas de redirección al final de `.htaccess`.

## Cambiar proyectos o fotos más adelante
Edita `_base/js/data.js` (textos y fotos de cada proyecto), copia las fotos nuevas a `_base/img/` (JPG, unos 1568 px de ancho)
y corre `python build.py`. Se regeneran los cuatro zips y las páginas de cada categoría.

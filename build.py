"""Arma las versiones de la web de Sensaciones y las comprime.

Uso:  python build.py      (necesita Node.js para leer js/data.js)

Por cada tipografía (propuesta / cliente) genera DOS zips:
  sensaciones-<v>.zip             BORRADOR para revisar: con noindex, avisos y LEEME.
  sensaciones-<v>-publicar.zip    FINAL para subir al hosting: index.html queda en la raíz del zip.

Los datos reales (dominio, WhatsApp, correo, Facebook) se escriben en publicar.json.
Las páginas de cada categoría (proyectos-*.html) se generan desde _base/partials/categoria.html
con los datos de _base/js/data.js; la página 404 sale de _base/partials/404.html.
"""
import datetime
import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
BASE = ROOT / "_base"
THEMES = ROOT / "_themes"
DIST = ROOT / "dist"
PUBLISH_DIST = DIST / "publicar"
CONFIG_FILE = ROOT / "publicar.json"

PRECONNECT = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
)

VARIANTS = {
    "propuesta": {
        "nombre": "PROPUESTA",
        "fuentes": "Unbounded (títulos) + Archivo (texto)",
        "link": "https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,300..700;1,300..700"
                "&family=Unbounded:wght@200..700&display=swap",
        "nota": "Es la tipografía del diseño original de Pencil: ancha y moderna.",
    },
    "cliente": {
        "nombre": "CLIENTE",
        "fuentes": "Cinzel (títulos) + Montserrat (texto)",
        "link": "https://fonts.googleapis.com/css2?family=Cinzel:wght@400..700"
                "&family=Montserrat:ital,wght@0,200..700;1,200..700&display=swap",
        "nota": "Se acerca a la marca del afiche: serifa clásica como el logo y sans geométrica "
                "como «Nuestros servicios». Son equivalentes gratuitas; si el cliente tiene sus "
                "tipografías exactas, solo hay que cambiar dos variables (ver abajo).",
    },
}

README = """# Sensaciones — sitio web (versión {nombre})

Tipografías: **{fuentes}**.
{nota}

> Es un **borrador para elegir**: las fotos son de muestra (generadas con IA), salvo el primer
> antes/después. Los nombres, medidas y fechas de los proyectos son de ejemplo.

## Cómo verlo
Abre `index.html` con doble clic (o sirve la carpeta con cualquier servidor estático).
Las tipografías se cargan desde Google Fonts, así que hace falta internet la primera vez.

## Páginas
- `index.html` — inicio: portada, servicios, proyectos, antes y después, proceso, opiniones, preguntas y cotización.
- `proyectos.html` — selector de categorías a pantalla completa (acordeón diagonal).
- Una página por categoría, con su propio título y descripción para Google:
{paginas}
  Cada proyecto se abre en su ficha y tiene enlace directo, por ejemplo `proyectos-residencias.html#casa-en-la-montana`.

## Archivos
- `css/styles.css` — estilos compartidos. `css/theme.css` — **tipografías y carácter de los títulos** (lo único que cambia entre versiones).
- `js/data.js` — **todo lo que se edita**: WhatsApp, correo, categorías, proyectos y pares de antes/después.
- `js/main.js`, `js/proyectos.js`, `js/categoria.js` — comportamiento (deslizador, acordeón, fichas, galería, formulario, botón de WhatsApp).
- `img/` — fotos optimizadas, logo, favicon e imagen para compartir.

## Para agregar o cambiar un proyecto
En `js/data.js`, dentro de `projects`, copia un bloque y cambia `slug` (sin espacios ni tildes), `cat`
(`casas`, `locales`, `oficinas`, `remodelaciones` o `dron`), los datos y las fotos (`images`).
La página de la categoría lo muestra sola. Si cambias el **nombre o la descripción de una categoría**,
vuelve a generar las páginas con `python build.py` (en la carpeta del código fuente).

## Por validar con el cliente
- Número de WhatsApp, correo y Facebook (`js/data.js` y enlace de Facebook en el pie).
- Nombres, datos y fotos reales de los proyectos; datos del antes/después.
- Proceso de **avalúo** (pestaña en «Cómo trabajamos») y respuestas de **preguntas frecuentes**.
- Reseñas reales de Google y la calificación (hoy dice «★ 0.0»).
- Credenciales que se puedan mostrar (colegiado, valuador autorizado).

## Para publicar
Este zip es el **borrador**: tiene `noindex` y avisos para revisar. La versión lista para subir al
hosting es `sensaciones-{key}-publicar.zip`: sin `noindex`, con página 404, `robots.txt`, archivos
optimizados e `index.html` en la raíz. Los datos reales (dominio, WhatsApp, correo, Facebook) se
escriben en `publicar.json` del código fuente y se vuelve a correr `python build.py`.

## Cambiar de tipografía
En `css/theme.css` cambia `--font-display` (títulos) y `--font-body` (texto), y en cada `.html`
cambia el `<link>` de Google Fonts por el de las nuevas. Ajusta `--d-track`, `--d-scale` y
`--hero-em` si la tipografía es más ancha o angosta.
"""

# Valores de muestra que build.py reconoce (y reemplaza cuando hay datos reales en publicar.json)
SAMPLE_WA = "50200000000"
SAMPLE_PHONE_TEXT = "+502 0000 0000"
SAMPLE_EMAIL = "correo@dominio.com"

# Configuración para hosting Netlify / Cloudflare Pages (otros hosting la ignoran)
HEADERS_FILE = """/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/img/*
  Cache-Control: public, max-age=604800
/css/*
  Cache-Control: public, max-age=31536000, immutable
/js/*
  Cache-Control: public, max-age=0, must-revalidate
"""

# Configuración para hosting Apache / cPanel (otros hosting la ignoran)
HTACCESS_FILE = """# Sensaciones: configuración para hosting Apache / cPanel.
# Si al subir el sitio aparece "Error 500", borra este archivo: el sitio funciona igual sin él.

ErrorDocument 404 /404.html

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/javascript application/javascript application/json application/xml image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresDefault "access plus 0 seconds"
  ExpiresByType image/jpeg "access plus 1 week"
  ExpiresByType image/png "access plus 1 week"
  ExpiresByType image/svg+xml "access plus 1 week"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType text/javascript "access plus 0 seconds"
  ExpiresByType application/javascript "access plus 0 seconds"
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  <FilesMatch "\\.css$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>

# Para obligar a usar https, quita el # de las 3 líneas siguientes (solo si tu hosting ya tiene certificado SSL):
# RewriteEngine On
# RewriteCond %{HTTPS} off
# RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
"""


def esc(value) -> str:
    return html.escape(str(value), quote=True)


def icon(name: str, cls: str = "") -> str:
    return f'<svg class="ic {cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


def write(path: Path, text: str) -> None:
    """Escribe siempre con saltos de línea \\n (también en Windows)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)


def digest(data: bytes) -> str:
    return hashlib.sha1(data).hexdigest()[:8]


def load_data(path: Path = None) -> dict:
    """Lee window.SENSACIONES de js/data.js usando Node (el archivo es JavaScript, no JSON)."""
    code = ("global.window={};require(require('path').resolve(process.argv[1]));"
            "process.stdout.write(JSON.stringify(window.SENSACIONES))")
    out = subprocess.run(["node", "-e", code, str(path or BASE / "js" / "data.js")],
                         capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(out.stdout)


def meta_description(text: str, limit: int = 158) -> str:
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def card(p: dict, i: int) -> str:
    src, alt = p["images"][0]
    return (
        f'        <button class="pcard" type="button" data-slug="{esc(p["slug"])}" aria-expanded="false" '
        f'aria-controls="ficha" style="--i:{i % 3}"><img src="{esc(src)}" alt="{esc(alt)}" loading="lazy">'
        f'<span class="pcard-body"><span><span class="nm">{esc(p["name"])}</span>'
        f'<span class="mt">{esc(p["place"])} · {esc(p["year"])}</span></span>'
        f'<span class="pcard-pill">Ver ficha {icon("chevron-down", "ic-down")}{icon("chevron-up", "ic-up")}</span></span></button>'
    )


def category_pages(data: dict) -> dict:
    """Devuelve {nombre_de_archivo: html} para cada categoría."""
    template = (BASE / "partials" / "categoria.html").read_text(encoding="utf-8")
    cats = data["categories"]
    by_id = {c["id"]: c for c in cats}
    pages = {}
    for c in cats:
        projects = [p for p in data["projects"] if p["cat"] == c["id"]]
        tabs = "\n".join(
            f'        <a class="tab" href="{esc(o["page"])}"'
            + (' aria-current="page"' if o["id"] == c["id"] else "")
            + f'>{esc(o["name"])}</a>'
            for o in cats
        )
        cards = "\n".join(card(p, i) for i, p in enumerate(projects)) or \
            '        <p class="empty">Pronto agregaremos proyectos en esta categoría.</p>'
        nxt = by_id[c["next"]]
        values = {
            "TITLE": f'{c["name"]} en Quetzaltenango | Proyectos | Sensaciones',
            "META": meta_description(c["description"]),
            "NAME": c["name"],
            "ID": c["id"],
            "DESC": c["description"],
            "OG_IMAGE": c["cover"],
            "NEXT_HREF": nxt["page"],
            "NEXT_NAME": nxt["name"],
        }
        page = template
        for key, val in values.items():
            page = page.replace("{{" + key + "}}", esc(val))
        page = page.replace("{{TABS}}", tabs).replace("{{CARDS}}", cards)
        pages[c["page"]] = page
    return pages


# ==========================================================================
#  BORRADOR (para revisar)
# ==========================================================================
def build(name: str, cfg: dict, pages: dict, data: dict) -> Path:
    out = DIST / f"sensaciones-{name}"
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(BASE, out, ignore=shutil.ignore_patterns("partials"))
    shutil.copyfile(THEMES / f"{name}.css", out / "css" / "theme.css")
    for filename, content in pages.items():
        (out / filename).write_text(content, encoding="utf-8")

    sprite = (BASE / "partials" / "sprite.svg").read_text(encoding="utf-8")
    fonts = PRECONNECT + f'  <link rel="stylesheet" href="{cfg["link"]}">'
    for page in out.glob("*.html"):
        text = page.read_text(encoding="utf-8")
        text = text.replace("<!--FONTS-->", fonts).replace("<!--SPRITE-->", sprite)
        page.write_text(text, encoding="utf-8")

    lista = "\n".join(f'  - `{c["page"]}` — {c["name"]}' for c in data["categories"])
    (out / "LEEME.md").write_text(README.format(paginas=lista, key=name, **cfg), encoding="utf-8")
    return out


def zip_dir(folder: Path, target: Path) -> None:
    """Zip con una carpeta al nivel superior (para revisar)."""
    if target.exists():
        target.unlink()
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file():
                z.write(f, Path(folder.name, f.relative_to(folder)).as_posix())


# ==========================================================================
#  FINAL (para publicar)
# ==========================================================================
def load_conf() -> dict:
    """Lee y valida publicar.json."""
    conf = {"dominio": "", "whatsapp": "", "correo": "", "facebook": "", "indexar": True, "contenido_real": False}
    if CONFIG_FILE.exists():
        conf.update(json.loads(CONFIG_FILE.read_text(encoding="utf-8")))

    conf["dominio"] = str(conf["dominio"]).strip().rstrip("/")
    if conf["dominio"] and not re.fullmatch(r"https?://[A-Za-z0-9.-]+(:\d+)?", conf["dominio"]):
        sys.exit("publicar.json → «dominio» debe verse así: https://sensaciones.com (sin ruta al final)")

    conf["whatsapp"] = re.sub(r"\D", "", str(conf["whatsapp"]))
    if conf["whatsapp"] and len(conf["whatsapp"]) <= 8:
        sys.exit("publicar.json → «whatsapp» necesita el código de país, ej. 50255551234 (Guatemala = 502)")
    if len(conf["whatsapp"]) > 15:
        sys.exit("publicar.json → «whatsapp» es demasiado largo (máximo 15 dígitos)")

    conf["correo"] = str(conf["correo"]).strip()
    if conf["correo"] and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", conf["correo"]):
        sys.exit("publicar.json → «correo» no parece una dirección válida")

    conf["facebook"] = str(conf["facebook"]).strip()
    if conf["facebook"] and not re.match(r"https?://", conf["facebook"]):
        sys.exit("publicar.json → «facebook» debe ser la dirección completa (https://facebook.com/...)")
    return conf


def phone_pretty(digits: str) -> str:
    if len(digits) == 11 and digits.startswith("502"):
        return f"+502 {digits[3:7]} {digits[7:]}"
    return "+" + digits


def minify_css(css: str) -> str:
    """Quita comentarios y espacios sobrantes sin tocar los textos entre comillas."""
    strings, out, i, n = [], [], 0, len(css)
    while i < n:
        c = css[i]
        if c == "/" and css.startswith("/*", i):
            end = css.find("*/", i + 2)
            i = n if end < 0 else end + 2
            out.append(" ")
        elif c in "\"'":
            j = i + 1
            while j < n and css[j] != c:
                j += 2 if css[j] == "\\" else 1
            strings.append(css[i:j + 1])
            out.append(f"\x00{len(strings) - 1}\x00")
            i = j + 1
        else:
            out.append(c)
            i += 1
    text = re.sub(r"\s+", " ", "".join(out))
    text = re.sub(r" ?([{};,>]) ?", r"\1", text)
    text = text.replace(": ", ":").replace(";}", "}").strip()
    return re.sub(r"\x00(\d+)\x00", lambda m: strings[int(m.group(1))], text)


def compact_html(text: str) -> str:
    """Quita comentarios, sangrías y líneas vacías (no cambia cómo se ve la página)."""
    text = re.sub(r"<!--(?!\[).*?-->", "", text, flags=re.S)
    text = re.sub(r"[ \t]+$", "", text, flags=re.M)
    text = re.sub(r"^[ \t]+", "", text, flags=re.M)
    text = re.sub(r"\n{2,}", "\n", text)
    return text.strip() + "\n"


def gate(text: str, name: str, keep=None) -> str:
    """Bloques <!--PUB:nombre-->…<!--/PUB:nombre-->: se quitan, o se transforman con keep(contenido)."""
    pattern = re.compile(rf"<!--PUB:{name}-->(.*?)<!--/PUB:{name}-->", re.S)
    return pattern.sub((lambda m: keep(m.group(1))) if keep else "", text)


def seo_tags(text: str, filename: str, conf: dict) -> str:
    """og:site_name y twitter:card siempre; canonical, og:url y og:image completa si hay dominio."""
    dom = conf["dominio"]
    extra = ['<meta property="og:site_name" content="Sensaciones Arquitectura">',
             '<meta name="twitter:card" content="summary_large_image">']
    if dom:
        url = dom + "/" if filename == "index.html" else f"{dom}/{filename}"
        text = re.sub(r'(<meta property="og:image" content=")(?!https?://)([^"]+)(")',
                      lambda m: f"{m.group(1)}{dom}/{m.group(2)}{m.group(3)}", text)
        extra = [f'<meta property="og:url" content="{url}">'] + extra + [f'<link rel="canonical" href="{url}">']
    tags = "\n  ".join(extra)
    return re.sub(r'(<meta property="og:image" content="[^"]*">)', lambda m: m.group(1) + "\n  " + tags, text, count=1)


def patch_jsonld(text: str, conf: dict) -> str:
    m = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', text, re.S)
    if not m:
        return text
    d = json.loads(m.group(2))
    dom = conf["dominio"]
    if dom:
        d["url"] = dom + "/"
        d["image"] = f"{dom}/{d['image']}"
    else:
        d.pop("image", None)  # una dirección de imagen relativa no es válida en datos estructurados
    if conf["whatsapp"]:
        d["telephone"] = "+" + conf["whatsapp"]
    if conf["correo"]:
        d["email"] = conf["correo"]
    if conf["facebook"]:
        d["sameAs"].append(conf["facebook"])
    return text[:m.start(2)] + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + text[m.end(2):]


def publish_page(text: str, filename: str, cfg: dict, conf: dict, sprite: str, css_name: str, assets: dict) -> str:
    is404 = filename == "404.html"
    fonts = PRECONNECT + f'  <link rel="stylesheet" href="{cfg["link"]}">'
    text = text.replace("<!--FONTS-->", fonts).replace("<!--SPRITE-->", sprite)

    # Contenido que todavía no existe: se omite en vez de publicar un dato falso
    if conf["facebook"]:
        text = gate(text, "facebook",
                    lambda s: s.replace('href="#"', f'href="{conf["facebook"]}" target="_blank" rel="noopener"'))
    else:
        text = gate(text, "facebook")
    text = gate(text, "email", (lambda s: s.replace(SAMPLE_EMAIL, conf["correo"])) if conf["correo"] else None)
    text = gate(text, "reviews")
    text = text.replace('aria-labelledby="t-opiniones"', 'aria-labelledby="t-faq"')
    if conf["whatsapp"]:
        text = text.replace(SAMPLE_PHONE_TEXT, phone_pretty(conf["whatsapp"]))

    # Un solo CSS minificado y scripts con huella (el navegador los renueva solo cuando cambian)
    text = re.sub(r'<link rel="stylesheet" href="css/styles\.css">\s*<link rel="stylesheet" href="css/theme\.css">',
                  f'<link rel="stylesheet" href="{css_name}">', text)
    for old, new in assets.items():
        text = text.replace(f'src="{old}"', f'src="{new}"')

    if not is404:
        robots = ('<meta name="robots" content="index, follow, max-image-preview:large">' if conf["indexar"]
                  else '<meta name="robots" content="noindex, nofollow">')
        text = text.replace('<meta name="robots" content="noindex, nofollow">', robots)
        text = seo_tags(text, filename, conf)
    if filename == "index.html":
        text = patch_jsonld(text, conf)

    text = compact_html(text)
    if is404:
        # El servidor muestra esta página en cualquier dirección: las rutas deben ser absolutas
        text = re.sub(r'(href|src)="(?!https?://|/|#|mailto:|tel:|data:)([^"]*)"', r'\1="/\2"', text)
    return text


def apply_site_block(data_js: str, conf: dict) -> str:
    """Escribe en js/data.js los datos de contacto reales (si hay)."""
    wa = conf["whatsapp"] or SAMPLE_WA
    wa_text = phone_pretty(conf["whatsapp"]) if conf["whatsapp"] else SAMPLE_PHONE_TEXT
    block = ("  site: {\n"
             f"    whatsapp: {json.dumps(wa)},\n"
             f"    whatsappText: {json.dumps(wa_text, ensure_ascii=False)},\n"
             f"    email: {json.dumps(conf['correo'])},\n"
             '    instagram: "sensacionesarquitectura"\n'
             "  },")
    new, count = re.subn(r"  site: \{.*?\n  \},", lambda m: block, data_js, count=1, flags=re.S)
    if count != 1:
        sys.exit("build.py: no encontré el bloque «site» en js/data.js")
    return new


def write_extras(out: Path, conf: dict, page_names: list) -> None:
    dom = conf["dominio"]
    if conf["indexar"]:
        lines = ["User-agent: *", "Allow: /"] + (["", f"Sitemap: {dom}/sitemap.xml"] if dom else [])
    else:
        lines = ["User-agent: *", "Disallow: /"]
    write(out / "robots.txt", "\n".join(lines) + "\n")
    if dom and conf["indexar"]:
        today = datetime.date.today().isoformat()
        urls = "".join(
            f"  <url><loc>{dom}/{'' if n == 'index.html' else n}</loc><lastmod>{today}</lastmod></url>\n"
            for n in page_names)
        write(out / "sitemap.xml",
              '<?xml version="1.0" encoding="UTF-8"?>\n'
              f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    write(out / "_headers", HEADERS_FILE)
    write(out / ".htaccess", HTACCESS_FILE)


def prune_images(out: Path) -> list:
    """Borra de img/ lo que ningún archivo usa (no tiene sentido subirlo al hosting)."""
    used = set()
    for f in out.rglob("*"):
        if f.is_file() and f.suffix in {".html", ".css", ".js"}:
            used |= set(re.findall(r"img/[\w./-]+", f.read_text(encoding="utf-8")))
    removed = []
    for f in sorted((out / "img").iterdir()):
        if f"img/{f.name}" not in used:
            f.unlink()
            removed.append(f.name)
    return removed


class PageInfo(HTMLParser):
    """Recoge ids y enlaces de una página para revisar que nada apunte a la nada."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.links = set(), []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        for key in ("href", "src"):
            if a.get(key) is not None:
                self.links.append((tag, key, a[key], "data-wa" in a))


def verify(out: Path, conf: dict) -> list:
    """Revisa la carpeta final. Devuelve la lista de problemas (vacía = todo bien)."""
    problems = []
    pages = sorted(p.name for p in out.glob("*.html"))
    infos = {}
    for name in pages:
        text = (out / name).read_text(encoding="utf-8")
        info = PageInfo()
        info.feed(text)
        infos[name] = (text, info)

    banned = ["BORRADOR", "POR VALIDAR", "<!--", "{{", "PUB:", SAMPLE_EMAIL]
    if conf["whatsapp"]:
        banned.append(SAMPLE_PHONE_TEXT)
    for name, (text, info) in infos.items():
        for bad in banned:
            if bad in text:
                problems.append(f"{name}: quedó «{bad}»")
        if conf["indexar"] and name != "404.html" and "noindex" in text:
            problems.append(f"{name}: sigue con noindex")
        if text.count("<h1") != 1:
            problems.append(f"{name}: debe tener exactamente un <h1> (tiene {text.count('<h1')})")
        if "<title>" not in text:
            problems.append(f"{name}: falta <title>")
        for ld in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
            try:
                json.loads(ld)
            except ValueError as err:
                problems.append(f"{name}: datos estructurados inválidos ({err})")
        for tag, key, val, is_wa in info.links:
            if re.match(r"(https?:|mailto:|tel:|data:|javascript:)", val):
                continue
            if val == "#":
                if not is_wa:
                    problems.append(f"{name}: <{tag}> con enlace vacío «#»")
                continue
            if val.startswith("#"):
                if val[1:] not in info.ids:
                    problems.append(f"{name}: el ancla {val} no existe en la página")
                continue
            path, _, frag = val.partition("#")
            path = path.split("?")[0].lstrip("/")
            if not path:
                continue
            if not (out / path).is_file():
                problems.append(f"{name}: {key}=«{val}» apunta a un archivo que no existe")
            elif frag and path in infos and frag not in infos[path][1].ids:
                problems.append(f"{name}: {val} → no existe el ancla #{frag} en {path}")

    # Datos: que cada imagen y página que cita data.js exista
    data = load_data(out / "js" / "data.js")
    for c in data["categories"]:
        for key in ("page", "cover"):
            if not (out / c[key]).is_file():
                problems.append(f"data.js: la categoría {c['id']} cita {c[key]} y no existe")
    for p in data["projects"]:
        for src, _alt in p["images"]:
            if not (out / src).is_file():
                problems.append(f"data.js: el proyecto {p['slug']} cita {src} y no existe")
    for i, pair in enumerate(data["pairs"], 1):
        for key in ("before", "after"):
            if not (out / pair[key]).is_file():
                problems.append(f"data.js: el antes/después {i} cita {pair[key]} y no existe")

    if (out / "sitemap.xml").exists():
        try:
            ElementTree.parse(out / "sitemap.xml")
        except ElementTree.ParseError as err:
            problems.append(f"sitemap.xml inválido ({err})")
    return problems


def build_publish(name: str, cfg: dict, pages: dict, conf: dict, out_root: Path = PUBLISH_DIST):
    """Arma la carpeta final de una variante. Devuelve (carpeta, imágenes sin uso que se quitaron)."""
    out = out_root / f"sensaciones-{name}"
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(BASE, out, ignore=shutil.ignore_patterns("partials"))

    # CSS: estilos + tipografías de la variante, en un solo archivo minificado
    css = minify_css((BASE / "css" / "styles.css").read_text(encoding="utf-8") + "\n"
                     + (THEMES / f"{name}.css").read_text(encoding="utf-8"))
    css_name = f"css/site.{digest(css.encode('utf-8'))}.css"
    (out / "css" / "styles.css").unlink()
    write(out / css_name, css)

    # JS: huella en el nombre. data.js se queda con su nombre porque es lo que se edita a mano
    assets = {}
    for js in ("main", "proyectos", "categoria"):
        src = out / "js" / f"{js}.js"
        new = f"js/{js}.{digest(src.read_bytes())}.js"
        src.rename(out / new)
        assets[f"js/{js}.js"] = new
    data_js = apply_site_block((out / "js" / "data.js").read_text(encoding="utf-8"), conf)
    write(out / "js" / "data.js", data_js)
    assets["js/data.js"] = f"js/data.js?v={digest(data_js.encode('utf-8'))}"

    # Páginas
    sprite = (BASE / "partials" / "sprite.svg").read_text(encoding="utf-8")
    sources = {f.name: f.read_text(encoding="utf-8") for f in out.glob("*.html")}
    sources.update(pages)
    sources["404.html"] = (BASE / "partials" / "404.html").read_text(encoding="utf-8")
    for filename, text in sources.items():
        write(out / filename, publish_page(text, filename, cfg, conf, sprite, css_name, assets))

    order = ["index.html", "proyectos.html"] + list(pages)
    write_extras(out, conf, order)
    removed = prune_images(out)

    problems = verify(out, conf)
    if problems:
        print(f"\n✗ {name}: la revisión encontró {len(problems)} problema(s):")
        for p in problems:
            print("   -", p)
        sys.exit(1)
    return out, removed


def zip_site(folder: Path, target: Path) -> None:
    """Zip con los archivos en la raíz (index.html al nivel superior), listo para extraer en el hosting."""
    if target.exists():
        target.unlink()
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file():
                z.write(f, f.relative_to(folder).as_posix())


def print_pendientes(conf: dict) -> None:
    items = []
    if not conf["whatsapp"]:
        items.append("BLOQUEA  WhatsApp: los botones «Cotizar» siguen apuntando al número de muestra.")
    if not conf["contenido_real"]:
        items.append("BLOQUEA  Contenido: los proyectos, las fotos y el segundo antes/después son de muestra (js/data.js e img/).")
    if not conf["dominio"]:
        items.append("FALTA    Dominio: sin él no se generan sitemap.xml ni canonical, y la imagen al compartir no lleva dirección completa.")
    if not conf["correo"]:
        items.append("FALTA    Correo: se omitió la fila de correo en Contacto.")
    if not conf["facebook"]:
        items.append("FALTA    Facebook: se omitió el icono del pie.")
    items.append("FALTA    Reseñas: se omitió la sección de opiniones porque aún no hay reseñas reales.")
    items.append("VALIDAR  Con el cliente: proceso de avalúo y respuestas de preguntas frecuentes.")
    if not conf["indexar"]:
        items.append("AVISO    indexar = false: el sitio queda oculto para Google (robots.txt y noindex).")
    print("\nPendientes antes de publicar de verdad (se llenan en publicar.json):")
    for i in items:
        print("  •", i)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    site_data = load_data()
    category_html = category_pages(site_data)
    site_conf = load_conf()
    for key, variant in VARIANTS.items():
        folder = build(key, variant, category_html, site_data)
        draft = ROOT / f"sensaciones-{key}.zip"
        zip_dir(folder, draft)

        final_folder, unused = build_publish(key, variant, category_html, site_conf)
        final = ROOT / f"sensaciones-{key}-publicar.zip"
        zip_site(final_folder, final)

        print(f"{key}: borrador {draft.name} {draft.stat().st_size / 1024:.0f} KB"
              f"  |  final {final.name} {final.stat().st_size / 1024:.0f} KB"
              f"  ({len(list(final_folder.glob('*.html')))} páginas)")
        if unused:
            print(f"   imágenes sin uso que no se incluyen: {', '.join(unused)}")
    print_pendientes(site_conf)

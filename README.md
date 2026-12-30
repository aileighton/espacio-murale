# Espacio Muralé: sitio web

Catálogo con cotización (primera etapa, sin precios) de papeles murales, revestimientos y paneles, con visualizador de materiales. Es un sitio estático: no necesita instalación, base de datos ni compilación. Funciona en cualquier hosting, incluido cPanel.

**Estado:** versión de revisión (diciembre de 2026). No aparece en buscadores.

## Carpetas

| Ruta | Qué contiene |
| --- | --- |
| `index.html` | Página de entrada, título, descripción e imagen para compartir |
| `css/estilos.css` | Colores, tipografías, tamaños, espacios y versión para celular |
| `js/catalogo.js` | Los 182 productos: código, nombre, categoría, tono y fotos |
| `js/ajustes.js` | Mostrar u ocultar precios y número de WhatsApp |
| `js/contacto.js` | Envío del formulario de contacto |
| `js/inventario.js` | Conexión con la planilla de inventario (precios, nombres y stock) |
| `js/sitio.js` | Páginas, textos, carro, visualizador y formularios |
| `img/` | Imágenes con nombres descriptivos |
| `docs/` | Guía para publicar, guía de diseño, catálogo en planilla y pendientes |
| `.htaccess` | Seguridad, compresión y https en cPanel |
| `.cpanel.yml` | Publicación automática desde cPanel |

## Para quien desarrolla

1. Leer la [guía técnica](docs/guia-tecnica.md): cómo está hecho el código y dónde se conectan el pago y el formulario.
2. Seguir [Publicar en cPanel](docs/publicar-en-cpanel.md).
3. Revisar los [pendientes](docs/pendientes.md) antes de abrir la tienda.

Vista de revisión: https://aileighton.github.io/espacio-murale/ (se actualiza con cada cambio en `main`).

## Verlo en el computador

```sh
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`.

## Guías

- [Guía técnica](docs/guia-tecnica.md)
- [Publicar en cPanel y conectar el dominio](docs/publicar-en-cpanel.md)
- [Inventario en Google Sheets](docs/inventario.md)
- [Guía de diseño](docs/guia-de-diseno.md)
- [Mapa del sitio](docs/mapa-del-sitio.md)
- [Pendientes antes de abrir la tienda](docs/pendientes.md)
- [Catálogo en planilla](docs/catalogo.csv)

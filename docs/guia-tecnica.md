# Guía técnica

HTML, CSS y JavaScript sin framework, sin dependencias y sin compilación. Se edita el archivo y se sube. Lo único externo son las tipografías (Google Fonts) y la planilla de inventario (Google Sheets).

## Cómo funciona

- Una sola página: `index.html` carga `catalogo.js`, `inventario.js` y `sitio.js`, en ese orden.
- La dirección después de `#` define la página. En `js/sitio.js`, el objeto `V` tiene una función por página que devuelve su HTML, y `draw()` la dibuja. Las páginas válidas están en `T`.
- El estado (filtros, medidas, carro, selección) vive en `S`. Carro y selección se guardan en `localStorage` con la clave `em-sel`.
- `js/sitio.js` tiene líneas largas. Si se va a trabajar mucho en él, conviene pasarlo primero por un formateador como Prettier.

| Buscar en `js/sitio.js` | Para |
| --- | --- |
| `const V={` | Textos y contenido de cada página |
| `const pr=` y `const uni=` | Precio de respaldo, unidad y cálculo por muro |
| `const NV=` | Ambientes de Inspírate |
| `const OR=` | Orden de los primeros productos |
| `b.id==='pay'` | Botón de pago |
| `addEventListener('submit'` | Envío del formulario de contacto |

## Lo que falta conectar

**Pago.** El botón "Ir a pagar" solo muestra un aviso. Hace falta un servicio en el servidor (por ejemplo PHP en cPanel) que cree la orden en el medio de pago. El servidor debe recalcular el total desde la planilla: el precio que llega del navegador se puede alterar. Las claves del medio de pago van en el servidor, nunca en este repositorio.

**Formulario de contacto.** Hoy muestra una confirmación de prueba y no envía nada. Falta el envío en el servidor, el control de spam, el aviso de error y cambiar el texto de confirmación en `contacto`.

**Stock.** Una venta no descuenta stock sola. Al conectar el pago, registrar cada venta en la pestaña MOVIMIENTOS (por ejemplo con Google Apps Script).

**Buscadores.** Las páginas usan `#`, así que Google ve una sola. Para posicionar cada producto se necesitan direcciones propias.

## Agregar un producto

1. Foto del material en `img/`, en `.webp`, con nombre descriptivo.
2. Línea nueva **al final de la lista `RV`** en `js/catalogo.js`, también si es papel o panel: la categoría la define su tercer dato. Las miniaturas del visualizador dependen del orden de las listas `PM`, `PN` y `RV`, y agregar en otro lugar las desordena.
3. Agregar su miniatura en `img/muestrario-espacio-murale.webp`: cuadrícula de 16 columnas con cuadros de 120 px, en ese mismo orden. Tiene 12 filas, con espacio para 192 productos.
4. Opcional: foto de ambiente en `AR`, con dos archivos (`nombre.webp` y `nombre-600.webp`).
5. Mismo código en la pestaña INVENTARIO de la planilla. Ver [inventario](inventario.md).

Para sacar un producto, ponerle "No" en **Mostrar en web**, en la planilla. No borrar su línea.

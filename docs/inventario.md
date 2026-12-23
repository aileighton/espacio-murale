# Inventario conectado a Google Sheets

La planilla **Inventario Espacio Muralé** (en Google Drive, privada) controla precios, nombres y stock.
El sitio lee solo su pestaña **WEB**: código, nombre, precio y estado. No recibe cantidades, clientes ni movimientos.

| En la planilla | En la web |
|---|---|
| Cambia el nombre o el precio | Se actualiza solo, en unos minutos |
| Stock actual llega al mínimo | "Últimas unidades" |
| Stock actual llega a 0 | "Agotado", sin botón de compra |
| Mostrar en web = No | Sale del catálogo, Inspírate y Visualizador |
| Stock inicial vacío | "Disponible" |

## Conectar
1. En la planilla: Archivo > Compartir > Publicar en la web > pestaña **WEB** > **CSV**.
2. Pegar el enlace en `INVENTARIO_URL`, en `js/inventario.js`.

Si la planilla no responde, la web usa los últimos datos recibidos o los de respaldo (`js/sitio.js`).
Una venta web no descuenta stock sola mientras no exista un medio de pago: se anota en MOVIMIENTOS.
Un producto nuevo necesita además su foto en `img/` y su línea en `js/catalogo.js`.

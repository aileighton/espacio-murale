# Publicar en cPanel y conectar el dominio

## 1. Dominio

1. Si el dominio se compró en otro lugar (por ejemplo NIC Chile), poner ahí los servidores de nombre (DNS) que entrega el hosting. El cambio puede tardar hasta 48 horas.
2. En cPanel, entrar a **Dominios** y confirmar que el dominio aparece y a qué carpeta apunta. Normalmente es `public_html`.
3. En **SSL/TLS Status**, seleccionar el dominio y presionar **Run AutoSSL**. Hacerlo antes de subir el sitio, porque `.htaccess` obliga a usar https.

## 2. Subir el sitio

Antes de reemplazar algo, revisar si `public_html` ya tiene una web y respaldarla.

### Opción A: archivo ZIP (la más simple)

1. En GitHub: **Code > Download ZIP**.
2. En cPanel: **Administrador de archivos > public_html > Cargar**, y subir el ZIP.
3. **Extraer**, y mover el contenido de la carpeta extraída directamente a `public_html`. `index.html` debe quedar en `public_html/index.html`.
4. En **Configuración**, activar **Mostrar archivos ocultos** y confirmar que también se movió `.htaccess`.
5. Borrar el ZIP y la carpeta vacía.

### Opción B: conectado a GitHub

1. En GitHub (no en el servidor), editar `.cpanel.yml`: cambiar `USUARIO` por el usuario de cPanel, y `public_html` si el dominio usa otra carpeta. Guardar el cambio en `main`. Si se edita en el servidor, cPanel bloquea la publicación.
2. En cPanel: **Git Version Control > Create**, pegar la dirección del repositorio y usar una carpeta fuera de `public_html`, por ejemplo `repositorios/espacio-murale`.
3. En **Manage > Pull or Deploy**: **Update from Remote** y luego **Deploy HEAD Commit**.
4. Para cada cambio futuro, repetir el paso 3.

El repositorio es público, así que cPanel lo clona con la dirección `https://github.com/aileighton/espacio-murale.git`, sin clave. Si pasa a ser privado, hay que agregar la llave SSH de cPanel en **Settings > Deploy keys** (solo lectura). Al publicar se copian los archivos nuevos, pero no se borran los que se eliminaron del repositorio.

## 3. Al abrir el sitio al público

- [ ] Borrar en `index.html` la línea `<meta name="robots" content="noindex,nofollow">`.
- [ ] En `robots.txt`, cambiar `Disallow: /` por `Disallow:`.
- [ ] En `index.html`, poner la dirección completa en `og:image` (`https://DOMINIO/img/compartir-espacio-murale.jpg`).
- [ ] Revisar [los pendientes](pendientes.md).
- [ ] Probar en un celular y en un computador, y compartir el link por WhatsApp para ver la imagen.

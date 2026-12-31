/**
 * Formulario de contacto de Espacio Muralé.
 * Va dentro de la planilla "Inventario Espacio Muralé": Extensiones > Apps Script.
 * Guarda cada consulta en la pestaña CONSULTAS y la envía por correo.
 * Además mantiene la pestaña CORREOS: una fila por correo, con el permiso para recibir novedades.
 * El correo de destino NO va en el código: Configuración del proyecto > Propiedades de la secuencia
 * de comandos > CORREO_DESTINO (varios correos se separan con coma).
 * @OnlyCurrentDoc
 */
const HOJA = 'CONSULTAS';
const TITULOS = ['Fecha', 'Nombre', 'Contacto', 'Cómo prefiere reunirse', 'Tipo de cliente', 'Mensaje', 'Materiales guardados', 'Cotización', 'Foto', 'Correo enviado', 'Estado'];
const HOJA_CORREOS = 'CORREOS';
const TITULOS_CORREOS = ['Correo', 'Nombre', 'Tipo de cliente', 'Primer contacto', 'Último contacto', 'Consultas', 'Acepta novedades', 'Fecha de aceptación', 'Origen', 'Estado'];
const MAX_POR_HORA = 30;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.web) return responder({ ok: true }); // casilla trampa: solo la llenan los robots
    const t = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const c = { nombre: t(d.nombre, 120), contacto: t(d.contacto, 160), modo: t(d.modo, 60), tipo: t(d.tipo, 80), mensaje: t(d.mensaje, 4000), materiales: t(d.materiales, 2000), carro: t(d.carro, 3000) };
    if (!c.nombre || !contactoValido(c.contacto)) return responder({ ok: false, error: 'datos' });
    const cache = CacheService.getScriptCache(), n = Number(cache.get('n') || 0);
    if (n >= MAX_POR_HORA) return responder({ ok: false, error: 'limite' });
    cache.put('n', String(n + 1), 3600);

    let foto = null;
    if (d.foto && d.foto.length < 6000000) foto = Utilities.newBlob(Utilities.base64Decode(d.foto), 'image/jpeg', 'foto-del-espacio.jpg');

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    let hoja, fila;
    try {
      hoja = prepararHoja();
      hoja.appendRow([new Date(), c.nombre, c.contacto, c.modo, c.tipo, c.mensaje, c.materiales, c.carro].map(seguro).concat([foto ? 'Va en el correo' : 'No', 'Pendiente', 'Nueva']));
      fila = hoja.getLastRow();
      if (esCorreo(c.contacto)) try { anotarCorreo(c.contacto, c.nombre, c.tipo, new Date(), d.novedades === true); } catch (err) { console.error(err); }
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }

    let estado = 'Sí';
    try { enviar(c, foto, d.novedades === true && esCorreo(c.contacto)); } catch (err) { estado = 'Falló: ' + err.message; }
    hoja.getRange(fila, 10).setValue(estado);
    return responder({ ok: true });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, error: 'servidor' });
  }
}

function enviar(c, foto, novedades) {
  const para = PropertiesService.getScriptProperties().getProperty('CORREO_DESTINO');
  if (!para) throw new Error('Falta CORREO_DESTINO');
  const cuerpo = [
    ['Nombre', c.nombre], ['Contacto', c.contacto], ['Cómo prefiere reunirse', c.modo], ['Tipo de cliente', c.tipo],
    ['Mensaje', c.mensaje || 'Sin mensaje'], ['Materiales por cotizar', c.carro || c.materiales || 'Ninguno'], ['Quiere recibir novedades', novedades ? 'Sí' : 'No']
  ].map(x => x[0] + ':\n' + x[1]).join('\n\n') + '\n\nCopia en la pestaña CONSULTAS de la planilla de inventario.';
  const o = { to: para, subject: 'Consulta web de ' + c.nombre.replace(/\s+/g, ' '), body: cuerpo, name: 'Web Espacio Muralé' };
  if (esCorreo(c.contacto)) o.replyTo = c.contacto;
  if (foto) o.attachments = [foto];
  MailApp.sendEmail(o);
}

function prepararHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) {
    h = libro.insertSheet(HOJA, libro.getNumSheets());
    h.getRange(1, 1, 1, TITULOS.length).setValues([TITULOS]).setBackground('#1e090b').setFontColor('#ffffff').setFontWeight('bold').setFontFamily('Montserrat').setWrap(true);
    h.setFrozenRows(1);
    [130, 170, 200, 150, 190, 340, 260, 260, 120, 120, 110].forEach((w, i) => h.setColumnWidth(i + 1, w));
    h.getRange('A2:A').setNumberFormat('dd-mm-yyyy hh:mm');
    h.getRange('K2:K').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Nueva', 'Respondida', 'Cotizada', 'Cerrada']).build());
  }
  return h;
}

/** Una fila por correo. Solo se puede escribir a quienes tienen "Sí" en Acepta novedades y Estado "Activo". */
function anotarCorreo(correo, nombre, tipo, fecha, acepta) {
  const h = prepararCorreos(), k = correo.toLowerCase(), n = h.getLastRow() - 1;
  const i = n > 0 ? h.getRange(2, 1, n, 1).getValues().findIndex(f => String(f[0]).replace(/^'/, '').trim().toLowerCase() === k) : -1;
  if (i < 0) {
    h.appendRow([k, nombre, tipo, fecha, fecha, 1, acepta ? 'Sí' : 'No', acepta ? fecha : '', 'Formulario web', 'Activo'].map(seguro));
    return;
  }
  const f = i + 2;
  h.getRange(f, 2, 1, 2).setValues([[seguro(nombre), seguro(tipo)]]);
  h.getRange(f, 5, 1, 2).setValues([[fecha, Number(h.getRange(f, 6).getValue() || 0) + 1]]);
  if (acepta) { h.getRange(f, 7, 1, 2).setValues([['Sí', fecha]]); h.getRange(f, 10).setValue('Activo'); }
}

function prepararCorreos() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA_CORREOS);
  if (!h) {
    h = libro.insertSheet(HOJA_CORREOS, libro.getNumSheets());
    h.getRange(1, 1, 1, TITULOS_CORREOS.length).setValues([TITULOS_CORREOS]).setBackground('#1e090b').setFontColor('#ffffff').setFontWeight('bold').setFontFamily('Montserrat').setWrap(true);
    h.setFrozenRows(1);
    [250, 180, 200, 130, 130, 90, 110, 130, 130, 120].forEach((w, i) => h.setColumnWidth(i + 1, w));
    ['D2:E', 'H2:H'].forEach(r => h.getRange(r).setNumberFormat('dd-mm-yyyy hh:mm'));
    const lista = v => SpreadsheetApp.newDataValidation().requireValueInList(v).build();
    h.getRange('G2:G').setDataValidation(lista(['Sí', 'No']));
    h.getRange('J2:J').setDataValidation(lista(['Activo', 'Dado de baja']));
  }
  return h;
}

/** Ejecutar una vez para autorizar los permisos y crear las pestañas. No envía correos. */
function configurar() {
  const h = prepararHoja(), nueva = !SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_CORREOS);
  prepararCorreos();
  // La primera vez, trae los correos de las consultas anteriores (sin permiso para novedades)
  if (nueva && h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, 5).getValues().forEach(f => {
    const c = String(f[2]).trim();
    if (esCorreo(c)) anotarCorreo(c, f[1], f[4], f[0], false);
  });
  console.log('Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
}

const esCorreo = v => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v);
const contactoValido = v => esCorreo(v) || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8);
const seguro = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
const responder = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

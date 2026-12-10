// Envío de avisos de alícuota desde su cuenta de Gmail (Google Apps Script).
// 1) script.google.com > Nuevo proyecto > pegue este archivo.
// 2) Configuración del proyecto > Propiedades de la secuencia de comandos: CLAVE = una clave larga inventada por usted.
// 3) Implementar > Nueva implementación > Aplicación web > Ejecutar como: Yo > Acceso: Cualquier usuario.
// 4) Copie la URL (termina en /exec) y péguela, con la misma clave, en Ajustes del portal.
// La clave NO se escribe en este código ni en GitHub.
function doPost(e) {
  var out = { ok: false, enviados: [], error: '' };
  try {
    var d = JSON.parse(e.postData.contents);
    var clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
    if (!clave || d.clave !== clave) throw new Error('Clave incorrecta');
    var nombreUrb = String(d.urbanizacion || 'Urbanización').slice(0, 80);
    d.avisos.forEach(function (a) {
      if (MailApp.getRemainingDailyQuota() < 1) { out.error = 'Se agotó la cuota diaria de correos'; return; }
      if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(a.correo)) { out.error = 'Hay correos no válidos'; return; }
      try {
        MailApp.sendEmail({
          to: a.correo,
          name: nombreUrb,
          subject: 'Alícuota generada: ' + a.periodo,
          body: 'Estimado/a ' + a.nombre + ':\n\n' +
            'Se generó el cobro de la alícuota de ' + a.periodo + ' para Mz ' + a.mz + ', Villa ' + a.villa + '.\n' +
            'Valor: $' + Number(a.valor).toFixed(2) + '\n' +
            'Fecha de vencimiento: ' + a.vence + '\n\n' +
            'Con 2 o más meses vencidos, los servicios quedan inactivos.\n' +
            'Si ya realizó el pago, por favor ignore este mensaje.\n\n' + nombreUrb
        });
        out.enviados.push(a.id);
      } catch (err) { out.error = String(err.message); }
    });
    out.ok = true;
  } catch (err) { out.error = String(err.message); }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

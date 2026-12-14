/* nutrigoww · Conexión de la tienda
 *
 * ADMIN_API → pegá entre las comillas la URL que te da Google Apps Script al implementar
 *             (termina en /exec). Con esta sola dirección funcionan el panel de administrador,
 *             las estadísticas y el asistente. Mientras esté vacía, la tienda muestra
 *             productos de ejemplo y el botón «Administrador» explica cómo conectarlo.
 *
 * WHATSAPP  → número al que llegan los pedidos cuando el cliente toca «Comprar».
 *             Solo números, con código de país. También se cambia desde el panel (pestaña Tienda).
 *
 * SHEET_ID  → OPCIONAL. Dejalo vacío.
 */
window.NUTRIGOWW_CONFIG = {
  ADMIN_API: "https://script.google.com/macros/s/AKfycbztvhgU3QUFgOucADgQ4TlsVu_nuS_gMCXLGHIsZ54z3qhJv-bJYNXJ7h0YzYwOKz1H/exec",
  WHATSAPP: "5492235183484",
  SHEET_ID: ""
};

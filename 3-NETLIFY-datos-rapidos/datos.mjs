/* nutrigoww · Copia rápida de los datos de la tienda (función de Netlify, en /api/datos)
 *
 * Trae los datos públicos del servidor de Google (los mismos que ya ve cualquiera en la tienda)
 * y Netlify los guarda en su red: así un cliente nuevo ve la tienda al instante, sin esperar los
 * ~2 segundos que tarda Google. La tienda igual confirma los datos con Google enseguida y, si algo
 * cambió, se actualiza sola. Si esta función no anda (o la tienda se sube con Netlify Drop, que no
 * lleva funciones), la tienda pide los datos directo a Google, como antes.
 *
 * Si algún día cambia la URL /exec de config.js (ADMIN_API), hay que cambiarla también acá.
 */
const ORIGEN = "https://script.google.com/macros/s/AKfycbztvhgU3QUFgOucADgQ4TlsVu_nuS_gMCXLGHIsZ54z3qhJv-bJYNXJ7h0YzYwOKz1H/exec?action=public";

export default async () => {
  try {
    const r = await fetch(ORIGEN, { redirect: "follow" });
    const txt = await r.text();
    const j = JSON.parse(txt);
    if (!j || !j.ok) throw new Error("respuesta inválida");
    return new Response(txt, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        // el navegador siempre pregunta; la red de Netlify la guarda 1 minuto y, pasado ese tiempo,
        // entrega la copia que tiene mientras trae una nueva por detrás
        "cache-control": "public, max-age=0, must-revalidate",
        "netlify-cdn-cache-control": "public, durable, s-maxage=60, stale-while-revalidate=604800",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: "sin datos" }), {
      status: 502,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
};

export const config = { path: "/api/datos" };

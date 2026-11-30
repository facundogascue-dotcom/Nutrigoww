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
 *
 * PIXEL_ID  → número del Píxel de Meta (Administrador de eventos > Orígenes de datos).
 *             Solo números. Vacío = la tienda no manda nada a Meta.
 */
window.NUTRIGOWW_CONFIG = {
  ADMIN_API: "https://script.google.com/macros/s/AKfycbztvhgU3QUFgOucADgQ4TlsVu_nuS_gMCXLGHIsZ54z3qhJv-bJYNXJ7h0YzYwOKz1H/exec",
  WHATSAPP: "5492235183484",
  SHEET_ID: "",
  PIXEL_ID: "1423009219589123"
};

/* =====================================================================
   PÍXEL DE META (Facebook / Instagram Ads). No hace falta tocar nada acá:
   el número del píxel se cambia arriba, en PIXEL_ID.

   Eventos que manda a Meta:
     PageView          → cada página que se abre (también al moverse dentro de la tienda)
     ViewContent       → alguien abre un producto
     Search            → alguien busca en la tienda
     AddToCart         → alguien agrega un producto al carrito
     InitiateCheckout  → alguien toca «Comprar» y se abre el chat para elegir cómo pagar
     Purchase          → alguien toca «Enviar pedido por WhatsApp» (pedido enviado, no pago confirmado)
     Contact           → alguien toca otro botón de WhatsApp (consultas, pie de página)
   El administrador (#/admin o con el panel abierto) no cuenta.
   ===================================================================== */
(function(){
  try{
    var ID = String(window.NUTRIGOWW_CONFIG.PIXEL_ID||"").replace(/\D/g,"");
    if(!ID) return;

    /* código base oficial de Meta */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', ID);
    fbq('track', 'PageView');
  }catch(e){ return; }

  var CUR = "ARS";
  var off = function(){
    if(String(location.hash).indexOf("#/admin")===0) return true;
    try{ if(typeof ADM!=="undefined" && ADM && ADM.token) return true; }catch(e){}
    return false;
  };
  var send = function(ev,data){ if(off()) return; try{ fbq('track',ev,data||{}); }catch(e){} };
  var prod = function(id){ try{ return (DATA.productos||[]).find(function(p){ return p.id===id; })||null; }catch(e){ return null; } };
  var price = function(p){ return p&&isFinite(p.precio)?Number(p.precio):0; };
  var sum = function(items){ return items.reduce(function(s,i){ return s+i.quantity; },0); };
  var ids = function(items){ return items.map(function(i){ return i.id; }); };
  var view = function(id){ var p=prod(id);
    send("ViewContent",{content_ids:[id],content_type:"product",content_name:p?p.nombre:undefined,content_category:p?p.categoria:undefined,value:price(p),currency:CUR}); };

  /* PageView al moverse dentro de la tienda */
  var lastHash = location.hash;
  addEventListener("hashchange", function(){ if(location.hash!==lastHash){ lastHash=location.hash; send("PageView"); } });

  /* Contact: botones de WhatsApp que no son el envío del pedido */
  document.addEventListener("click", function(e){
    var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if(a && !a.closest("#payChat")) send("Contact");
  }, true);

  /* lo demás se engancha cuando ya cargó app.js */
  function hook(){
    if(hook.done) return; hook.done = true;

    /* se engancha a las estadísticas que ya tiene la tienda (track) */
    if(typeof window.track==="function"){
      var orig = window.track;
      window.track = function(t,d){
        try{
          d = d||{};
          if(t==="vista") view(d.id);
          else if(t==="busqueda") send("Search",{search_string:String(d.q||"")});
          else if(t==="carrito"){ var q=prod(d.id), n=Number(d.n)||1;
            send("AddToCart",{content_ids:[d.id],content_type:"product",content_name:q?q.nombre:undefined,contents:[{id:d.id,quantity:n}],value:price(q)*n,currency:CUR}); }
          else if(t==="compra"){ var it=(d.items||[]).map(function(i){ return {id:i.id,quantity:Number(i.n)||1}; });
            send("Purchase",{content_ids:ids(it),content_type:"product",contents:it,num_items:sum(it),value:Number(d.monto)||0,currency:CUR}); }
        }catch(e){}
        return orig.apply(this,arguments);
      };
    }

    /* si la tienda ya mostró un producto antes de engancharse (entrada directa a un producto) */
    try{ if(TRK.lastView && location.hash.indexOf("#/p/"+TRK.lastView)===0) view(TRK.lastView); }catch(e){}

    /* InitiateCheckout: cuando se abre el chat de pago (después de tocar «Comprar») */
    var pc = document.getElementById("payChat");
    if(pc && window.MutationObserver){
      var open = false;
      new MutationObserver(function(){
        var now = pc.getAttribute("aria-hidden")==="false";
        if(now && !open){
          var it=[], val=0;
          try{ (cart||[]).forEach(function(i){ it.push({id:i.id,quantity:Number(i.qty)||1}); val+=(Number(i.precio)||0)*(Number(i.qty)||0); }); }catch(e){}
          send("InitiateCheckout",{content_ids:ids(it),content_type:"product",contents:it,num_items:sum(it),value:val,currency:CUR});
        }
        open = now;
      }).observe(pc,{attributes:true,attributeFilter:["aria-hidden"]});
    }
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", hook);
  else setTimeout(hook,0);
})();

/* nutrigoww · PROGRAMACIÓN de la tienda (JavaScript): productos, carrito, envío, WhatsApp, quiz, asistente y panel. Lo carga index.html después de config.js. */
/* =====================================================================
   CONFIGURACIÓN: lo único que tenés que tocar en este archivo
   ===================================================================== */
const CONFIG = {
  // ID de tu Google Sheet (lo que está entre /d/ y /edit en la URL).
  // Si lo dejás vacío, la página muestra productos de ejemplo.
  SHEET_ID: "",
  // URL del panel de administrador (la que termina en /exec al implementar Code.gs).
  // Si la dejás vacía, el apartado Administrador muestra los pasos para activarlo.
  ADMIN_API: "",
  // Nombres EXACTOS de las pestañas del Sheet
  TABS: { productos:"Productos", marcas:"Marcas", categorias:"Categorias", paginas:"Paginas", config:"Config" },
  // Valores por defecto (se pueden pisar desde la pestaña Config del Sheet)
  DEFAULTS: {
    nombre:"nutrigoww",
    banner_titulo:"Suplementos para entrenar en serio.",
    banner_texto:"Las mejores marcas en un solo lugar.",
    banner_imagen:"",          // link de Drive (o cualquier link de imagen). Vacío = banner dibujado
    banner_boton:"Ver marcas",
    banner_link:"#/marcas",
    whatsapp:"5492235183484",  // solo números, con código de país (se cambia desde el panel)
    moneda:"ARS",
    instagram:"",              // URL completa
    pie:"",
    anuncio:"",
    pagos:"", pagos_detalle:"", email:"", direccion:"", horarios:"", logo_imagen:"",
    transferencia_desc:"",     // % de descuento pagando con transferencia (vacío = no se muestra)
    // cobro (panel > Tienda > Métodos de pago): al tocar «Comprar», el chat del pedido pregunta cómo paga el cliente
    // y, si elige Mercado Pago o transferencia, le muestra estos datos para copiarlos (CBU y titular, opcionales)
    pago_alias:"nutrigowwsuplementos", pago_cbu:"", pago_titular:"",
    // entrega (panel > Tienda > Entrega). Costo vacío = «a coordinar»; gratis desde vacío = no hay envío gratis
    entrega_retiro:"SI", retiro_lugar:"", entrega_envio:"SI", envio_costo:"", envio_gratis_desde:"", envio_zona:"",
    estilo:"grafito",          // "grafito" (grafito y naranja), "negro" (negro y dorado) o "claro"
    video_activo:"SI",
    banner_video:"hero.mp4",       // video de la portada (archivo en la misma carpeta o link directo a un .mp4)
    banner_video_hd:"",            // opcional: versión en alta para pantallas grandes (si falta, usa hero.mp4)
    banner_video_webm:"",          // opcional: respaldo en WebM (vacío = no hay)
    banner_poster:"hero.jpg",      // imagen que se ve mientras carga el video
    objetivos:"",              // objetivos del quiz (los edita el panel); vacío = los de fábrica
    guia:"",                   // guía de suplementos (la escribe el dueño en el panel > Guía); vacía = no hay guía
    quiz_activo:"SI", stack_desc_base:"0", stack_desc_pro:"5", stack_desc_elite:"10",
    // qué se ve en el inicio (panel > Tienda). Las marcas, de entrada solo desde «Marcas» en el menú (lo pidió el dueño)
    // marcas y categorías no van en el inicio: se ven desde sus botones del menú (lo pidió el dueño)
    inicio_franja:"SI", inicio_stack:"SI", inicio_destacados:"SI", inicio_categorias:"NO", inicio_marcas:"NO",
    repetir_pedido:"NO",       // recordatorio «¿Se te está terminando?» con el último pedido (inicio y carrito vacío): apagado a pedido del dueño
    asistente_activo:"SI",
    asistente_nombre:"Asistente nutrigoww",
    asistente_bienvenida:"Contame tu objetivo o tu consulta y te recomiendo qué productos del catálogo te sirven."
  }
};

// config.js (en la misma carpeta) tiene prioridad sobre estos dos valores
const EXT = window.NUTRIGOWW_CONFIG || {};
function sheetId(v){ v=String(v||"").trim(); const m=v.match(/\/d\/([\w-]{5,})/); return m?m[1]:v; }
if(EXT.SHEET_ID) CONFIG.SHEET_ID = EXT.SHEET_ID;
if(EXT.ADMIN_API) CONFIG.ADMIN_API = String(EXT.ADMIN_API).trim();
if(EXT.WHATSAPP) CONFIG.DEFAULTS.whatsapp = String(EXT.WHATSAPP).replace(/\D/g,"");   // WhatsApp inicial (después se cambia desde el panel)
CONFIG.SHEET_ID = sheetId(CONFIG.SHEET_ID);

/* ---------- datos de ejemplo (se usan si no hay SHEET_ID o si falla la carga) ---------- */
const DEMO = {
  productos:[
    {nombre:"Whey Protein Isolate 900 g",categoria:"Proteínas",marca:"Iron Lab",precio:42900,precio_anterior:48500,presentacion:"900 g",sabores:"Vainilla, Chocolate, Frutilla",beneficios:"24 g de proteína por scoop|Baja en lactosa|Mezcla fácil",descripcion:"Aislado de suero de leche de rápida absorción para después de entrenar o para completar tu proteína diaria.",destacado:"SI",activo:"SI"},
    {nombre:"Whey Concentrado 2 kg",categoria:"Proteínas",marca:"Nutrigo",precio:58900,presentacion:"2 kg",sabores:"Vainilla, Chocolate",beneficios:"21 g de proteína por scoop|Rinde 66 porciones",descripcion:"La opción rendidora para sostener la proteína todos los días.",destacado:"SI",activo:"SI"},
    {nombre:"Creatina Monohidrato 300 g",categoria:"Creatina",marca:"Iron Lab",precio:24900,presentacion:"300 g",beneficios:"5 g por porción|Sin sabor|Una de las más estudiadas",descripcion:"Creatina monohidrato micronizada, sin sabor, para mezclar con agua o tu batido.",destacado:"SI",activo:"SI"},
    {nombre:"Pre-Entreno Focus",categoria:"Pre-entreno",marca:"Pura Fuerza",precio:31500,presentacion:"300 g",sabores:"Limón, Frutos rojos",beneficios:"Energía y foco|Con cafeína y citrulina",descripcion:"Fórmula de energía para sesiones intensas.",destacado:"SI",activo:"SI"},
    {nombre:"Omega 3 x 60 cápsulas",categoria:"Salud y bienestar",marca:"Nutrigo",precio:18900,presentacion:"60 cápsulas",beneficios:"EPA y DHA|Sin regusto",descripcion:"Aceite de pescado concentrado para el día a día.",activo:"SI"},
    {nombre:"Multivitamínico Daily",categoria:"Salud y bienestar",marca:"Pura Fuerza",precio:15900,presentacion:"90 comprimidos",beneficios:"Vitaminas y minerales esenciales",descripcion:"Un comprimido por día para cubrir lo básico.",activo:"SI"}
  ],
  marcas:[
    {nombre:"Iron Lab",descripcion:"Proteínas y creatina de alto rendimiento.",orden:1},
    {nombre:"Nutrigo",descripcion:"Básicos de todos los días.",orden:2},
    {nombre:"Pura Fuerza",descripcion:"Energía y bienestar.",orden:3}
  ],
  categorias:[
    {nombre:"Proteínas",descripcion:"Whey, isolate y más",orden:1},
    {nombre:"Creatina",descripcion:"Fuerza y rendimiento",orden:2},
    {nombre:"Pre-entreno",descripcion:"Energía para entrenar",orden:3},
    {nombre:"Salud y bienestar",descripcion:"Vitaminas y esenciales",orden:4}
  ],
  paginas:[
    {titulo:"Cómo pedir",slug:"como-pedir",menu:"SI",contenido:"Elegí tus productos y sumalos al carrito.|Tocá «Comprar» y se abre nuestro WhatsApp con tu pedido."},
    {titulo:"Sobre nosotros",slug:"nosotros",menu:"SI",contenido:"Seleccionamos suplementos para quienes entrenan en serio y quieren resultados sin vueltas."}
  ],
  config:[]
};

/* =====================================================================
   Utilidades
   ===================================================================== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const yes = v => /^(si|sí|s|yes|y|true|1|x)$/i.test(String(v||"").trim());
const no  = v => /^(no|n|false|0)$/i.test(String(v||"").trim());
const num = v => { const n = parseFloat(String(v||"").replace(/[^\d.,-]/g,"").replace(/\.(?=\d{3}(\D|$))/g,"").replace(",",".")); return isNaN(n)?0:n; };
const list = (v, sep) => String(v||"").split(sep).map(x=>x.trim()).filter(Boolean);
// animaciones: se apagan si el sistema pide menos movimiento
const MOTION = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
if(MOTION && "IntersectionObserver" in window) document.documentElement.classList.add("rv-on");

let S = {}; // configuración final
const money = n => new Intl.NumberFormat("es-AR",{style:"currency",currency:S.moneda||"ARS",maximumFractionDigits:0}).format(n);

/* Fotos: acepta un link de compartir de Google Drive (o cualquier link de imagen).
   El archivo de Drive tiene que estar compartido como "Cualquier persona con el enlace". */
function driveId(u){
  const m = String(u).match(/drive\.google\.com\/file\/d\/([\w-]{10,})/)
         || String(u).match(/drive\.google\.com\/(?:open|uc|thumbnail)\?(?:[^#]*&)?id=([\w-]{10,})/)
         || String(u).match(/docs\.google\.com\/[^?#]*\/d\/([\w-]{10,})/);
  return m ? m[1] : null;
}
// Fotos de Drive: se piden directo al servidor de imágenes de Google (lh3). La miniatura de Drive
// pasa antes por una redirección (unos 250 ms más por foto): queda como respaldo.
const lh3 = (id, w) => `https://lh3.googleusercontent.com/d/${id}=w${w||900}`;
function img(u, w){
  u = String(u||"").trim(); if(!u) return "";
  const id = driveId(u);
  return id ? lh3(id, w) : u;
}
// la otra dirección de la misma foto de Google ("" si no es de Drive)
function altImg(src){
  let m=/lh3\.googleusercontent\.com\/d\/([\w-]+)=w(\d+)/.exec(src);
  if(m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w${m[2]}`;
  m=/drive\.google\.com\/thumbnail\?id=([\w-]+)&sz=w(\d+)/.exec(src);
  return m ? lh3(m[1], m[2]) : "";
}
// si una foto no carga, se prueba la otra dirección de Google antes de rendirse
function tryAlt(i){
  const a=!i.dataset.alt&&altImg(i.src); if(!a) return false;
  i.dataset.alt="1"; i.removeAttribute("crossorigin"); i.src=a; return true;
}
window.imgErr=i=>{ if(!tryAlt(i)) i.remove(); };
// Si el archivo de Drive se borró o dejó de estar compartido, Google no da error: manda una imagen
// genérica de 194x259. Esa no se muestra (queda la letra del producto o el nombre de la marca).
const gonePic=(im,u)=>im.naturalWidth===194&&im.naturalHeight===259&&/googleusercontent|drive\.google/.test(u||im.currentSrc||im.src);
// Fotos de producto: siempre se piden de 900 px (también en el buscador, el carrito y el asistente: es la misma
// foto que ya bajó la tarjeta). Las que se pasaron a transparentes miden hasta 900 de ancho y así Google las manda
// tal cual, con la transparencia; si tuviera que achicarlas, las devolvería en JPG con fondo negro.
const PW=900;
// ¿cómo es el fondo de la foto? «t» transparente, «w» blanco, «p» otro (ej. negro). Se mira el contorno, en chiquito.
// Con eso los estilos eligen el recuadro (ver .ph[data-bg] en estilos.css). "" si no se pudo mirar.
function photoKind(i){
  try{
    const k=Math.min(1,48/Math.max(i.naturalWidth,i.naturalHeight)), w=Math.max(1,Math.round(i.naturalWidth*k)), h=Math.max(1,Math.round(i.naturalHeight*k));
    const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.drawImage(i,0,0,w,h);
    const p=x.getImageData(0,0,w,h).data; let n=0, clear=0, white=0;
    const at=(cx,cy)=>{ const j=(cy*w+cx)*4; n++; if(p[j+3]<200) clear++; else if(Math.min(p[j],p[j+1],p[j+2])>=235) white++; };
    for(let cx=0;cx<w;cx++){ at(cx,0); at(cx,h-1); }
    for(let cy=1;cy<h-1;cy++){ at(0,cy); at(w-1,cy); }
    return clear>=n*0.5?"t":white>=n*0.6?"w":"p";
  }catch(e){ return ""; }   // foto de otra página que no deja mirarla: queda con el recuadro de siempre
}
window.imgOk=i=>{
  if(gonePic(i)){ if(i.dataset.logo) logoGone(i); else i.remove(); return; }
  const box=i.parentElement;
  if(box&&!i.dataset.logo&&box.matches(".ph,.th,.aith")){
    // con varias fotos (galería), el recuadro sigue a la que se está viendo (galGo lo cambia al pasar)
    i.dataset.bg=photoKind(i);
    if(!box.classList.contains("gal")||i.classList.contains("on")) box.dataset.bg=i.dataset.bg;
  }
  i.classList.add("ok");
};
// los logos (data-logo) no llevan src: lo pone fixLogos ya limpio, así no se bajan dos veces.
// Las fotos de Google se piden con permiso para mirarlas (crossorigin), así photoKind puede leer el contorno.
const imgTag = (u,alt,w,cls,logo) => {
  if(!u) return "";
  const s=logo?"":img(u,w), cors=/^https:\/\/lh3\.googleusercontent\.com\//.test(s);
  return `<img ${cls?`class="${cls}" `:""}${logo?`data-logo="${esc(u)}"`:`src="${esc(s)}"`}${cors?' crossorigin="anonymous"':""} alt="${esc(alt||"")}" loading="lazy" referrerpolicy="no-referrer" onload="imgOk(this)" onerror="imgErr(this)">`;
};

/* Logos ya subidos con mucho margen o con fondo blanco: al mostrarlos se limpian igual que al subirlos
   (logoCanvas), así se ven grandes y sin recuadro blanco. La imagen se lee de lh3.googleusercontent.com,
   que deja leer los píxeles (la miniatura de Drive no). Si no se puede, el logo queda como está.
   El resultado queda guardado en el navegador (ng_logos_v1): en la próxima visita aparecen al instante. */
const LOGOS={}, LOGO_KEY="ng_logos_v1";
let logoMem=null;
function logoStore(){
  if(!logoMem){ try{ logoMem=JSON.parse(localStorage.getItem(LOGO_KEY)||"{}")||{}; }catch(e){ logoMem={}; } }
  return logoMem;
}
function logoKeep(u,v){
  if(v.length>150000) return;   // muy grande para guardarlo: se vuelve a limpiar la próxima vez
  const m=logoStore(); m[u]=v;
  try{ localStorage.setItem(LOGO_KEY,JSON.stringify(m)); }
  catch(e){ logoMem={[u]:v}; try{ localStorage.setItem(LOGO_KEY,JSON.stringify(logoMem)); }catch(_){} }   // sin lugar: se empieza de nuevo
}
const logoUrl=u=>{ const id=driveId(u); return id?lh3(id,800):String(u); };
// logo limpio → imagen liviana: hasta 640 px (alcanza para la pantalla) y en WebP si el navegador puede (si no, PNG)
function logoData(c){
  const k=Math.min(1,640/Math.max(c.width,c.height));
  if(k<1){ const o=document.createElement("canvas"); o.width=Math.max(1,Math.round(c.width*k)); o.height=Math.max(1,Math.round(c.height*k)); o.getContext("2d").drawImage(c,0,0,o.width,o.height); c=o; }
  const w=c.toDataURL("image/webp",0.9);
  return w.startsWith("data:image/webp")?w:c.toDataURL("image/png");
}
// ¿el logo es claro (hecho para fondo oscuro, como uno blanco y naranja)? Entonces se muestra con sus colores.
// Los oscuros (negro sobre fondo blanco o transparente) se siguen pintando de blanco en los estilos oscuros.
function logoTone(c){
  try{
    const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data; let n=0, lum=0;
    for(let i=0;i<d.length;i+=16){   // uno de cada 4 píxeles alcanza
      if(d[i+3]<128) continue;
      lum+=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255; n++;
    }
    return n&&lum/n>0.45?"l":"d";
  }catch(e){ return "d"; }
}
// devuelve {s: la foto limpia (data:...), "" si el logo ya estaba bien (o no se pudo leer), «x» si ya no existe;
//           tone: «l» claro / «d» oscuro}
function logoClean(u){
  if(LOGOS[u]) return LOGOS[u];
  const kept=logoStore()[u], tone=logoStore()["tono|"+u];
  if(kept!==undefined&&tone!==undefined) return LOGOS[u]=Promise.resolve({s:kept==="ok"?"":kept,tone});
  return LOGOS[u]=new Promise(done=>{
    const im=new Image();
    im.crossOrigin="anonymous"; im.referrerPolicy="no-referrer";
    im.onload=()=>{
      if(gonePic(im,im.src)){ done({s:"x",tone:"d"}); return; }   // el archivo ya no está en Drive (no se guarda: puede volver)
      try{
        const c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight;
        c.getContext("2d").drawImage(im,0,0);
        const r=logoCanvas(c,true), s=r.changed?logoData(r.c):"", t=logoTone(r.c);
        logoKeep(u,s||"ok"); logoKeep("tono|"+u,t); done({s,tone:t});
      }catch(e){ done({s:"",tone:"d"}); }
    };
    im.onerror=()=>done({s:"",tone:"d"});
    im.src=logoUrl(u);
  });
}
// logo que ya no existe en Drive: en su lugar va el nombre (de la tienda o de la marca)
function logoGone(i){
  if(i.classList.contains("logoimg")){ i.replaceWith(document.createTextNode(S.nombre)); return; }
  const bt=i.closest(".bt");
  if(bt&&i.alt){
    const sm=bt.querySelector("small"); if(sm&&sm.textContent===i.alt) sm.remove();   // así el nombre no queda dos veces
    i.replaceWith(Object.assign(document.createElement("strong"),{textContent:i.alt}));
  } else i.remove();
}
// cada logo aparece (clase .lg, con un fundido) recién cuando está limpio, así no salta de tamaño
function fixLogos(root){
  (root||document).querySelectorAll("img[data-logo]:not([data-fixed])").forEach(i=>{
    i.dataset.fixed="1";
    const u=i.dataset.logo, show=()=>i.classList.add("lg");
    const plain=()=>{ if(!i.getAttribute("src")) i.src=img(u,500); };
    const t=setTimeout(()=>{ plain(); show(); },2500);   // si Google tarda, se muestra igual
    logoClean(u).then(({s,tone})=>{
      if(!i.isConnected) return;
      clearTimeout(t);
      if(s==="x"){ logoGone(i); return; }
      if(tone==="l") i.classList.add("lgc");   // logo claro: con sus colores (ver .logoimg.lgc en estilos.css)
      i.addEventListener("load",show,{once:true}); i.addEventListener("error",show,{once:true});
      if(s) i.src=s;
      else if(driveId(u)){ i.crossOrigin="anonymous"; i.src=logoUrl(u); }   // la misma que ya se bajó para revisarlo
      else plain();
    });
  });
}

function parseCSV(text){
  const rows=[]; let row=[], cur="", q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){
      if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else q=false; }
      else cur+=c;
    } else if(c==='"') q=true;
    else if(c===','){ row.push(cur); cur=""; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n')i++; row.push(cur); rows.push(row); row=[]; cur=""; }
    else cur+=c;
  }
  if(cur!==""||row.length){ row.push(cur); rows.push(row); }
  if(!rows.length) return [];
  // Si Google no reconoce la fila de títulos (pasa con hojas que son solo texto), devuelve una fila
  // vacía o con letras A, B, C… antes de los datos. La saltamos para usar la fila real de títulos.
  if(rows.length>1 && rows[0].every(c=>String(c).trim()==="")) rows.shift();
  if(rows.length>1 && rows[0].every(c=>/^[A-Z]{1,2}$/.test(String(c).trim()))) rows.shift();
  const head = rows[0].map(h=>slug(h).replace(/-/g,"_"));
  return rows.slice(1).filter(r=>r.some(c=>c.trim()!=="")).map(r=>{
    const o={}; head.forEach((h,i)=>{ if(h) o[h]=(r[i]||"").trim(); }); return o;
  });
}

async function loadTab(name){
  const url=`https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(name)}&headers=1&_=${Date.now()}`;
  const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),15000);
  try{
    const res=await fetch(url,{signal:ctl.signal});
    if(!res.ok) throw new Error("No se pudo leer la pestaña "+name);
    return parseCSV(await res.text());
  } finally { clearTimeout(t); }
}

/* =====================================================================
   Datos
   ===================================================================== */
let DATA={productos:[],marcas:[],categorias:[],paginas:[]};
let usingDemo=false, loadError="";

// «En oferta» (casilla del panel). Si la casilla todavía no se usó en ese producto, cuenta como antes:
// está en oferta si el precio anterior es mayor al precio.
const enOferta=p=>{ const o=String(p.oferta==null?"":p.oferta).trim(); return o?yes(o):num(p.precio_anterior)>num(p.precio); };
// links de fotos guardados juntos: uno por renglón (también sirven espacios; comas no, porque hay links que las llevan)
const fotosOf=v=>String(v||"").split(/\s+/).map(x=>x.trim()).filter(Boolean);
function fotosDe(p){
  const fotos=[...new Set([String(p.imagen||"").trim(),...fotosOf(p.fotos)].filter(Boolean))];
  return {imagen:fotos[0]||"", fotos, loop:fotos.length>1&&yes(p.fotos_loop)};
}
function normalize(raw){
  const prods = raw.productos
    .filter(p=>p.nombre && !no(p.activo))
    .map((p,i)=>({
      id: slug(p.id||p.nombre)||("p"+i),
      nombre:p.nombre, categoria:p.categoria||"Otros", marca:p.marca||"",
      // el precio anterior solo se muestra (tachado) si el producto está en oferta
      precio:num(p.precio), oferta:enOferta(p), anterior:enOferta(p)&&num(p.precio_anterior)>num(p.precio)?num(p.precio_anterior):0,
      // fotos: la principal (imagen) y las demás (columna fotos, un link por renglón); si no hay principal, va la primera.
      // loop (panel > «Pasar las fotos solas»): en las tarjetas y en la ficha van cambiando solas
      ...fotosDe(p),
      descripcion:p.descripcion||"", presentacion:p.presentacion||"",
      sabores:list(p.sabores,","), beneficios:list(p.beneficios,"|"),
      destacado:yes(p.destacado), agotado:yes(p.agotado), tipo:tipoDe(p), tipoNombre:String(p.tipo||"").trim(),
      paginas:String(p.paginas||"").split(/[|,]/).map(x=>slug(x)).filter(Boolean),
      linkPago:/^https?:\/\//i.test(String(p.link_pago||"").trim())?String(p.link_pago).trim():""
    }));
  const seen=new Set();
  prods.forEach(p=>{ let id=p.id,n=2; while(seen.has(id)) id=p.id+"-"+(n++); p.id=id; seen.add(id); });
  // marcas: las de la pestaña Marcas + las que aparezcan en la columna "marca" de los productos
  const brands=new Map();
  (raw.marcas||[]).filter(m=>m.nombre && !no(m.activo)).forEach((m,i)=>brands.set(slug(m.nombre),{
    id:slug(m.nombre), nombre:m.nombre, logo:m.logo||m.imagen||"", descripcion:m.descripcion||"", leyenda:String(m.leyenda||"").trim(), orden:num(m.orden)||(100+i)
  }));
  prods.forEach(p=>{ if(!p.marca) return; const id=slug(p.marca); if(!brands.has(id)) brands.set(id,{id,nombre:p.marca,logo:"",descripcion:"",leyenda:"",orden:999}); });
  // las marcas de la pestaña se muestran aunque todavía no tengan productos
  const marcas=[...brands.values()].sort((a,b)=>a.orden-b.orden||a.nombre.localeCompare(b.nombre));
  // categorías
  const cats=new Map();
  raw.categorias.filter(c=>c.nombre && !no(c.activo)).forEach((c,i)=>cats.set(slug(c.nombre),{
    id:slug(c.nombre), nombre:c.nombre, descripcion:c.descripcion||"", orden:num(c.orden)||(100+i), padre:slug(c.padre||"")
  }));
  prods.forEach(p=>{ const id=slug(p.categoria); if(id&&!cats.has(id)) cats.set(id,{id,nombre:p.categoria,descripcion:"",orden:999,padre:""}); });
  // un solo nivel de subcategorías: si la madre no existe (o es ella misma) queda como principal
  cats.forEach(c=>{ if(!c.padre||c.padre===c.id||!cats.has(c.padre)) c.padre=""; });
  cats.forEach(c=>{ if(c.padre&&cats.get(c.padre).padre) c.padre=cats.get(c.padre).padre; });
  const hasProd=id=>prods.some(p=>slug(p.categoria)===id);
  const categorias=[...cats.values()].sort((a,b)=>a.orden-b.orden||a.nombre.localeCompare(b.nombre))
    .filter(c=>hasProd(c.id)||[...cats.values()].some(k=>k.padre===c.id&&hasProd(k.id)));
  const paginas=raw.paginas.filter(p=>p.titulo && !no(p.activo)).map(p=>({
    titulo:p.titulo, id:slug(p.slug||p.titulo), menu:!no(p.menu||p.mostrar_en_menu||"si"),
    padre:slug(p.padre||""),
    parrafos:String(p.contenido||"").split(/\||\n/).map(x=>x.trim()).filter(Boolean), imagen:p.imagen||""
  }));
  return {productos:prods,marcas,categorias,paginas};
}

/* Lectura de datos: 1) el Google Sheet (rápido y sin límites)  2) el script del panel (respaldo,
   o única fuente si no se puso SHEET_ID). Después de editar en el panel se prefiere el script,
   porque muestra el cambio al instante. */
let preferScript=false;
async function loadViaSheet(){
  const [productos,marcas,categorias,paginas,cfg]=await Promise.all([
    loadTab(CONFIG.TABS.productos),
    loadTab(CONFIG.TABS.marcas).catch(()=>[]),
    loadTab(CONFIG.TABS.categorias).catch(()=>[]),
    loadTab(CONFIG.TABS.paginas).catch(()=>[]),
    loadTab(CONFIG.TABS.config).catch(()=>[])
  ]);
  if(productos.length && !("nombre" in productos[0])) throw new Error("La pestaña Productos no tiene la columna «nombre»");
  return {productos,marcas,categorias,paginas,config:cfg};
}
const rawOf=j=>{ const T=j.tabs||{}, N=CONFIG.TABS; return {productos:T[N.productos]||[],marcas:T[N.marcas]||[],categorias:T[N.categorias]||[],paginas:T[N.paginas]||[],config:T[N.config]||[]}; };
/* Copia rápida en Netlify (/api/datos, ver 3-NETLIFY-datos-rapidos): la usa solo la primera visita,
   para mostrar la tienda al instante. Después se confirma con Google (syncData). Si no está
   (vista previa, Netlify Drop, o falla), se piden los datos directo a Google, como siempre. */
async function loadViaCdn(){
  if(!/^https?:$/.test(location.protocol)||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) throw new Error("sin copia rápida");
  const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),4000);
  try{
    const r=await fetch("/api/datos",{signal:ctl.signal});
    if(!r.ok) throw new Error("copia rápida: "+r.status);
    const j=await r.json();
    if(!j||!j.ok) throw new Error("copia rápida inválida");
    return rawOf(j);
  } finally { clearTimeout(t); }
}
async function loadViaScript(){
  const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),20000);
  try{
    const u=CONFIG.ADMIN_API+(CONFIG.ADMIN_API.includes("?")?"&":"?")+"action=public&_="+Date.now();
    const j=await (await fetch(u,{signal:ctl.signal})).json();
    if(!j||!j.ok) throw new Error((j&&j.error)||"Respuesta inválida del script");
    return rawOf(j);
  } finally { clearTimeout(t); }
}
async function fetchRaw(){
  const srcs=[]; if(CONFIG.SHEET_ID) srcs.push(loadViaSheet); if(CONFIG.ADMIN_API) srcs.push(loadViaScript);
  if(preferScript && srcs.length===2) srcs.reverse();
  let err; for(const f of srcs){ try{ return await f(); }catch(e){ console.warn(e); err=e; } }
  throw err;
}
const CACHE_KEY="ng_data_v1";
const cacheKey=()=>CONFIG.SHEET_ID+"|"+CONFIG.ADMIN_API;
function readCache(){ try{ const j=JSON.parse(localStorage.getItem(CACHE_KEY)||"null"); if(j&&j.k===cacheKey()&&j.raw) return j.raw; }catch(e){} return null; }
function writeCache(raw){ try{ localStorage.setItem(CACHE_KEY,JSON.stringify({k:cacheKey(),t:Date.now(),raw})); }catch(e){} }
const EMPTY_OK=new Set(["anuncio","banner_imagen","banner_texto","instagram","pie","pagos","pagos_detalle","email","direccion","horarios","logo_imagen"]);
function applyRaw(raw){
  S={...CONFIG.DEFAULTS};
  (raw.config||[]).forEach(r=>{ if(!r.clave) return; const k=slug(r.clave).replace(/-/g,"_"); if(r.valor!==""||EMPTY_OK.has(k)) S[k]=r.valor; });
  DATA=normalize(raw);
  S.whatsapp=String(S.whatsapp||"").replace(/\D/g,"");
  applyChrome();
}
async function loadAll(){
  usingDemo=false; loadError="";
  let raw=DEMO;
  if(CONFIG.SHEET_ID||CONFIG.ADMIN_API){
    try{ raw=await fetchRaw(); preferScript=false; writeCache(raw); }
    catch(e){
      console.warn(e); usingDemo=true; raw=DEMO;
      loadError="No pudimos leer los datos de la tienda. Revisá que la dirección ADMIN_API (en config.js) sea la que termina en /exec y que el panel esté implementado como «Cualquier persona». Si usás SHEET_ID, revisá que el Sheet esté compartido como «Cualquier persona con el enlace».";
    }
  } else usingDemo=true;
  applyRaw(raw);
}
const payList=()=>String(S.pagos||"").split(/[|,]/).map(x=>x.trim()).filter(Boolean);
window.logoErr=i=>{ if(!tryAlt(i)) i.replaceWith(document.createTextNode(S.nombre)); };
function applyTheme(){
  const v=String(S.estilo||"grafito").toLowerCase(), t=v.startsWith("claro")?"claro":v.startsWith("negro")?"negro":"grafito";
  if(t==="grafito") delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema=t;
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content={claro:"#FFFFFF",negro:"#0D0C0A",grafito:"#121417"}[t];
  try{ localStorage.setItem("ngw_tema",t); }catch(e){}
}
function applyChrome(){
  applyTheme();
  document.title=`${S.nombre} | Suplementos`;
  const logo=S.logo_imagen?`<img class="logoimg" data-logo="${esc(S.logo_imagen)}" alt="${esc(S.nombre)}" referrerpolicy="no-referrer" onload="imgOk(this)" onerror="logoErr(this)">`:"";
  const cur=$("#logo img");
  if(logo&&cur&&cur.dataset.logo===S.logo_imagen){ cur.alt=S.nombre; }   // el mismo logo: no se vuelve a dibujar (así no parpadea)
  else if(logo){ $("#logo").innerHTML=logo; $("#mlogo").innerHTML=logo; fixLogos($("#logo")); fixLogos($("#mlogo")); } else { $("#logo").textContent=S.nombre; $("#mlogo").textContent=S.nombre; }
  const a=$("#ann"); a.textContent=S.anuncio||""; a.hidden=!S.anuncio;
  const pl=payList(), cp=$("#cartpay");
  cp.hidden=!pl.length; cp.textContent=pl.length?"Medios de pago: "+pl.join(", ")+(S.pagos_detalle?". "+S.pagos_detalle:""):"";
  renderFooter(); renderNav(); renderCart();   // el carrito depende de la configuración (entrega, transferencia)
}
function renderFooter(){
  const yr=new Date().getFullYear();
  const cats=DATA.categorias.filter(c=>!c.padre).slice(0,5).map(c=>`<a href="#/c/${c.id}">${esc(c.nombre)}</a>`).join("");
  const pages=DATA.paginas.filter(p=>!p.padre).slice(0,5).map(p=>`<a href="#/pagina/${p.id}">${esc(p.titulo)}</a>`).join("");
  const wa=S.whatsapp?`<a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`:"";
  const ig=S.instagram?`<a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a>`:"";
  const em=S.email?`<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`:"";
  const dir=S.direccion?`<span class="l">${esc(S.direccion)}</span>`:"";
  const hor=S.horarios?`<span class="l">${esc(S.horarios)}</span>`:"";
  const any=wa||ig||em||dir||hor;
  const pl=payList();
  const fpay=pl.length?`<div class="fpay"><h4>Medios de pago</h4><div>${pl.map(x=>`<span class="pay">${esc(x)}</span>`).join("")}</div>${S.pagos_detalle?`<p>${esc(S.pagos_detalle)}</p>`:""}</div>`:"";
  $("#sitefoot").innerHTML=`<div class="wrap fcols">
    <div><div class="flogo">${esc(S.nombre)}</div>${S.pie?`<p>${esc(S.pie)}</p>`:""}${fpay}</div>
    <div><h4>Tienda</h4><a href="#/marcas">Marcas</a><a href="#/tienda">Toda la tienda</a>${cats}</div>
    ${pages?`<div><h4>Información</h4>${pages}</div>`:""}
    ${any?`<div><h4>Contacto</h4>${wa}${ig}${em}${dir}${hor}</div>`:""}
  </div><div class="wrap"><div class="fbot">© ${yr} ${esc(S.nombre)}. Todos los derechos reservados.</div></div>`;
  $("#mf").innerHTML=wa+ig+em;
}

function reconcileCart(){
  if(usingDemo) return;
  let changed=false;
  cart=cart.filter(i=>{
    const p=DATA.productos.find(x=>x.id===i.id);
    if(!p||p.agotado||sinPrecio(p)){ changed=true; return false; }
    if(p.precio!==i.precio||p.nombre!==i.nombre||p.imagen!==i.imagen){ i.precio=p.precio; i.nombre=p.nombre; i.imagen=p.imagen; changed=true; }
    return true;
  });
  if(changed){ saveCart(); renderCart(); }
}
async function init(){
  try{
    let first=(CONFIG.SHEET_ID||CONFIG.ADMIN_API)?readCache():null;
    // primera visita: la copia rápida de Netlify (así no queda «Cargando…» esperando a Google)
    if(!first&&CONFIG.ADMIN_API){ try{ first=await loadViaCdn(); writeCache(first); }catch(e){ first=null; } }
    if(first){
      // se muestra enseguida (lo último que se vio, o la copia rápida) y se confirma con Google en segundo plano
      usingDemo=false; loadError=""; applyRaw(first); route();
      try{ await syncData(); }catch(e){ console.warn(e); }
    } else { await loadAll(); reconcileCart(); route(); }
    trackVisit();
  }
  catch(e){ console.error(e); $("#app").innerHTML=`<div class="wrap"><div class="empty" style="margin-top:80px">Algo salió mal al cargar la tienda. Probá recargar la página.</div></div>`; }
}
$("#skip").addEventListener("click",e=>{ e.preventDefault(); const a=$("#app"); a.setAttribute("tabindex","-1"); a.focus(); a.scrollIntoView(); });
let lastSync=Date.now();
// trae los datos de nuevo; si falla, sigue lo que ya se estaba mostrando (nunca pasa a los de ejemplo)
const refreshData=async()=>{
  const raw=await fetchRaw(); preferScript=false; lastSync=Date.now(); writeCache(raw);
  usingDemo=false; loadError=""; applyRaw(raw); reconcileCart();
};
// en segundo plano: si los datos cambiaron, se actualiza lo que se ve (sin mover la página)
async function syncData(){
  const raw=await fetchRaw(); preferScript=false; lastSync=Date.now();
  const old=readCache();
  if(old&&JSON.stringify(raw)===JSON.stringify(old)) return;
  writeCache(raw); usingDemo=false; loadError=""; applyRaw(raw); reconcileCart();
  if(!CUR.startsWith("#/admin")) route(true);
}
// al volver a la pestaña (o a la app del navegador en el celular) se traen los datos de nuevo,
// así aparece lo que se cargó en el panel mientras tanto
addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible"||Date.now()-lastSync<20000||!(CONFIG.SHEET_ID||CONFIG.ADMIN_API)||CUR.startsWith("#/admin")) return;
  lastSync=Date.now();
  syncData().catch(e=>console.warn(e));
});

/* =====================================================================
   Estadísticas (se mandan agrupadas al servidor; las visitas del administrador no cuentan)
   ===================================================================== */
const TRK={q:[],timer:0,lastView:"",lastQ:""};
const trackable=()=>!!CONFIG.ADMIN_API&&!usingDemo&&!ADM.token&&!CUR.startsWith("#/admin");
function track(t,data){
  if(!trackable()) return;
  TRK.q.push(Object.assign({t},data||{}));
  if(TRK.q.length>=40) flushTrack();
  else if(!TRK.timer) TRK.timer=setTimeout(flushTrack,8000);
}
function flushTrack(beacon){
  clearTimeout(TRK.timer); TRK.timer=0;
  if(!TRK.q.length||!CONFIG.ADMIN_API) return;
  const body=JSON.stringify({action:"track",ev:TRK.q.splice(0,60)});
  try{
    if(beacon&&navigator.sendBeacon&&navigator.sendBeacon(CONFIG.ADMIN_API,new Blob([body],{type:"text/plain;charset=utf-8"}))) return;
    fetch(CONFIG.ADMIN_API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body,keepalive:true}).catch(()=>{});
  }catch(e){}
}
addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") flushTrack(true); });
addEventListener("pagehide",()=>flushTrack(true));
function trackVisit(){
  if(!trackable()) return;
  let first=true, nuevo=false;
  try{
    first=!sessionStorage.getItem("ng_v"); sessionStorage.setItem("ng_v","1");
    const today=new Date().toISOString().slice(0,10);
    nuevo=localStorage.getItem("ng_day")!==today; localStorage.setItem("ng_day",today);
  }catch(e){}
  if(first) track("visita",nuevo?{nuevo:1}:{});
}
function trackRoute(parts,params){
  if(parts[0]==="p"&&DATA.productos.some(x=>x.id===parts[1])&&TRK.lastView!==parts[1]){ TRK.lastView=parts[1]; track("vista",{id:parts[1]}); }
  const q=parts[0]==="tienda"?(params.get("q")||"").trim():"";
  if(q&&q!==TRK.lastQ){ TRK.lastQ=q; track("busqueda",{q}); }
}

/* =====================================================================
   Vistas
   ===================================================================== */
function renderNav(){
  const h=CUR;
  // «Categorías» va primero (si hay alguna): es la forma más directa de encontrar lo que buscás
  const items=(topCats().length?[["#/categorias","Categorías",h.startsWith("#/categorias")||h.startsWith("#/c/")]]:[]).concat([
    ["#/marcas","Marcas",h.startsWith("#/marcas")||h.startsWith("#/m/")],
    ["#/tienda","Tienda",h.startsWith("#/tienda")||(!topCats().length&&h.startsWith("#/c/"))]
  ]).concat(quizOn()?[["#/armar","Armá tu stack",h.startsWith("#/armar")]]:[]).concat(guia().length?[["#/guia","Guía",h.startsWith("#/guia")]]:[]).concat(DATA.paginas.filter(p=>p.menu&&!p.padre).map(p=>["#/pagina/"+p.id,p.titulo,h==="#/pagina/"+p.id||DATA.paginas.some(k=>k.padre===p.id&&h==="#/pagina/"+k.id)]));
  const html=items.map(([href,t,on])=>`<a href="${href}" class="${on?"on":""}">${esc(t)}</a>`).join("");
  $("#nav").innerHTML=html; $("#mnav").innerHTML=html;
}

// Producto visible que todavía no tiene precio: en la tienda dice «Consultá el precio» y se consulta por
// WhatsApp; no va al carrito ni a los stacks (así nunca se ve ni se pide a $0).
function sinPrecio(p){ return !(p&&p.precio>0); }
// El tamaño debajo del nombre en las tarjetas, si el nombre no lo dice: así «Creatina monohydrato» de 150 g
// y de 1 kg no parecen el mismo producto repetido.
function presCard(p){
  const pr=String(p.presentacion||"").replace(/\s+/g," ").trim(), n=(pr.match(/\d+(?:[.,]\d+)?/)||[])[0];
  if(!pr||(n&&new RegExp("(^|\\D)"+n.replace(/[.,]/,"[.,]")+"(\\D|$)").test(p.nombre))) return "";
  return pr;
}
// foto del producto. Con varias fotos: en la ficha, galería con flechas (gal); en las tarjetas, una sola,
// salvo que pasen solas (loop). Las fotos se apilan y se ve la que tiene «on» (ver galGo).
const ARR_SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function ph(p,gal){
  const fs=p.fotos||[], many=fs.length>1&&(gal||p.loop);
  const imgs=many?fs.map((u,i)=>imgTag(u,i?`${p.nombre}, foto ${i+1}`:p.nombre,PW,i?"":"on")).join(""):imgTag(p.imagen,p.nombre,PW);
  const nav=many&&gal?`<button type="button" class="gnav gl" data-gal="-1" aria-label="Foto anterior">${ARR_SVG("M15 5l-7 7 7 7")}</button><button type="button" class="gnav gr" data-gal="1" aria-label="Foto siguiente">${ARR_SVG("M9 5l7 7-7 7")}</button>`:"";
  const dots=many?`<span class="gdots" aria-hidden="true">${fs.map((_,i)=>`<i${i?"":' class="on"'}></i>`).join("")}</span>`:"";
  return `<div class="ph${many?" gal":""}${many&&p.loop?" loop":""}"><span class="ini" aria-hidden="true">${esc(p.nombre.charAt(0))}</span>${imgs}${p.agotado?`<span class="tag off">Agotado</span>`:(p.oferta?`<span class="tag">Oferta</span>`:"")}${nav}${dots}</div>`;
}
// muestra otra foto de la galería: v = 1 / -1 (siguiente / anterior) o "=n" (la n)
function galGo(box,v){
  const im=[...box.querySelectorAll(":scope>img")]; if(im.length<2) return;
  let cur=im.findIndex(x=>x.classList.contains("on")); if(cur<0) cur=0;
  const n=String(v)[0]==="="?Math.min(im.length-1,Math.max(0,+String(v).slice(1))):(cur+(+v)+im.length)%im.length;
  im.forEach((x,i)=>x.classList.toggle("on",i===n));
  if(im[n].dataset.bg!==undefined) box.dataset.bg=im[n].dataset.bg;
  box.querySelectorAll(".gdots i").forEach((d,i)=>d.classList.toggle("on",i===n));
  const th=box.parentElement&&box.parentElement.querySelector(".gth");
  if(th) th.querySelectorAll("button").forEach((b,i)=>{ b.classList.toggle("on",i===n); if(i===n) b.setAttribute("aria-current","true"); else b.removeAttribute("aria-current"); });
  box._t=Date.now();
}
// flechas y fotitos de la ficha: al tocarlas, la galería deja de pasar sola (la maneja el cliente)
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-gal]"); if(!b) return;
  const box=b.closest(".ph")||(b.closest(".pdg")||document).querySelector(".ph.gal"); if(!box) return;
  e.preventDefault(); box.classList.add("hold"); galGo(box,b.dataset.gal);
});
// en el celular, deslizar la foto de la ficha para pasar a la otra
const GSW={};
document.addEventListener("pointerdown",e=>{ const b=e.target.closest&&e.target.closest(".pdg .ph.gal"); GSW.box=b||null; if(b){ GSW.x=e.clientX; GSW.y=e.clientY; } },{passive:true});
document.addEventListener("pointerup",e=>{
  const b=GSW.box; GSW.box=null; if(!b) return;
  const dx=e.clientX-GSW.x, dy=e.clientY-GSW.y;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){ b.classList.add("hold"); galGo(b,dx<0?1:-1); }
},{passive:true});
// fotos que pasan solas (loop): cada 3,2 s la que sigue, cada tarjeta a su tiempo, solo las que están a la vista,
// y no mientras el mouse está encima. Con «menos movimiento» en el sistema no pasan solas.
if(MOTION) setInterval(()=>{
  if(document.hidden) return;
  const now=Date.now(), vh=innerHeight;
  document.querySelectorAll(".ph.loop:not(.hold)").forEach(b=>{
    if(!b._t){ b._t=now-Math.random()*2400; return; }
    if(now-b._t<3200) return;
    const r=b.getBoundingClientRect(); if(r.bottom<0||r.top>vh||b.matches(":hover")) return;
    galGo(b,1);
  });
},400);
function card(p){
  const many=(p.sabores||[]).length>1, ask=sinPrecio(p), pr=presCard(p);
  const q=p.agotado||ask?"":`<div class="qwrap"><button type="button" class="qadd" data-qadd="${esc(p.id)}" aria-label="${many?"Elegir sabor de ":"Agregar al carrito: "}${esc(p.nombre)}" title="${many?"Elegir sabor":"Agregar al carrito"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>`;
  return `<div class="item"><a class="card" href="#/p/${p.id}">${ph(p)}<div>
    ${p.marca?`<span class="brand">${esc(p.marca)}</span>`:""}
    <h3>${esc(p.nombre)}</h3>${pr?`<small class="pres">${esc(pr)}</small>`:""}
    <div class="price">${ask?`<b class="ask">Consultá el precio</b>`:`<b>${money(p.precio)}</b>${p.anterior>p.precio?`<s>${money(p.anterior)}</s>`:""}`}</div>
    ${ask?"":tLine(p.precio)}
  </div></a>${q}</div>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-qadd]"); if(!b) return;
  const p=DATA.productos.find(x=>x.id===b.dataset.qadd); if(!p) return;
  if((p.sabores||[]).length>1||sinPrecio(p)){ location.hash="#/p/"+p.id; return; }
  addToCart(p,(p.sabores||[])[0]||"",1);
});
const countOf = id => DATA.productos.filter(p=>slug(p.marca)===id).length;
const countTxt = n => n ? n+" producto"+(n===1?"":"s") : "";
function brandTile(b){
  // abajo del logo va el texto escrito en el panel («leyenda»); si no hay, el nombre y cuántos productos tiene
  const sub=b.leyenda||[b.logo?b.nombre:"",countTxt(countOf(b.id))].filter(Boolean).join(", ");
  return `<a class="bt" href="#/m/${b.id}">${b.logo?imgTag(b.logo,b.nombre,500,"",1):`<strong>${esc(b.nombre)}</strong>`}${sub?`<small>${esc(sub)}</small>`:""}</a>`;
}

const accentTitle=t=>esc(String(t||"").trim());

/* ---------- portada con video ---------- */
// Si algún día reemplazás los videos por otros con el mismo nombre, subí este número:
// así los navegadores que guardaron el video anterior bajan el nuevo.
const VIDEO_V="4";
// con «ahorro de datos» o conexión muy lenta no se baja el video: queda la foto de portada
const lowData=()=>{ const c=navigator.connection; return !!(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||""))); };
const wantVideo=()=>!no(S.video_activo)&&!!S.banner_video;
const hasVideo=()=>wantVideo()&&!lowData();
const vurl=u=>/^(blob|data):/.test(u)?u:u+(u.includes("?")?"&":"?")+"v="+VIDEO_V;
// archivos del video en orden de preferencia: si uno no carga, el navegador pasa solo al siguiente
function heroSources(){
  if(S.banner_video!==CONFIG.DEFAULTS.banner_video) return [[S.banner_video,"video/mp4"]];   // video propio cargado en el panel
  const out=[];
  if(innerWidth>1100&&S.banner_video_hd) out.push([vurl(S.banner_video_hd),"video/mp4"]);
  out.push([vurl(S.banner_video),"video/mp4"]);
  if(S.banner_video_webm) out.push([vurl(S.banner_video_webm),"video/webm"]);
  return out;
}
function bannerHTML(){
  const link=S.banner_link||"#/marcas";
  const ext=!link.startsWith("#");
  const custom=S.banner_video!==CONFIG.DEFAULTS.banner_video;
  const vid=hasVideo();
  const poster=(wantVideo()&&!custom)?S.banner_poster:(S.banner_imagen?img(S.banner_imagen,1920):"");
  const hasImg=vid||!!poster;
  const b1=hasImg?"btn light":"btn", b2=hasImg?"btn line":"btn out";
  const bg=poster?`<img class="bgimg" src="${esc(poster)}" alt="" loading="eager" fetchpriority="high" referrerpolicy="no-referrer" onerror="imgErr(this)">`:"";
  const video=vid?`<video class="bgimg" id="heroVideo" muted autoplay loop playsinline preload="auto" ${poster?`poster="${esc(poster)}"`:""} aria-hidden="true" disablepictureinpicture>${heroSources().map(([u,t])=>`<source src="${esc(u)}" type="${t}">`).join("")}</video>`:"";
  return `<section class="banner ${hasImg?"has-img":""} ${vid?"has-video":""}" aria-label="Portada">
    <div class="hbg">${bg}${video}</div>
    <div class="wrap in">
      <h1>${accentTitle(S.banner_titulo)}</h1>
      ${S.banner_texto?`<p>${esc(S.banner_texto)}</p>`:""}
      <div class="acts">
        <a class="${b1}" href="${esc(link)}" ${ext?'target="_blank" rel="noopener"':""}>${esc(S.banner_boton||"Ver marcas")}</a>
        <a class="${b2}" href="#/tienda">Ver la tienda</a>
      </div>
    </div>
    ${vid?`<button class="vpp" id="heroPP" type="button" aria-label="Pausar video"><span class="i-pause" aria-hidden="true"></span></button>`:""}
    ${hasImg?`<button class="scue" id="heroCue" type="button" aria-label="Bajar al contenido"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`:""}
  </section>`;
}
let heroUserPaused=false, heroIO=null;
function startHero(){
  const cue=$("#heroCue");
  if(cue) cue.onclick=()=>{ const b=cue.closest(".banner"); window.scrollTo({top:b.getBoundingClientRect().bottom+scrollY,behavior:"smooth"}); };
  const v=$("#heroVideo"), pp=$("#heroPP"); if(!v) return;
  v.muted=true; v.defaultMuted=true; v.playsInline=true;
  let off=false;   // la portada quedó fuera de pantalla
  const label=()=>{ if(!pp) return; const paused=v.paused; pp.setAttribute("aria-label",paused?"Reproducir video":"Pausar video"); pp.firstElementChild.className=paused?"i-play":"i-pause"; };
  const go=()=>{ if(heroUserPaused||off||!v.isConnected||!v.paused) return; const r=v.play(); if(r&&r.catch) r.catch(()=>{}); };
  // fuera de pantalla el video se pausa (ahorra batería y datos) y sigue solo al volver
  if(heroIO) heroIO.disconnect();
  if("IntersectionObserver" in window){
    heroIO=new IntersectionObserver(es=>{
      if(!v.isConnected){ heroIO.disconnect(); return; }
      off=!es[es.length-1].isIntersecting;
      if(off){ if(!v.paused) v.pause(); } else go();
    });
    heroIO.observe(v.closest(".banner"));
  }
  go();
  v.addEventListener("loadeddata",go); v.addEventListener("canplay",go);
  v.addEventListener("play",label); v.addEventListener("pause",label);
  // el video completo se repite sin parar; si algún navegador ignora «loop», vuelve a empezar igual
  v.loop=true; v.addEventListener("ended",()=>{ if(heroUserPaused) return; v.currentTime=0; go(); });
  // si ningún archivo de video carga (o el video está dañado), queda la foto de portada
  const lastSrc=v.querySelector("source:last-of-type");
  if(lastSrc) lastSrc.addEventListener("error",()=>v.remove());
  v.addEventListener("error",()=>v.remove());
  // si el navegador bloquea la reproducción automática, arranca con el primer toque o desplazamiento
  ["pointerdown","touchstart","scroll","keydown"].forEach(ev=>addEventListener(ev,go,{once:true,passive:true}));
  if(pp) pp.onclick=()=>{ if(v.paused){ heroUserPaused=false; go(); } else { heroUserPaused=true; v.pause(); } label(); };
  label();
}

function viewHome(){
  const empty=!DATA.productos.length&&!usingDemo;
  const feat=DATA.productos.filter(p=>p.destacado); const show=(feat.length?feat:DATA.productos).slice(0,8);
  const sec=(title,link,body)=>`<section class="blk"><div class="head"><h2>${title}</h2>${link||""}</div>${body}</section>`;
  const on=k=>yes(S["inicio_"+k]);   // panel > Tienda > Qué se ve en el inicio
  const brandsSec=on("marcas")&&DATA.marcas.length?sec("Marcas",`<a href="#/marcas">Ver todas</a>`,`<div class="brands home">${DATA.marcas.map(brandTile).join("")}</div>`):"";
  let html;
  if(empty){
    html=sec("Estamos preparando la tienda","",`<p class="prep">Muy pronto vas a encontrar acá los productos.${S.whatsapp?" Mientras tanto, podés escribirnos por WhatsApp.":""}</p>${S.whatsapp?`<a class="btn" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`:""}`)+brandsSec;
  } else {
    html=(yes(S.repetir_pedido)?reorderCard():"")+(on("stack")?stackCTA():"")
      +(on("destacados")?sec("Destacados",`<a href="#/tienda">Ver todo</a>`,show.length?`<div class="grid">${show.map(card).join("")}</div>`:`<div class="empty">Todavía no hay productos cargados.</div>`):"")
      +(on("categorias")&&topCats().length?sec("Categorías","",`<div class="catgrid">${topCats().map(catTile).join("")}</div>`):"")
      +brandsSec;
  }
  return html+(loadError?`<p class="notice">${esc(loadError)}</p>`:(usingDemo?`<p class="crumbs" style="margin-top:40px">Estás viendo productos de ejemplo. Conectá el panel (ADMIN_API, en config.js) para mostrar los tuyos.</p>`:""));
}

function viewBrands(){
  return `<div class="page-top"><div class="crumbs"><a href="#/">Inicio</a> / Marcas</div>
  <div class="head"><h2>Marcas</h2><span class="crumbs" style="margin:0">${DATA.marcas.length} marca${DATA.marcas.length===1?"":"s"}</span></div>
  ${DATA.marcas.length?`<div class="brands">${DATA.marcas.map(brandTile).join("")}</div>`:`<div class="empty">Todavía no hay marcas cargadas.</div>`}</div>`;
}

function sortTool(sort){
  return `<select id="sort" aria-label="Ordenar"><option value="">Orden original</option><option value="menor" ${sort==="menor"?"selected":""}>Menor precio</option><option value="mayor" ${sort==="mayor"?"selected":""}>Mayor precio</option></select>`;
}
// por precio: los que todavía no tienen precio van al final
function applySort(items,sort){ items=items.slice(); if(sort==="menor") items.sort((a,b)=>(sinPrecio(a)-sinPrecio(b))||(a.precio-b.precio)); if(sort==="mayor") items.sort((a,b)=>(sinPrecio(a)-sinPrecio(b))||(b.precio-a.precio)); return items; }

function viewBrand(id, sort){
  const b=DATA.marcas.find(x=>x.id===id); if(!b) return view404();
  const items=applySort(DATA.productos.filter(p=>slug(p.marca)===id),sort);
  return `<div class="page-top"><div class="crumbs"><a href="#/">Inicio</a> / <a href="#/marcas">Marcas</a> / ${esc(b.nombre)}</div>
  <div class="bh">${b.logo?imgTag(b.logo,b.nombre,500,"",1):""}<div><h2>${esc(b.nombre)}</h2>${b.descripcion?`<p>${esc(b.descripcion)}</p>`:""}</div></div>
  ${items.length?`<div class="tools"><span class="crumbs" style="margin:0">${items.length} producto${items.length===1?"":"s"}</span>${sortTool(sort)}</div>
  <div class="grid">${items.map(card).join("")}</div>`:`<div class="empty">Muy pronto vas a encontrar acá los productos de ${esc(b.nombre)}.${S.whatsapp?" Si buscás algo puntual, escribinos por WhatsApp.":""}</div>`}</div>`;
}

const topCats=()=>DATA.categorias.filter(c=>!c.padre);
const subCats=id=>DATA.categorias.filter(c=>c.padre===id);
const inCat=(p,id)=>{ const s=slug(p.categoria); return s===id||subCats(id).some(c=>c.id===s); };
// página de todas las categorías (menú «Categorías»): cada una con sus subcategorías y cuántos productos tiene
// recuadro de una categoría (página Categorías y bloque «Categorías» del inicio): inicial grande de fondo,
// cuántos productos tiene, el nombre y sus subcategorías (o la descripción)
function catTile(c){
  const sb=subCats(c.id), k=DATA.productos.filter(p=>inCat(p,c.id)).length, info=sb.length?sb.map(x=>x.nombre).join(" · "):c.descripcion;
  return `<a class="cat" href="#/c/${c.id}"><span class="catini" aria-hidden="true">${esc(c.nombre.charAt(0))}</span>${k?`<span class="catn">${k} producto${k===1?"":"s"}</span>`:""}<strong>${esc(c.nombre)}</strong>${info?`<small>${esc(info)}</small>`:""}</a>`;
}
function viewCategories(){
  const T=topCats();
  return `<div class="page-top"><div class="crumbs"><a href="#/">Inicio</a> / Categorías</div>
  <div class="head"><h2>Categorías</h2><span class="crumbs" style="margin:0">${T.length} categoría${T.length===1?"":"s"}</span></div>
  ${T.length?`<div class="catgrid">${T.map(catTile).join("")}</div>
  <p style="margin-top:28px"><a class="btn out" href="#/tienda">Ver todos los productos</a></p>`:`<div class="empty">Todavía no hay categorías.</div>`}</div>`;
}
function viewCatalog(catId, q, sort, marca){
  const cat=DATA.categorias.find(c=>c.id===catId);
  const parent=cat&&cat.padre?DATA.categorias.find(c=>c.id===cat.padre):null;
  const top=parent||cat, subs=top?subCats(top.id):[];
  let items=DATA.productos.filter(p=>(!catId||inCat(p,catId))&&(!marca||slug(p.marca)===marca)&&(!q||(p.nombre+" "+p.marca+" "+p.categoria).toLowerCase().includes(q.toLowerCase())));
  items=applySort(items,sort);
  const title=cat?esc(cat.nombre):(q?`Resultados para “${esc(q)}”`:"Toda la tienda");
  const selBrands=DATA.marcas.filter(b=>countOf(b.id)||b.id===marca);
  const brandSel=selBrands.length>1?`<select id="brandSel" aria-label="Filtrar por marca"><option value="">Todas las marcas</option>${selBrands.map(b=>`<option value="${b.id}" ${b.id===marca?"selected":""}>${esc(b.nombre)}</option>`).join("")}</select>`:"";
  return `
  <div class="page-top">
  <div class="crumbs"><a href="#/">Inicio</a> / ${cat?`<a href="#/categorias">Categorías</a>`:`<a href="#/tienda">Tienda</a>`}${parent?` / <a href="#/c/${parent.id}">${esc(parent.nombre)}</a>`:""}${cat?` / ${esc(cat.nombre)}`:""}</div>
  <div class="head"><h2>${title}</h2><span class="crumbs" style="margin:0">${items.length} producto${items.length===1?"":"s"}</span></div>
  <div class="tools">
    <div class="chips"><a class="chip ${!catId?"on":""}" href="#/tienda">Todo</a>${topCats().map(c=>`<a class="chip ${top&&c.id===top.id?"on":""}" href="#/c/${c.id}">${esc(c.nombre)}</a>`).join("")}</div>
    <div class="rt">
      <form class="search" id="hsearch" role="search"><input type="search" value="${esc(q)}" placeholder="Buscar producto o marca" aria-label="Buscar productos"><button type="submit">Buscar</button></form>
      ${brandSel}${sortTool(sort)}
    </div>
  </div>
  ${subs.length?`<div class="chips subchips" aria-label="Subcategorías"><a class="chip ${catId===top.id?"on":""}" href="#/c/${top.id}">Todo ${esc(top.nombre)}</a>${subs.map(c=>`<a class="chip ${c.id===catId?"on":""}" href="#/c/${c.id}">${esc(c.nombre)}</a>`).join("")}</div>`:""}
  ${items.length?`<div class="grid">${items.map(card).join("")}</div>`:`<div class="empty">No encontramos productos con ese filtro. <a href="#/tienda">Ver toda la tienda</a></div>`}
  </div>`;
}

function consultLink(p,sabor){
  if(!S.whatsapp) return "";
  const base=/^https?:/.test(location.protocol)?location.href.split("#")[0]+"#/p/"+p.id:"";
  const what=sinPrecio(p)?`quiero consultar el precio de ${p.nombre}${p.marca?" ("+p.marca+")":""}${sabor?", sabor "+sabor:""}`:`quiero consultar por ${p.nombre}`;
  const msg=`Hola ${S.nombre}, ${what}${base?"\n"+base:""}`;
  return `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
}
function viewProduct(id){
  const p=DATA.productos.find(x=>x.id===id);
  if(!p) return view404();
  const bid=slug(p.marca);
  let rel=bid?DATA.productos.filter(x=>x.id!==p.id&&slug(x.marca)===bid):[];
  let relTitle=p.marca?`Más de ${p.marca}`:"";
  if(rel.length<2){ rel=DATA.productos.filter(x=>x.id!==p.id&&slug(x.categoria)===slug(p.categoria)); relTitle=`Más de ${p.categoria}`; }
  rel=rel.slice(0,4);
  const ask=sinPrecio(p), wa=consultLink(p,ask?(p.sabores[0]||""):"");
  const consult=wa?`<a class="btn out" id="consult" href="${wa}" target="_blank" rel="noopener">Consultar por WhatsApp</a>`:"";
  const payNow=p.linkPago?`<a class="btn out" id="paynow" href="${esc(p.linkPago)}" target="_blank" rel="noopener">Pagar ahora</a>`:"";
  const pl=payList(); const payLine=pl.length?`<p class="payline">Medios de pago: ${pl.map(esc).join(", ")}</p>`:"";
  // compartir: solo con la tienda publicada (un archivo abierto desde la compu no tiene link para mandar)
  const share=/^https?:/.test(location.protocol)?`<button type="button" class="shr" id="share" aria-label="Compartir este producto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6"/></svg>Compartir</button>`:"";
  return `
  <div class="page-top"><div class="crumbs"><a href="#/">Inicio</a> / ${p.marca?`<a href="#/m/${bid}">${esc(p.marca)}</a>`:`<a href="#/tienda">Tienda</a>`} / ${esc(p.nombre)}</div>
  <div class="pd">
    <div class="pdg">${ph(p,1)}${p.fotos.length>1?`<div class="gth">${p.fotos.map((u,i)=>`<button type="button" data-gal="=${i}" aria-label="Ver la foto ${i+1}"${i?"":' class="on" aria-current="true"'}>${imgTag(u,"",PW)}</button>`).join("")}</div>`:""}</div>
    <div class="info">
      ${p.marca||share?`<div class="pdt">${p.marca?`<a class="brandl" href="#/m/${bid}">${esc(p.marca)}</a>`:""}${share}</div>`:""}
      <h1>${esc(p.nombre)}</h1>
      <div class="price">${ask?`<b class="big ask">Consultá el precio</b>`:`<b class="big">${money(p.precio)}</b>${p.anterior>p.precio?`<s>${money(p.anterior)}</s>`:""}`}</div>
      ${!ask&&tPct()?`<p class="tline"><b>${money(tPrice(p.precio))}</b> pagando con transferencia (${tPct()}% off)</p>`:""}
      ${p.descripcion?`<p>${esc(p.descripcion)}</p>`:""}
      ${p.beneficios.length?`<ul>${p.beneficios.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}
      ${p.presentacion?`<p style="color:var(--muted)">Presentación: ${esc(p.presentacion)}</p>`:""}
      ${p.agotado?`<p style="margin:28px 0 16px"><strong>Por el momento está agotado.</strong> Escribinos y te avisamos cuando vuelva.</p><div class="acts2"><button class="btn" type="button" disabled style="opacity:.45;cursor:not-allowed">Agotado</button>${consult}</div>`:ask?`${p.sabores.length?`<div class="opts"><label>Sabor<select id="flavor">${p.sabores.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label></div>`:""}
      <p class="asknote">Escribinos y te pasamos el precio${S.whatsapp?" por WhatsApp":""}.</p>
      ${wa?`<div class="acts2"><a class="btn" id="askwa" href="${wa}" target="_blank" rel="noopener">Consultar precio por WhatsApp</a></div>`:""}`:`<div class="opts">
        ${p.sabores.length?`<label>Sabor<select id="flavor">${p.sabores.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label>`:""}
        <label>Cantidad<span class="qty"><button type="button" id="qm" aria-label="Menos">−</button><span id="q">1</span><button type="button" id="qp" aria-label="Más">+</button></span></label>
      </div>
      <div class="acts2"><button class="btn" id="add">Agregar al carrito</button>${payNow}${consult}</div>${payLine}`}
    </div>
  </div>
  ${productEdu(p)}
  ${rel.length?`<section class="blk"><div class="head"><h2>${esc(relTitle)}</h2></div><div class="grid">${rel.map(card).join("")}</div></section>`:""}</div>
  ${p.agotado?"":ask?(wa?`<div class="stick"><div><small>${esc(p.nombre)}</small><b class="ask">Consultá el precio</b></div><a class="btn" id="askwa2" href="${wa}" target="_blank" rel="noopener">Consultar</a></div>`:""):`<div class="stick"><div><small>${esc(p.nombre)}</small><b>${money(p.precio)}</b></div><button class="btn" id="add2" type="button">Agregar</button></div>`}`;
}

function viewPage(id){
  const p=DATA.paginas.find(x=>x.id===id); if(!p) return view404();
  const parent=p.padre?DATA.paginas.find(x=>x.id===p.padre):null;
  const kids=DATA.paginas.filter(x=>x.padre===p.id);
  const prods=DATA.productos.filter(x=>x.paginas.includes(p.id));
  return `<article class="doc">
    ${parent?`<div class="crumbs"><a href="#/">Inicio</a> / <a href="#/pagina/${parent.id}">${esc(parent.titulo)}</a> / ${esc(p.titulo)}</div>`:""}
    <h1>${esc(p.titulo)}</h1>${p.imagen?imgTag(p.imagen,"",1200):""}${p.parrafos.map(t=>`<p>${esc(t)}</p>`).join("")}
    ${kids.length?`<div class="catlist" style="margin-top:40px"><div class="crumbs">En esta sección</div>${kids.map(k=>`<a href="#/pagina/${k.id}"><strong style="font-size:clamp(22px,3vw,32px)">${esc(k.titulo)}</strong></a>`).join("")}</div>`:""}
  </article>${prods.length?`<section class="blk pgprods"><div class="head"><h2>Productos</h2><span class="crumbs" style="margin:0">${prods.length} producto${prods.length===1?"":"s"}</span></div><div class="grid">${prods.map(card).join("")}</div></section>`:""}`;
}
function view404(){ return `<div class="empty" style="margin-top:48px">Esta página no existe. <a href="#/">Volver al inicio</a></div>`; }

/* =====================================================================
   Navegación entre subpáginas
   Funciona con clics internos (no depende de que el navegador cambie la
   dirección), y además actualiza la URL para poder usar "atrás" y compartir links.
   ===================================================================== */
let CUR = location.hash || "#/";

function go(h){
  CUR = h || "#/";
  try{ if(location.hash!==CUR) history.pushState(null,"",CUR); }
  catch(e){ try{ location.hash=CUR; }catch(_){} }
  setCart(false); searchOpen(false); menuOpen(false); aiOpen(false);
  route();
}
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#/"]');
  if(!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target==="_blank") return;
  e.preventDefault(); go(a.getAttribute("href"));
});
function onUrlChange(){ const h=location.hash||"#/"; if(h!==CUR){ CUR=h; route(); } }
addEventListener("hashchange",onUrlChange);
addEventListener("popstate",onUrlChange);

let wasAdmin=false, routedOnce=false;
/* =====================================================================
   ARMÁ TU STACK + GUÍA DE SUPLEMENTOS
   - TIPOS: qué es cada suplemento, para qué sirve y cómo se toma.
     Cada producto tiene un tipo (se elige en el panel o se deduce del nombre).
   - Quiz de 3 pasos: objetivo, días de entrenamiento y nivel del stack.
     Arma el combo con productos de la tienda y le aplica un descuento
     que crece con el nivel (se configura en el panel > Tienda).
   ===================================================================== */
const TIPOS=[
  {id:"creatina",nombre:"Creatina",tagline:"El suplemento con más respaldo científico para ganar fuerza y rendir más en cada serie.",
   que:"Es un compuesto que tu cuerpo ya produce y que también está en la carne. Sirve para recargar rápido la energía que usa el músculo en esfuerzos cortos e intensos, como una serie de sentadillas.",
   beneficios:["Más fuerza y potencia en esfuerzos cortos.","Te ayuda a sumar repeticiones y a progresar con las cargas.","El músculo guarda más agua adentro, por eso se ve más lleno."],
   uso:"3 a 5 g por día, todos los días, también los de descanso. Da igual el horario: lo importante es no saltearla.",
   momento:"Todos los días",
   faq:{q:"¿Retiene líquido o hincha?",a:"El agua extra queda dentro del músculo, no debajo de la piel. Es normal subir 1 o 2 kg las primeras semanas por eso."},
   objetivos:["masa","rendimiento","definicion"],re:/creatin/},
  {id:"isolate",nombre:"Proteína isolate",tagline:"Proteína de suero muy pura: casi sin grasa ni lactosa.",
   que:"Es proteína de leche filtrada para sacarle casi toda la grasa y la lactosa. Queda con alrededor de 90% de proteína.",
   beneficios:["Te ayuda a llegar a la proteína que necesitás en el día.","Suma muy pocas calorías: ideal si estás definiendo.","Se digiere fácil, incluso si te cae mal la lactosa."],
   uso:"1 scoop (unos 30 g) en agua o leche, después de entrenar o en el desayuno. Si entrenás muchos días, podés sumar un segundo scoop.",
   momento:"Después de entrenar",
   faq:{q:"¿La puedo tomar si soy intolerante a la lactosa?",a:"En general sí, porque tiene muy poca. Si sos alérgico a la proteína de la leche, no: es otra cosa y tenés que evitarla."},
   objetivos:["definicion","masa","rendimiento"],re:/isolat|aislad/},
  {id:"whey",nombre:"Proteína whey",tagline:"La forma más práctica de sumar proteína para recuperarte y crecer.",
   que:"Es proteína de suero de leche en polvo. Cada scoop aporta unos 20 a 25 g de proteína de buena calidad, que el cuerpo absorbe rápido.",
   beneficios:["Te ayuda a llegar a la proteína que necesitás para ganar músculo.","Ayuda a recuperarte después de entrenar.","Es práctica: un batido en un minuto."],
   uso:"1 scoop (unos 30 g) por día en agua o leche, idealmente después de entrenar. Con muchos días de entrenamiento podés tomar 2.",
   momento:"Después de entrenar",
   faq:{q:"¿Si tomo proteína tengo que entrenar sí o sí?",a:"No hace mal si no entrenás: es comida. Pero para ganar músculo el estímulo lo da el entrenamiento; la proteína ayuda a aprovecharlo."},
   objetivos:["masa","rendimiento","salud"],re:/whey|prote[ií]n|protein/},
  {id:"ganador",nombre:"Ganador de peso",tagline:"Calorías y proteína en un batido, para cuando te cuesta comer lo suficiente.",
   que:"Es una mezcla de carbohidratos y proteína pensada para sumar calorías fácil. Sirve a quienes comen poco o gastan mucho.",
   beneficios:["Suma calorías sin tener que comer platos enormes.","Aporta carbohidratos para rendir y recuperarte.","Ayuda a subir de peso si te cuesta."],
   uso:"1 porción por día entre comidas o después de entrenar. La medida exacta está en el envase.",
   momento:"Entre comidas",
   faq:{q:"¿Me sirve si quiero bajar de peso?",a:"No. Está hecho para sumar calorías. Si querés definir, conviene una proteína isolate."},
   objetivos:["masa"],re:/ganador|gainer|\bmass/},
  {id:"preentreno",nombre:"Pre-entreno",tagline:"Energía y foco para entrenar con todo, aunque llegues cansado.",
   que:"Es una mezcla que suele tener cafeína, citrulina y beta-alanina. Te activa y mejora el bombeo durante el entrenamiento.",
   beneficios:["Más energía y concentración.","Mejor bombeo muscular.","Te ayuda a sostener la intensidad hasta el final."],
   uso:"1 medida 20 a 30 minutos antes de entrenar, solo los días que entrenás. Empezá con media medida para ver cómo te cae.",
   momento:"Antes de entrenar",
   faq:{q:"¿Por qué me pica la piel?",a:"Es la beta-alanina: da un cosquilleo que no hace mal y se pasa en un rato. Si tenés problemas de presión o del corazón, consultá antes por la cafeína."},
   objetivos:["rendimiento","masa","definicion"],re:/pre.?entren|pre.?workout|\bpre\b/},
  {id:"quemador",nombre:"Quemadores y L-carnitina",tagline:"Un empujón para la definición, siempre junto con una buena alimentación.",
   que:"Son fórmulas con cafeína, extractos como té verde o L-carnitina. Ayudan con la energía y el apetito mientras estás en déficit de calorías.",
   beneficios:["Más energía cuando comés menos.","Pueden ayudar a controlar el hambre.","Te motivan a sostener la rutina."],
   uso:"Seguí la dosis del envase, por la mañana o antes de entrenar. No lo tomes a la noche si tiene cafeína.",
   momento:"Por la mañana",
   faq:{q:"¿Bajo de peso solo con esto?",a:"No. Lo que hace bajar grasa es comer menos de lo que gastás. El quemador ayuda un poco; la dieta y el entrenamiento hacen el resto."},
   objetivos:["definicion"],re:/quemador|termog|carnitin|fat.?burn|\bcla\b/},
  {id:"aminoacidos",nombre:"Aminoácidos",tagline:"BCAA, EAA y glutamina: las piezas que forman la proteína.",
   que:"Son los componentes de la proteína en forma suelta. Se absorben rápido y se toman en el entrenamiento.",
   beneficios:["Útiles si entrenás en ayunas.","Una opción liviana durante entrenamientos largos.","Algunos ayudan con la hidratación por sus electrolitos."],
   uso:"1 medida durante o después del entrenamiento, en agua.",
   momento:"Durante el entreno",
   faq:{q:"¿Me hacen falta si ya tomo proteína?",a:"Si ya llegás a la proteína que necesitás en el día, el beneficio extra es chico. Son más útiles si entrenás en ayunas o comés poca proteína."},
   objetivos:["rendimiento","definicion"],re:/bcaa|\beaa\b|amino|glutamin/},
  {id:"omega3",nombre:"Omega 3",tagline:"Grasas buenas para el corazón, las articulaciones y el día a día.",
   que:"Es aceite de pescado concentrado, rico en EPA y DHA, dos grasas que casi nunca comemos en cantidad suficiente.",
   beneficios:["Cuida la salud del corazón.","Acompaña las articulaciones si entrenás seguido.","Complementa una dieta con poco pescado."],
   uso:"1 a 2 cápsulas por día con una comida.",
   momento:"Con una comida",
   faq:{q:"¿Deja gusto a pescado?",a:"Si lo tomás con la comida, casi no. Las cápsulas de buena calidad tienen poco regusto."},
   objetivos:["salud","rendimiento"],re:/omega/},
  {id:"multivitaminico",nombre:"Multivitamínico",tagline:"Las vitaminas y minerales básicos, cubiertos todos los días.",
   que:"Es un comprimido con vitaminas y minerales esenciales, para cubrir lo que a veces no llega con la comida.",
   beneficios:["Cubre posibles faltantes de la dieta.","Acompaña la energía del día a día.","Útil cuando comés menos para definir."],
   uso:"1 por día con el desayuno.",
   momento:"Con el desayuno",
   faq:{q:"¿Reemplaza comer frutas y verduras?",a:"No. Completa lo que falta, pero la base sigue siendo la comida."},
   objetivos:["salud","definicion"],re:/multivit|vitamin/},
  {id:"colageno",nombre:"Colágeno",tagline:"Para articulaciones, tendones y piel, sobre todo si entrenás seguido.",
   que:"Es la proteína que forma tendones, ligamentos y piel, en una forma fácil de absorber.",
   beneficios:["Acompaña el cuidado de articulaciones y tendones.","Ayuda a la piel, el pelo y las uñas.","Se mezcla fácil y casi no tiene sabor."],
   uso:"10 g por día, idealmente con algo de vitamina C (por ejemplo, con jugo de naranja).",
   momento:"Todos los días",
   faq:{q:"¿Sirve como proteína para ganar músculo?",a:"No es la mejor opción para eso: para músculo conviene la whey. El colágeno apunta a articulaciones y piel."},
   objetivos:["salud"],re:/col[aá]geno/}
];
const TIPO=Object.fromEntries(TIPOS.map(t=>[t.id,t]));
function tipoDe(p){
  const t=slug(p.tipo||""); if(TIPO[t]) return t;
  if(t==="otro") return "";
  const byName=TIPOS.find(x=>slug(x.nombre)===t); if(byName) return byName.id;
  if(t) return t;   // tipo personalizado, escrito en el panel (no entra en los stacks)
  const s=(String(p.nombre||"")+" "+String(p.categoria||"")).toLowerCase();
  const hit=TIPOS.find(x=>x.re.test(s)); return hit?hit.id:"";
}
// tipos para elegir en el panel: los de fábrica + los personalizados que ya se usan (en productos o en la guía)
function customTipos(){
  const seen=new Map();
  const add=n=>{ n=String(n||"").trim(); const id=slug(n); if(!id||id==="otro"||id==="custom"||TIPO[id]||TIPOS.some(x=>slug(x.nombre)===id)||seen.has(id)) return; seen.set(id,n); };
  DATA.productos.forEach(p=>add(p.tipoNombre));
  if(ADM.tab==="productos") (ADM.rows||[]).forEach(r=>add(r.tipo));
  (ADM.guide||[]).forEach(g=>{ if(!TIPO[g.id]) add(g.nombre); });
  guia().forEach(g=>{ if(!TIPO[g.id]) add(g.nombre); });
  return [...seen.values()].sort((a,b)=>a.localeCompare(b));
}
function tipoOpts(auto){
  return (auto?[["","Automático (según el nombre)"]]:[]).concat(TIPOS.map(t=>[t.id,t.nombre]),customTipos().map(n=>[n,n]),auto?[["otro","Otro (no entra en los stacks)"]]:[]);
}
/* objetivos del quiz: vienen 9 de fábrica y se editan desde el panel (se guardan en Config > objetivos) */
const ICONS={
  pesa:["Pesa",'<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"/>'],
  fuego:["Fuego",'<path d="M12 3c1.2 3.6 5 5.6 5 10.2A5 5 0 0 1 7 13.2c0-2.4 1.4-4 2.5-5 .3 1.7 1.2 2.7 2.5 3.1C12 8.4 11 6 12 3z"/>'],
  rayo:["Rayo",'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z"/>'],
  correr:["Camino",'<path d="M3 17c3.5 0 4-4 8-4s4.5-4 9-4M17 6l3 3-3 3"/>'],
  balanza:["Balanza",'<path d="M12 4v16M8 20h8M5 8h14M5 8l-2.5 6a2.8 2.8 0 0 0 5 0L5 8zM19 8l-2.5 6a2.8 2.8 0 0 0 5 0L19 8z"/>'],
  estrella:["Estrella",'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'],
  escudo:["Escudo",'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>'],
  sol:["Sol",'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'],
  corazon:["Corazón",'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'],
  hoja:["Hoja",'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>'],
  objetivo:["Objetivo",'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>']
};
const GOALS_DEF=[
  {l:"Ganar masa muscular",sub:"Hipertrofia",ic:"pesa",t:["whey","creatina","preentreno"],alt:"ganador"},
  {l:"Perder grasa",sub:"Definición",ic:"fuego",t:["isolate","quemador","multivitaminico"],alt:"creatina"},
  {l:"Fuerza y rendimiento",sub:"Rendir más en cada entrenamiento",ic:"rayo",t:["creatina","preentreno","whey"],alt:"aminoacidos"},
  {l:"Resistencia",sub:"Running, ciclismo, crossfit",ic:"correr",t:["whey","aminoacidos","omega3"],alt:"creatina"},
  {l:"Subir de peso",sub:"Si te cuesta comer lo suficiente",ic:"balanza",t:["ganador","creatina","whey"],alt:"multivitaminico"},
  {l:"Tonificar",sub:"Verte más firme sin subir de peso",ic:"estrella",t:["isolate","creatina","colageno"],alt:"multivitaminico"},
  {l:"Articulaciones y recuperación",sub:"Cuidar tendones y recuperarte mejor",ic:"escudo",t:["colageno","omega3","whey"],alt:"multivitaminico"},
  {l:"Energía y foco",sub:"Rendir en el día y en el gimnasio",ic:"sol",t:["preentreno","multivitaminico","creatina"],alt:"omega3"},
  {l:"Salud general",sub:"Bienestar y longevidad",ic:"corazon",t:["multivitaminico","omega3","colageno"],alt:"whey"}
];
function cleanGoals(list){
  const seen=new Set();
  return (Array.isArray(list)?list:[]).map(g=>{
    const l=String(g&&g.l||"").trim().slice(0,60); if(!l) return null;
    let id=slug(l)||"objetivo", n=2; while(seen.has(id)) id=slug(l)+"-"+(n++); seen.add(id);
    const t=(Array.isArray(g.t)?g.t:[]).map(x=>String(x||"")).filter(x=>TIPO[x]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
    return {id,l,sub:String(g.sub||"").trim().slice(0,80),ic:ICONS[g.ic]?g.ic:"objetivo",t,alt:TIPO[g.alt]?g.alt:"",on:g.on!==false};
  }).filter(g=>g&&g.t.length);
}
let _goalsSrc=null,_goals=null;
function allGoals(){
  const src=String(S.objetivos||"");
  if(src!==_goalsSrc){ _goalsSrc=src; let list=null; try{ list=src?JSON.parse(src):null; }catch(e){} _goals=cleanGoals(list&&list.length?list:GOALS_DEF); }
  return _goals;
}
const quizGoals=()=>allGoals().filter(g=>g.on);
const DAYS_Q=[{id:"bajo",l:"1 a 3 días",sub:"Recreativo"},{id:"medio",l:"4 a 5 días",sub:"Intermedio"},{id:"alto",l:"6 o más",sub:"Avanzado"}];
const TIERS=[{id:"base",l:"Base",n:1,sub:"El pilar para tu objetivo"},{id:"pro",l:"Pro",n:2,sub:"Base + un potenciador. El más elegido"},{id:"elite",l:"Elite",n:3,sub:"El combo completo"}];
const quizOn=()=>!no(S.quiz_activo)&&quizGoals().length>0&&DATA.productos.some(p=>TIPO[p.tipo]&&!p.agotado);
function tierPct(id){
  const v=id==="pro"?S.stack_desc_pro:id==="elite"?S.stack_desc_elite:S.stack_desc_base;
  const n=Number(String(v==null?"":v).replace(",","."));
  return isFinite(n)?Math.max(0,Math.min(50,Math.round(n))):0;
}
const maxPct=()=>Math.max(tierPct("base"),tierPct("pro"),tierPct("elite"));
const EQUIV={whey:["isolate"],isolate:["whey"]};
function pickFor(tipo,used){
  for(const t of [tipo,...(EQUIV[tipo]||[])]){
    const c=DATA.productos.filter(p=>p.tipo===t&&!p.agotado&&!sinPrecio(p)&&!used.has(p.id));
    c.sort((a,b)=>(b.destacado-a.destacado)||(a.precio-b.precio));
    if(c[0]) return c[0];
  }
  return null;
}
function buildStack(goal,tier){
  const g=allGoals().find(x=>x.id===goal), t=TIERS.find(x=>x.id===tier); if(!g||!t) return [];
  const used=new Set(), out=[];
  const take=tipo=>{ if(!tipo||out.length>=t.n) return false; const p=pickFor(tipo,used); if(p){ out.push(p); used.add(p.id); return true; } return false; };
  g.t.slice(0,t.n).forEach(tipo=>{ if(!take(tipo)) take(g.alt); });
  // si falta stock, completa con los otros tipos del objetivo
  [...g.t,g.alt].forEach(tipo=>{ if(out.length<t.n&&!out.some(p=>p.tipo===tipo)) take(tipo); });
  return out;
}
function doseFor(tipo,days){
  const T=TIPO[tipo]; if(!T) return "";
  if(tipo==="whey"||tipo==="isolate") return days==="alto"?"1 a 2 scoops por día: uno después de entrenar y otro en el desayuno o la merienda.":days==="medio"?"1 scoop por día, después de entrenar los días que entrenás.":"1 scoop por día, para ayudarte a llegar a la proteína diaria.";
  if(tipo==="preentreno") return days==="alto"?"1 medida antes de entrenar. Con tantos días, descansá de la cafeína uno o dos días por semana.":"1 medida 20 a 30 minutos antes de entrenar, solo los días que entrenás.";
  return T.uso;
}
const DAY_TIP={bajo:"Con 1 a 3 días por semana, la clave es la constancia: la creatina va todos los días y la proteína te ayuda a llegar a lo que necesitás.",medio:"Con 4 o 5 días por semana, la recuperación es tan importante como el entrenamiento: cuidá la proteína y el descanso.",alto:"Con 6 días o más, priorizá la recuperación: proteína suficiente, buen sueño y días de descarga."};
const EDU_NOTE=`<p class="edu-note">Información orientativa. No reemplaza la consulta con un médico o nutricionista, sobre todo si tenés alguna condición de salud, estás embarazada o tomás medicación.</p>`;

/* ---------- inicio: acceso al quiz ---------- */
function stackCTA(){
  if(!quizOn()) return "";
  const mp=maxPct(), G=quizGoals().slice(0,6);
  // cada objetivo arranca el quiz con ese objetivo ya elegido (ver el clic de [data-sgoal])
  const goals=G.length?`<div class="sc-goals"><p class="sc-q">¿Cuál es tu objetivo?</p><div class="sc-grid">${G.map(g=>`<a class="sc-goal" href="#/armar" data-sgoal="${esc(g.id)}"><span class="qic">${qIcon(ICONS[g.ic][1])}</span><span><strong>${esc(g.l)}</strong>${g.sub?`<small>${esc(g.sub)}</small>`:""}</span></a>`).join("")}</div></div>`:"";
  return `<section class="blk"><div class="stackcta">
    <div class="sc-main">
      <div class="sc-tags"><span class="sc-tag">Gratis · 1 minuto</span>${mp?`<span class="sc-tag hot">Hasta ${mp}% off</span>`:""}</div>
      <h2>Armá tu stack</h2>
      <p>Contanos tu objetivo y cuánto entrenás: te armamos el combo justo con productos de la tienda${mp?`, con hasta ${mp}% de descuento`:""}.</p>
      <ol class="sc-steps"><li><b>1</b>Tu objetivo</li><li><b>2</b>Cuánto entrenás</li><li><b>3</b>Tu nivel</li></ol>
      <div class="sc-acts"><a class="btn" href="#/armar">Empezar, son 3 preguntas</a>${guia().length?`<a class="stackcta-guide" href="#/guia">¿No sabés qué es cada suplemento? Mirá la guía</a>`:""}</div>
    </div>${goals}
  </div></section>`;
}
// clic en un objetivo del inicio: el quiz arranca en el paso 2 con ese objetivo (va antes que el cambio de página)
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest("[data-sgoal]"); if(!a) return;
  QZ.goal=a.dataset.sgoal; QZ.days=""; QZ.step=1;
},true);

/* ---------- quiz ---------- */
const QZ={step:0,goal:"",days:"",tier:"pro",flav:{}};
function viewQuiz(){
  if(!quizOn()) return `<div class="page-top"><div class="head"><h2>Armá tu stack</h2></div><div class="empty">Todavía no hay productos para armar stacks. <a href="#/tienda">Ver la tienda</a></div></div>`;
  return `<div class="page-top quiz"><div class="crumbs"><a href="#/">Inicio</a> / Armá tu stack</div><div id="quiz"></div></div>`;
}
const qIcon=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function quizRender(){
  const el=$("#quiz"); if(!el) return;
  const prog=n=>`<div class="qprog" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${n}" aria-label="Paso ${n} de 3"><span class="${n>=1?"on":""}"></span><span class="${n>=2?"on":""}"></span><span class="${n>=3?"on":""}"></span></div><p class="qstepn">Paso ${n} de 3</p>`;
  const back=`<button type="button" class="qback" data-q="back">Volver</button>`;
  let h;
  if(QZ.step===0){
    h=`${prog(1)}<h1 class="qtitle">¿Cuál es tu objetivo principal?</h1><div class="qopts goals">${quizGoals().map((g,i)=>`<button type="button" class="qopt ${QZ.goal===g.id?"on":""}" style="--i:${i}" data-q="goal" data-v="${esc(g.id)}" aria-pressed="${QZ.goal===g.id}"><span class="qic">${qIcon(ICONS[g.ic][1])}</span><strong>${esc(g.l)}</strong>${g.sub?`<small>${esc(g.sub)}</small>`:""}</button>`).join("")}</div>`;
  } else if(QZ.step===1){
    h=`${prog(2)}<h1 class="qtitle">¿Cuántos días entrenás por semana?</h1><div class="qopts three">${DAYS_Q.map((d,i)=>`<button type="button" class="qopt ${QZ.days===d.id?"on":""}" style="--i:${i}" data-q="days" data-v="${d.id}" aria-pressed="${QZ.days===d.id}"><strong>${esc(d.l)}</strong><small>${esc(d.sub)}</small></button>`).join("")}</div>${back}`;
  } else if(QZ.step===2){
    h=`${prog(3)}<h1 class="qtitle">Elegí el nivel de tu stack</h1><div class="qopts three">${TIERS.map((t,i)=>{const items=buildStack(QZ.goal,t.id), sub=items.reduce((a,p)=>a+p.precio,0), pct=items.length===t.n?tierPct(t.id):0, tot=sub-Math.round(sub*pct/100);
      return `<button type="button" class="qopt tier ${QZ.tier===t.id?"on":""}" style="--i:${i}" data-q="tier" data-v="${t.id}" aria-pressed="${QZ.tier===t.id}" ${items.length?"":"disabled"}>${t.id==="pro"?`<span class="qbadge">Recomendado</span>`:""}<strong>${esc(t.l)}</strong><small>${esc(t.sub)}</small><span class="qmeta">${items.length} producto${items.length===1?"":"s"}${pct?`, ${pct}% de descuento`:""}</span><span class="qprice">${items.length?money(tot):"Sin stock"}</span></button>`}).join("")}</div>${back}`;
  } else h=quizResult();
  el.innerHTML=`<div class="qstep">${h}</div>`;
  const f=el.querySelector(".qtitle"); if(f&&QZ.focus){ f.setAttribute("tabindex","-1"); f.focus({preventScroll:true}); }
}
function quizResult(){
  const items=buildStack(QZ.goal,QZ.tier), t=TIERS.find(x=>x.id===QZ.tier), g=allGoals().find(x=>x.id===QZ.goal), d=DAYS_Q.find(x=>x.id===QZ.days);
  if(!g||!d){ QZ.step=0; return `<h1 class="qtitle">Empecemos de nuevo</h1><button type="button" class="qback" data-q="restart">Elegir objetivo</button>`; }
  if(!items.length) return `<h1 class="qtitle">Todavía no hay productos para este stack</h1><p class="prep">Escribinos y te asesoramos según tu objetivo.</p>${S.whatsapp?`<a class="btn" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">Consultar por WhatsApp</a>`:""} <button type="button" class="qback" data-q="restart">Empezar de nuevo</button>`;
  const full=items.length===t.n, pct=full?tierPct(t.id):0, sub=items.reduce((a,p)=>a+p.precio,0), disc=Math.round(sub*pct/100);
  const rows=items.map(p=>{const T=TIPO[p.tipo]||{}; const fl=QZ.flav[p.id]||p.sabores[0]||"";
    return `<div class="qitem"><a class="qth" href="#/p/${p.id}">${ph(p)}</a><div class="qinfo"><span class="qwhen">${esc(T.momento||"")}</span><a href="#/p/${p.id}"><strong>${esc(p.nombre)}</strong></a>${p.marca?`<small>${esc(p.marca)}</small>`:""}
      <p class="qdose"><b>Cómo tomarlo:</b> ${esc(doseFor(p.tipo,QZ.days))}</p>
      ${(()=>{ const gt=guiaOf(p.tipo); return gt?`<p class="qwhy">${esc(gt.tagline)} <a href="#/guia/${p.tipo}">Qué es</a></p>`:""; })()}
      ${p.sabores.length>1?`<label class="qflav">Sabor <select data-flav="${esc(p.id)}">${p.sabores.map(s=>`<option ${s===fl?"selected":""}>${esc(s)}</option>`).join("")}</select></label>`:""}
    </div><b class="qp">${money(p.precio)}</b></div>`}).join("");
  return `<div class="qres">
    <div class="qres-head"><div><p class="qstepn">Tu stack para ${esc(g.l.toLowerCase())}, ${esc(d.l.toLowerCase())} por semana</p><h1 class="qtitle">Stack ${esc(t.l)}</h1></div><button type="button" class="qback" data-q="restart">Cambiar respuestas</button></div>
    <div class="chips qtiers" role="group" aria-label="Nivel del stack">${TIERS.map(x=>`<button type="button" class="chip ${x.id===QZ.tier?"on":""}" data-q="settier" data-v="${x.id}">${esc(x.l)}${tierPct(x.id)?` (${tierPct(x.id)}% off)`:""}</button>`).join("")}</div>
    <div class="qgrid"><div class="qlist">${rows}<p class="qtip">${esc(DAY_TIP[QZ.days]||"")}</p></div>
    <aside class="qsum"><div class="tot"><span>Subtotal</span><span>${money(sub)}</span></div>${pct?`<div class="tot qdisc"><span>Descuento stack ${esc(t.l)} (${pct}%)</span><span>−${money(disc)}</span></div>`:""}<div class="tot qtotal"><span>Total</span><span>${money(sub-disc)}</span></div>${tPct()?`<p class="ttot">Con transferencia: <b>${money(tPrice(sub-disc))}</b></p>`:""}
      <button type="button" class="btn" data-q="addstack">Agregar el stack al carrito</button>
      <p class="qnote">${pct?"El descuento se aplica en el carrito mientras tengas el stack completo.":t.n>items.length?"Con los productos que hay hoy, este nivel no está completo, así que no lleva descuento.":"Este nivel no lleva descuento."}</p></aside></div>
    ${EDU_NOTE}</div>`;
}
function quizMount(){
  const el=$("#quiz"); if(!el) return; QZ.focus=false; quizRender(); QZ.focus=true;
  el.addEventListener("click",e=>{
    const b=e.target.closest("[data-q]"); if(!b||b.disabled) return; const a=b.dataset.q, v=b.dataset.v;
    if(a==="goal"){ QZ.goal=v; QZ.step=1; }
    else if(a==="days"){ QZ.days=v; QZ.step=2; }
    else if(a==="tier"||a==="settier"){ QZ.tier=v; QZ.step=3; }
    else if(a==="back"){ QZ.step=Math.max(0,QZ.step-1); }
    else if(a==="restart"){ QZ.step=0; }
    else if(a==="addstack"){ addStack(); return; }
    quizRender(); const top=$("#quiz").getBoundingClientRect().top+scrollY-110; if(scrollY>top) window.scrollTo({top,behavior:"smooth"});
  });
  el.addEventListener("change",e=>{ const s=e.target.closest("[data-flav]"); if(s) QZ.flav[s.dataset.flav]=s.value; });
}
function addStack(){
  const items=buildStack(QZ.goal,QZ.tier), t=TIERS.find(x=>x.id===QZ.tier); if(!items.length) return;
  const full=items.length===t.n, st={id:"s"+Date.now().toString(36),l:t.l,pct:full?tierPct(t.id):0,n:items.length};
  items.forEach(p=>addToCart(p,QZ.flav[p.id]||p.sabores[0]||"",1,st,true));
  renderCart(); saveCart(); setCart(true); toast(`Stack ${t.l} agregado`);
}

/* ---------- guía ----------
   La escribe el dueño en el panel (pestaña Guía) y se guarda en Config > guia (una lista en JSON).
   Vacía = no hay guía: no aparece en el menú, ni en las fichas, ni en «Armá tu stack».
   Los textos de TIPOS quedan solo como ejemplo: el panel los puede cargar con un botón. */
let GUIA_SRC=null, GUIA_LIST=[];
const gtxt=v=>String(v==null?"":v).trim();
function guiaClean(g){
  if(!g||typeof g!=="object") return null;
  const nombre=gtxt(g.nombre), id=TIPO[g.id]?g.id:slug(g.id||nombre);
  if(!id) return null;
  const ben=Array.isArray(g.beneficios)?g.beneficios:String(g.beneficios||"").split(/\||\n/);
  return {id,nombre:nombre||(TIPO[id]?TIPO[id].nombre:id),tagline:gtxt(g.tagline),que:gtxt(g.que),beneficios:ben.map(gtxt).filter(Boolean),
    uso:gtxt(g.uso),momento:gtxt(g.momento),fq:gtxt(g.fq),fa:gtxt(g.fa),on:g.on!==false&&g.on!=="NO"};
}
function guiaParse(src){ let a=[]; try{ a=JSON.parse(src||"[]"); }catch(e){} return (Array.isArray(a)?a:[]).map(guiaClean).filter(Boolean); }
// los temas visibles y con algo escrito
function guia(){
  const src=String(S.guia||"");
  if(src!==GUIA_SRC){ GUIA_SRC=src; GUIA_LIST=guiaParse(src).filter(g=>g.on&&(g.tagline||g.que||g.uso||g.beneficios.length||(g.fq&&g.fa))); }
  return GUIA_LIST;
}
const guiaOf=id=>guia().find(g=>g.id===id)||null;
function viewGuide(){
  const G=guia(), cnt=id=>DATA.productos.filter(p=>p.tipo===id).length;
  const top=`<div class="page-top guide"><div class="crumbs"><a href="#/">Inicio</a> / Guía</div><div class="head"><h2>Guía de suplementos</h2></div>`;
  if(!G.length) return top+`<div class="empty">Todavía no hay nada en la guía.</div></div>`;
  const chips=quizOn()&&G.some(g=>TIPO[g.id])?`<div class="chips" id="gchips" role="group" aria-label="Filtrar por objetivo"><button type="button" class="chip on" data-g="">Todos</button>${quizGoals().map(g=>`<button type="button" class="chip" data-g="${esc(g.id)}">${esc(g.l)}</button>`).join("")}</div>`:"";
  return top+`${chips}
  <div class="glist">${G.map(t=>`<a class="gitem" href="#/guia/${t.id}" data-tipo="${t.id}"><div><strong>${esc(t.nombre)}</strong>${t.tagline?`<p>${esc(t.tagline)}</p>`:""}</div><span class="gmeta">${esc(t.momento)}${cnt(t.id)?`${t.momento?"<br>":""}${cnt(t.id)} en la tienda`:""}</span></a>`).join("")}</div>
  ${quizOn()?`<div class="gcta"><p>¿Querés que te digamos qué combinar?</p><a class="btn" href="#/armar">Armá tu stack</a></div>`:""}
  ${EDU_NOTE}</div>`;
}
function viewGuideItem(id){
  const t=guiaOf(id); if(!t) return view404();
  const prods=DATA.productos.filter(p=>p.tipo===id);
  return `<div class="page-top guide"><div class="crumbs"><a href="#/">Inicio</a> / <a href="#/guia">Guía</a> / ${esc(t.nombre)}</div>
  <article class="gdoc">
    <h1>${esc(t.nombre)}</h1>${t.tagline?`<p class="glead">${esc(t.tagline)}</p>`:""}
    <div class="gcols">
      ${t.que?`<section><h3>Qué es</h3><p>${esc(t.que)}</p></section>`:""}
      ${t.beneficios.length?`<section><h3>Para qué sirve</h3><ul>${t.beneficios.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></section>`:""}
      ${t.uso||t.momento?`<section><h3>Cómo se usa${t.momento?` <span class="qwhen">${esc(t.momento)}</span>`:""}</h3>${t.uso?`<p>${esc(t.uso)}</p>`:""}</section>`:""}
      ${t.fq&&t.fa?`<section><h3>Pregunta frecuente</h3><details class="gfaq" open><summary>${esc(t.fq)}</summary><p>${esc(t.fa)}</p></details></section>`:""}
    </div>
  </article>
  ${prods.length?`<section class="blk"><div class="head"><h2>${esc(t.nombre)} en la tienda</h2></div><div class="grid">${prods.map(card).join("")}</div></section>`:`<p class="crumbs" style="margin-top:32px">Por ahora no hay productos de este tipo en la tienda.</p>`}
  ${quizOn()?`<div class="gcta"><p>¿Con qué lo combino?</p><a class="btn" href="#/armar">Armá tu stack</a></div>`:""}
  ${EDU_NOTE}</div>`;
}
function guideMount(){
  const ch=$("#gchips"); if(!ch) return;
  ch.addEventListener("click",e=>{ const b=e.target.closest("[data-g]"); if(!b) return; ch.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b)); const g=allGoals().find(x=>x.id===b.dataset.g), set=g?new Set([...g.t,g.alt].flatMap(x=>[x,...(EQUIV[x]||[])])):null; document.querySelectorAll(".gitem").forEach(i=>{ i.hidden=!!set&&!set.has(i.dataset.tipo); }); });
}
/* ---------- ficha de producto: qué es y cómo se usa ---------- */
function productEdu(p){
  const t=guiaOf(p.tipo); if(!t||!(t.que||t.uso||(t.fq&&t.fa))) return "";   // solo lo que el dueño escribió en la guía
  return `<section class="blk edu"><div class="head"><h2>Qué es y cómo se usa</h2><a href="#/guia/${t.id}">Guía completa de ${esc(t.nombre.toLowerCase())}</a></div>
  <div class="educols">${t.que?`<div><h3>Qué es</h3><p>${esc(t.que)}</p></div>`:""}${t.uso?`<div><h3>Cómo se usa${t.momento?` <span class="qwhen">${esc(t.momento)}</span>`:""}</h3><p>${esc(t.uso)}</p></div>`:""}${t.fq&&t.fa?`<div><h3>${esc(t.fq)}</h3><p>${esc(t.fa)}</p></div>`:""}</div></section>`;
}
/* ---------- carrito: descuento de stacks ---------- */
function cartCalc(){
  const line=i=>i.qty*i.precio, sub=cart.reduce((a,i)=>a+line(i),0); let disc=0; const groups=[];
  const ids=[...new Set(cart.filter(i=>i.st).map(i=>i.st))];
  ids.forEach(id=>{ const its=cart.filter(i=>i.st===id), f=its[0], full=its.length>=f.stn;
    const d=full&&f.stp?Math.round(its.reduce((a,i)=>a+line(i),0)*f.stp/100):0; disc+=d; groups.push({l:f.stl,pct:f.stp,full,d}); });
  return {sub,disc,total:sub-disc,groups};
}

/* ---------- panel: objetivos del quiz ---------- */
const TYPE_OPTS=[["","Ninguno"]].concat(TIPOS.map(t=>[t.id,t.nombre]));
const GOAL_FIELDS=[
  {k:"l",l:"Nombre del objetivo",t:"text",req:1,hint:"Ej: Ganar masa muscular"},
  {k:"sub",l:"Subtítulo (opcional)",t:"text",hint:"Una frase corta. Ej: Hipertrofia"},
  {k:"ic",l:"Ícono",t:"choice",opts:Object.entries(ICONS).map(([k,v])=>[k,v[0]])},
  {k:"on",l:"Mostrar este objetivo en el quiz",t:"bool",def:1},
  {t:"h",l:"Qué recomienda"},
  {k:"t1",l:"1. Producto principal (arma el stack Base)",t:"choice",opts:TIPOS.map(t=>[t.id,t.nombre])},
  {k:"t2",l:"2. Potenciador (se suma en el stack Pro)",t:"choice",opts:TYPE_OPTS},
  {k:"t3",l:"3. Completa el stack Elite",t:"choice",opts:TYPE_OPTS},
  {k:"alt",l:"Si no tenés stock de alguno, usar",t:"choice",opts:TYPE_OPTS}
];
function admGoalsLoad(){ let list=null; try{ list=ADM.cfg.objetivos?JSON.parse(ADM.cfg.objetivos):null; }catch(e){} ADM.goals=cleanGoals(list&&list.length?list:GOALS_DEF); }
async function admGoalsSave(msg){
  const data=JSON.stringify(ADM.goals.map(({l,sub,ic,t,alt,on})=>({l,sub,ic,t,alt,on})));
  await admApi("saveConfig",{data:{objetivos:data}}); ADM.cfg.objetivos=data; S.objetivos=data; ADM.dirty=true; ADM.msg=msg; admRender();
}
function admStack(){
  if(ADM.gedit) return admForm(GOAL_FIELDS,ADM.gedit.data,"admGoal",ADM.gedit.i==null?"Nuevo objetivo":"Editar objetivo");
  const G=ADM.goals||[], tn=id=>TIPO[id]?TIPO[id].nombre:"";
  const rows=G.map((g,i)=>`<tr><td data-l="Objetivo"><strong>${esc(g.l)}</strong>${g.sub?`<br><small class="muted">${esc(g.sub)}</small>`:""}</td>
    <td data-l="Recomienda">${g.t.map(tn).map(esc).join(", ")}${g.alt?`<br><small class="muted">Si falta: ${esc(tn(g.alt))}</small>`:""}</td>
    <td data-l="En el quiz"><button type="button" class="tg ${g.on?"":"off"}" data-act="gtog" data-i="${i}">${g.on?"Visible":"Oculto"}</button></td>
    <td class="a">${ADM.gconfirm===i?`¿Eliminar «${esc(g.l)}»? <button type="button" class="d" data-act="gdelyes" data-i="${i}">Sí, eliminar</button><button type="button" data-act="gdelno">No</button>`:`<button type="button" data-act="gup" data-i="${i}" ${i?"":"disabled"} aria-label="Subir ${esc(g.l)}">Subir</button><button type="button" data-act="gdown" data-i="${i}" ${i<G.length-1?"":"disabled"} aria-label="Bajar ${esc(g.l)}">Bajar</button><button type="button" data-act="gedit" data-i="${i}">Editar</button><button type="button" class="d" data-act="gdel" data-i="${i}">Eliminar</button>`}</td></tr>`).join("");
  return `${admForm(SCHEMA.stack.fields,{...CONFIG.DEFAULTS,...ADM.cfg},"admCfg","Ajustes del quiz")}
  <h2 class="adm-h2">Objetivos del quiz <span class="muted">${G.filter(g=>g.on).length} visibles de ${G.length}</span></h2>
  <p class="muted" style="margin:-6px 0 18px;max-width:70ch">Son las opciones del primer paso. Para cada una elegís qué recomienda: el 1º arma el stack Base, con el 2º se forma el Pro y con el 3º el Elite.</p>
  <div class="adm-bar"><div class="adm-tools">${ADM.greset?`<span>¿Volver a los 9 objetivos de fábrica? Se pierden los cambios.</span><button type="button" class="btn sm danger" data-act="gresetyes">Sí, volver</button><button type="button" class="btn sm out" data-act="gresetno">No</button>`:`<button type="button" class="btn sm out" data-act="greset">Volver a los de fábrica</button>`}</div><button type="button" class="btn" data-act="gnew">Agregar objetivo</button></div>
  ${G.length?`<div class="tw"><table class="adm-t"><thead><tr><th>Objetivo</th><th>Recomienda</th><th>En el quiz</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">No hay objetivos. Agregá uno para que aparezca el quiz.</div>`}`;
}
async function admGoalAct(act,i){
  const G=ADM.goals; ADM.msg="";
  if(act==="gnew"){ ADM.gedit={i:null,data:{ic:"objetivo",on:"SI"}}; admRender(); window.scrollTo(0,0); return true; }
  if(act==="gedit"){ const g=G[i]; ADM.gedit={i,data:{l:g.l,sub:g.sub,ic:g.ic,on:g.on?"SI":"NO",t1:g.t[0]||"",t2:g.t[1]||"",t3:g.t[2]||"",alt:g.alt}}; admRender(); window.scrollTo(0,0); return true; }
  if(act==="gcancel"){ ADM.gedit=null; admRender(); return true; }
  if(act==="gtog"){ G[i].on=!G[i].on; await admGoalsSave(G[i].on?"Objetivo visible en el quiz.":"Objetivo oculto."); return true; }
  if(act==="gup"&&i>0){ [G[i-1],G[i]]=[G[i],G[i-1]]; await admGoalsSave("Orden guardado."); return true; }
  if(act==="gdown"&&i<G.length-1){ [G[i+1],G[i]]=[G[i],G[i+1]]; await admGoalsSave("Orden guardado."); return true; }
  if(act==="gdel"){ ADM.gconfirm=i; admRender(); return true; }
  if(act==="gdelno"){ ADM.gconfirm=null; admRender(); return true; }
  if(act==="gdelyes"){ ADM.gconfirm=null; G.splice(i,1); await admGoalsSave("Objetivo eliminado."); return true; }
  if(act==="greset"){ ADM.greset=true; admRender(); return true; }
  if(act==="gresetno"){ ADM.greset=false; admRender(); return true; }
  if(act==="gresetyes"){ ADM.greset=false; ADM.goals=cleanGoals(GOALS_DEF); await admGoalsSave("Volvieron los objetivos de fábrica."); return true; }
  return false;
}
async function admGoalSubmit(f){
  const c=admCollect(f,GOAL_FIELDS); ADM.gedit.data={...ADM.gedit.data,...c.raw};
  if(c.err){ ADM.err=c.err; admRender(); return; }
  const d=c.data, g={l:d.l,sub:d.sub,ic:d.ic,on:d.on!=="NO",t:[d.t1,d.t2,d.t3].filter(Boolean),alt:d.alt};
  if(!g.t.length){ ADM.err="Elegí al menos el producto principal."; admRender(); return; }
  const list=ADM.goals.slice(); if(ADM.gedit.i==null) list.push(g); else list[ADM.gedit.i]=g;
  ADM.goals=cleanGoals(list); ADM.gedit=null; await admGoalsSave("Objetivo guardado.");
}

/* ---------- panel: guía de suplementos (Config > guia) ---------- */
const GUIDE_FIELDS=[
  {k:"tipo",l:"Suplemento",t:"tipo",wide:1,hint:"Elegí uno de la lista o «Personalizado» para escribir otro. Los productos de ese tipo muestran este texto en su ficha."},
  {k:"tagline",l:"Frase corta",t:"text",wide:1,hint:"Se ve en la lista de la guía. Ej: La forma más práctica de sumar proteína."},
  {k:"momento",l:"Cuándo se toma",t:"text",hint:"Ej: Después de entrenar"},
  {k:"que",l:"Qué es",t:"area"},
  {k:"beneficios",l:"Para qué sirve",t:"lines",hint:"Una idea por renglón."},
  {k:"uso",l:"Cómo se usa",t:"area"},
  {k:"fq",l:"Pregunta frecuente (opcional)",t:"text",wide:1,hint:"Ej: ¿Retiene líquido?"},
  {k:"fa",l:"Respuesta",t:"area"},
  {k:"on",l:"Mostrar en la tienda",t:"bool",def:1}
];
function admGuideLoad(){ ADM.guide=guiaParse(ADM.cfg.guia); }
async function admGuideSave(msg,link){
  const data=JSON.stringify(ADM.guide.map(({id,nombre,tagline,que,beneficios,uso,momento,fq,fa,on})=>({id,nombre,tagline,que,beneficios,uso,momento,fq,fa,on})));
  await admApi("saveConfig",{data:{guia:data}}); ADM.cfg.guia=data; S.guia=data; ADM.dirty=true; ADM.msg=msg; ADM.link=link||""; admRender();
}
function admGuide(){
  if(ADM.gdedit) return admForm(GUIDE_FIELDS,ADM.gdedit.data,"admGuia",ADM.gdedit.i==null?"Nuevo tema de la guía":"Editar tema de la guía");
  const L=ADM.guide||[];
  const rows=L.map((g,i)=>`<tr><td data-l="Tema"><strong>${esc(g.nombre)}</strong>${g.tagline?`<br><small class="muted">${esc(g.tagline)}</small>`:""}</td>
    <td data-l="En la tienda"><button type="button" class="tg ${g.on?"":"off"}" data-act="gutog" data-i="${i}">${g.on?"Visible":"Oculto"}</button></td>
    <td class="a">${ADM.guconfirm===i?`¿Eliminar «${esc(g.nombre)}»? <button type="button" class="d" data-act="gudelyes" data-i="${i}">Sí, eliminar</button><button type="button" data-act="gudelno">No</button>`:`<button type="button" data-act="guup" data-i="${i}" ${i?"":"disabled"} aria-label="Subir ${esc(g.nombre)}">Subir</button><button type="button" data-act="gudown" data-i="${i}" ${i<L.length-1?"":"disabled"} aria-label="Bajar ${esc(g.nombre)}">Bajar</button><button type="button" data-act="guedit" data-i="${i}">Editar</button><button type="button" class="d" data-act="gudel" data-i="${i}">Eliminar</button>`}</td></tr>`).join("");
  return `<h2 class="adm-h">Guía de suplementos <span class="muted">${L.filter(g=>g.on).length} visibles de ${L.length}</span></h2>
  <p class="muted" style="margin:-6px 0 18px;max-width:70ch">Acá escribís la guía que ven tus clientes: aparece en el menú «Guía» y, en cada producto, el texto de su tipo de suplemento. Mientras esté vacía no se muestra en la tienda.</p>
  <div class="adm-bar"><div class="adm-tools">${ADM.guex?`<span>¿Cargar los textos de ejemplo de los 10 suplementos? Los que ya escribiste no se tocan.</span><button type="button" class="btn sm" data-act="guexyes">Sí, cargarlos</button><button type="button" class="btn sm out" data-act="guexno">No</button>`:`<button type="button" class="btn sm out" data-act="guex">Cargar textos de ejemplo</button>`}</div><button type="button" class="btn" data-act="gunew">Agregar tema</button></div>
  ${L.length?`<div class="tw"><table class="adm-t"><thead><tr><th>Tema</th><th>En la tienda</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">La guía está vacía, así que no aparece en la tienda. Tocá «Agregar tema» para escribir el primero.</div>`}`;
}
async function admGuideAct(act,i){
  const L=ADM.guide||(ADM.guide=[]); ADM.msg=""; ADM.link="";
  if(act==="gunew"){ ADM.gdedit={i:null,data:{tipo:"",on:"SI"}}; admRender(); window.scrollTo(0,0); return true; }
  if(act==="guedit"){ const g=L[i]; ADM.gdedit={i,data:{tipo:TIPO[g.id]?g.id:g.nombre,tagline:g.tagline,momento:g.momento,que:g.que,beneficios:g.beneficios.join("|"),uso:g.uso,fq:g.fq,fa:g.fa,on:g.on?"SI":"NO"}}; admRender(); window.scrollTo(0,0); return true; }
  if(act==="gucancel"){ ADM.gdedit=null; admRender(); return true; }
  if(act==="gutog"){ L[i].on=!L[i].on; await admGuideSave(L[i].on?"Tema visible en la tienda.":"Tema oculto."); return true; }
  if(act==="guup"&&i>0){ [L[i-1],L[i]]=[L[i],L[i-1]]; await admGuideSave("Orden guardado."); return true; }
  if(act==="gudown"&&i<L.length-1){ [L[i+1],L[i]]=[L[i],L[i+1]]; await admGuideSave("Orden guardado."); return true; }
  if(act==="gudel"){ ADM.guconfirm=i; admRender(); return true; }
  if(act==="gudelno"){ ADM.guconfirm=null; admRender(); return true; }
  if(act==="gudelyes"){ ADM.guconfirm=null; L.splice(i,1); await admGuideSave("Tema eliminado."); return true; }
  if(act==="guex"){ ADM.guex=true; admRender(); return true; }
  if(act==="guexno"){ ADM.guex=false; admRender(); return true; }
  if(act==="guexyes"){
    ADM.guex=false; const have=new Set(L.map(g=>g.id));
    TIPOS.forEach(t=>{ if(!have.has(t.id)) L.push({id:t.id,nombre:t.nombre,tagline:t.tagline,que:t.que,beneficios:t.beneficios.slice(),uso:t.uso,momento:t.momento,fq:t.faq.q,fa:t.faq.a,on:true}); });
    await admGuideSave("Listo: se cargaron los textos de ejemplo. Podés cambiarlos u ocultar los que no quieras.","#/guia"); return true;
  }
  return false;
}
async function admGuideSubmit(f){
  const c=admCollect(f,GUIDE_FIELDS); ADM.gdedit.data={...ADM.gdedit.data,...c.raw};
  if(c.err){ ADM.err=c.err; admRender(); return; }
  const d=c.data, raw=String(d.tipo||"").trim(), s=slug(raw);
  const id=TIPO[s]?s:((TIPOS.find(x=>slug(x.nombre)===s)||{}).id||s);
  if(!id){ ADM.err="Elegí el suplemento."; admRender(); return; }
  const g={id,nombre:TIPO[id]?TIPO[id].nombre:raw,tagline:d.tagline,que:d.que,beneficios:d.beneficios?d.beneficios.split("|"):[],uso:d.uso,momento:d.momento,fq:d.fq,fa:d.fa,on:d.on!=="NO"};
  if(!(g.tagline||g.que||g.uso||g.beneficios.length||(g.fq&&g.fa))){ ADM.err="Escribí algo: por lo menos la frase corta o «Qué es»."; admRender(); return; }
  const L=(ADM.guide||[]).slice(), dup=L.findIndex((x,j)=>x.id===id&&j!==ADM.gdedit.i);
  if(dup>=0){ ADM.err=`Ya hay un tema para «${g.nombre}»: editá ese.`; admRender(); return; }
  if(ADM.gdedit.i==null) L.push(g); else L[ADM.gdedit.i]=g;
  ADM.guide=L; ADM.gdedit=null; await admGuideSave("Tema guardado.",g.on?"#/guia/"+id:"");
}

function pageTitle(parts){
  const n=S.nombre, a=parts[0], b=parts[1], t=x=>x?`${x} | ${n}`:n;
  if(!a) return `${n} | Suplementos`;
  if(a==="p"){ const x=DATA.productos.find(v=>v.id===b); return t(x&&x.nombre); }
  if(a==="m"){ const x=DATA.marcas.find(v=>v.id===b); return t(x&&x.nombre); }
  if(a==="c"){ const x=DATA.categorias.find(v=>v.id===b); return t(x&&x.nombre); }
  if(a==="pagina"){ const x=DATA.paginas.find(v=>v.id===b); return t(x&&x.titulo); }
  if(a==="marcas") return t("Marcas"); if(a==="categorias") return t("Categorías"); if(a==="tienda") return t("Tienda"); if(a==="admin") return t("Administrador");
  if(a==="armar") return t("Armá tu stack"); if(a==="guia"){ const x=guiaOf(b); return t(x?x.nombre:"Guía de suplementos"); }
  return n;
}
function route(keep){
  const [pathRaw,qs]=CUR.slice(1).split("?"); const parts=pathRaw.split("/").filter(Boolean);
  const params=new URLSearchParams(qs||""); const app=$("#app"); let html;
  const home=!parts.length, nowAdmin=parts[0]==="admin";
  // al salir del panel con cambios, primero se traen los datos nuevos: así la tienda ya muestra lo que
  // cargaste (antes se veía un momento la versión anterior, o «Esta página no existe» con algo recién creado)
  if(wasAdmin&&!nowAdmin&&ADM.dirty){
    ADM.dirty=false; wasAdmin=false; preferScript=true;
    app.innerHTML=`<div class="wrap"><div class="empty" style="margin-top:80px">Actualizando la tienda con tus cambios…</div></div>`; delete app.dataset.bh;
    document.body.classList.remove("home","pdp","overhero"); jumpTop(); aiSync(true); updateAdmBtn();
    const show=()=>{ if(!CUR.startsWith("#/admin")) route(true); };
    refreshData().then(show,e=>{ console.warn(e); show(); });
    return;
  }
  if(home) html=viewHome();
  else if(nowAdmin) html=`<div id="admin" class="adm"></div>`;
  else if(parts[0]==="marcas") html=viewBrands();
  else if(parts[0]==="categorias") html=viewCategories();
  else if(parts[0]==="m") html=viewBrand(parts[1],params.get("orden")||"");
  else if(parts[0]==="tienda") html=viewCatalog("",params.get("q")||"",params.get("orden")||"",params.get("marca")||"");
  else if(parts[0]==="c") html=viewCatalog(parts[1],"",params.get("orden")||"",params.get("marca")||"");
  else if(parts[0]==="p") html=viewProduct(parts[1]);
  else if(parts[0]==="pagina") html=viewPage(parts[1]);
  else if(parts[0]==="armar") html=viewQuiz();
  else if(parts[0]==="guia") html=parts[1]?viewGuideItem(parts[1]):viewGuide();
  else html=view404();
  document.body.classList.toggle("home",home);
  document.body.classList.toggle("pdp",parts[0]==="p");
  const bh=home?bannerHTML():"", oldB=app.firstElementChild;
  const sameHero=home&&!!oldB&&oldB.classList.contains("banner")&&app.dataset.bh===bh;
  if(sameHero){
    // la portada no cambió: queda como está, así el video no vuelve a empezar
    while(oldB.nextSibling) oldB.nextSibling.remove();
    oldB.insertAdjacentHTML("afterend",stripHTML()+`<div class="wrap">${html}</div>`);
  } else {
    app.innerHTML=bh+(home?stripHTML():"")+`<div class="wrap">${html}</div>`;
    app.dataset.bh=bh;
  }
  document.body.classList.toggle("overhero",home&&!!app.querySelector(".banner.has-img"));
  if(!keep) jumpTop(); onScroll(); renderNav(); bind(parts,params); updateAdmBtn();
  document.title=pageTitle(parts);
  if(routedOnce&&!keep){ app.setAttribute("tabindex","-1"); app.focus({preventScroll:true}); }
  routedOnce=true;
  if(home&&!sameHero) startHero();
  if(home) stripMount();
  if(parts[0]==="armar") quizMount();
  if(parts[0]==="guia"&&!parts[1]) guideMount();
  if(nowAdmin) admMount();
  rvScan(keep); fixLogos(app);
  aiSync(nowAdmin); trackRoute(parts,params);
  wasAdmin=nowAdmin;
}

// sube al principio sin animación (el scroll suave queda para los botones de la página)
function jumpTop(){ const h=document.documentElement, s=h.style.scrollBehavior; h.style.scrollBehavior="auto"; window.scrollTo(0,0); h.style.scrollBehavior=s; }

/* =====================================================================
   Movimiento al bajar: encabezado, portada, franja y aparición de bloques
   ===================================================================== */
let fxQ=false, hdA=0;
function onScroll(){
  document.body.classList.toggle("scrolled", !document.body.classList.contains("home") || scrollY > innerHeight*0.5);
  if(!fxQ){ fxQ=true; requestAnimationFrame(scrollFx); }
}
function scrollFx(){
  fxQ=false;
  const y=Math.max(0,scrollY), b=document.body;
  // el encabezado se esconde al bajar y vuelve apenas subís
  if(!/(menu|search|cart|ai)-open/.test(b.className)){
    const up=b.classList.contains("head-up");
    if(y<=160){ if(up) b.classList.remove("head-up"); hdA=y; }
    else if(up){ if(y<hdA-24){ b.classList.remove("head-up"); hdA=y; } else if(y>hdA) hdA=y; }
    else { if(y>hdA+24){ b.classList.add("head-up"); hdA=y; } else if(y<hdA) hdA=y; }
  }
  if(!MOTION) return;
  // portada: el video se aleja más lento que el texto (profundidad)
  const ban=document.querySelector("#app>.banner.has-img");
  if(ban) ban.style.setProperty("--hp",Math.min(1,y/(ban.offsetHeight||1)).toFixed(4));
  // franja: el scroll la empuja hacia el costado
  if(STRIP.el&&STRIP.w) STRIP.el.style.setProperty("--sx",(-((y*.35)%STRIP.w)).toFixed(1)+"px");
}
addEventListener("scroll",onScroll,{passive:true});

/* franja con las categorías debajo de la portada: tres copias iguales que avanzan sin cortes */
const STRIP={el:null,w:0,unit:"",n:0};
function stripHTML(){
  if(!yes(S.inicio_franja)){ STRIP.unit=""; STRIP.n=0; return ""; }   // apagada desde el panel
  const names=topCats().map(c=>c.nombre).filter(Boolean);
  STRIP.unit=names.length>1?names.map(n=>`<span>${esc(n)}</span><i></i>`).join(""):""; STRIP.n=names.length;
  return STRIP.unit?`<div class="strip" aria-hidden="true"><div class="smv"><div class="str"></div></div></div>`:"";
}
function stripMount(){
  STRIP.el=null; STRIP.w=0;
  const mv=document.querySelector("#app>.strip .smv"); if(!mv||!STRIP.unit) return;
  const tr=mv.firstElementChild, step=STRIP.n%2?2:1;   // cantidad par de palabras: así el relleno alterna parejo
  let reps=step, w=0;
  for(let k=0;k<10;k++){
    tr.innerHTML=`<div class="scp">${STRIP.unit.repeat(reps)}</div>`.repeat(3);
    w=tr.firstElementChild.offsetWidth;
    if(!w||w>=innerWidth*1.1) break;
    reps+=step;
  }
  STRIP.el=mv; STRIP.w=w;
  tr.style.animationDuration=Math.round(Math.max(24,w/40))+"s";
  onScroll();
}
addEventListener("resize",()=>{ clearTimeout(stripMount.t); stripMount.t=setTimeout(()=>{ if(document.body.classList.contains("home")) stripMount(); },200); });
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(document.body.classList.contains("home")) stripMount(); });

/* aparición al bajar: cada bloque entra suave cuando llega a la pantalla (los que entran juntos, escalonados) */
const RV_SEL=".blk>.head,.blk>.reord,.stackcta,.grid>.item,.catlist>a,.catgrid>.cat,.brands>.bt,.glist>.gitem,.gcta,.educols>div,.gcols>section,.pd>.pdg,.pd>.info,.doc>*,.fcols>div,.fbot";
const RV={io:null};
function rvScan(keep){
  if(!MOTION||!("IntersectionObserver" in window)) return;
  if(!RV.io) RV.io=new IntersectionObserver(es=>{
    let k=0;
    es.forEach(e=>{
      if(!e.isIntersecting) return;
      const el=e.target, d=Math.min(k++*70,420);
      RV.io.unobserve(el);
      el.style.setProperty("--rvd",d+"ms"); el.classList.add("in");
      setTimeout(()=>{ el.classList.remove("rv","in"); el.style.removeProperty("--rvd"); },d+1000);
    });
  },{rootMargin:"0px 0px -40px 0px",threshold:0});
  RV.io.disconnect();
  document.querySelectorAll(RV_SEL).forEach(el=>{
    if(el.dataset.rv) return;
    el.dataset.rv="1";
    if(keep&&el.getBoundingClientRect().top<innerHeight) return;   // en una actualización, lo que ya se ve no se anima de nuevo
    el.classList.add("rv");
  });
  document.querySelectorAll(".rv:not(.in)").forEach(el=>RV.io.observe(el));
}

// confirma en el mismo botón que se agregó (sin que el botón cambie de tamaño)
function flashBtn(b,t){
  if(!b) return;
  if(!b.dataset.t){ b.dataset.t=b.textContent; }
  b.style.minWidth=b.offsetWidth+"px"; b.textContent=t;
  clearTimeout(b._ft); b._ft=setTimeout(()=>{ b.textContent=b.dataset.t; b.style.minWidth=""; },1400);
}
function goFilters(params,changes){
  const base=CUR.split("?")[0]; const p=new URLSearchParams(params.toString());
  Object.keys(changes).forEach(k=>{ if(changes[k]) p.set(k,changes[k]); else p.delete(k); });
  const q=p.toString(); go(base+(q?"?"+q:""));
}
function bind(parts,params){
  const hs=$("#hsearch"); if(hs) hs.addEventListener("submit",e=>{e.preventDefault(); const v=hs.querySelector("input").value.trim(); go("#/tienda"+(v?"?q="+encodeURIComponent(v):""));});
  const so=$("#sort"); if(so) so.addEventListener("change",()=>goFilters(params,{orden:so.value}));
  const bs=$("#brandSel"); if(bs) bs.addEventListener("change",()=>goFilters(params,{marca:bs.value}));
  if(parts[0]==="p"){
    const p=DATA.productos.find(x=>x.id===parts[1]);
    const sh=$("#share");
    if(p&&sh) sh.onclick=async()=>{
      const url=location.href.split("#")[0]+"#/p/"+p.id;
      if(navigator.share){ try{ await navigator.share({title:p.nombre,text:`${p.nombre} en ${S.nombre}`,url}); }catch(e){} return; }
      toast((await copyText(url))?"Link copiado: pegalo donde quieras":"No se pudo copiar el link");
    };
    // sin precio: el sabor elegido viaja en el mensaje de la consulta
    if(p&&sinPrecio(p)){ const fl=$("#flavor"); if(fl) fl.onchange=()=>{ const u=consultLink(p,fl.value); ["#askwa","#askwa2"].forEach(s=>{ const a=$(s); if(a) a.href=u; }); }; return; }
    if(!p||!$("#add")) return; let q=1;
    $("#qm").onclick=()=>{q=Math.max(1,q-1);$("#q").textContent=q};
    $("#qp").onclick=()=>{q++;$("#q").textContent=q};
    $("#add").onclick=()=>{ const f=$("#flavor"); addToCart(p,f?f.value:"",q); flashBtn($("#add"),"¡Agregado!"); };
    const a2=$("#add2"); if(a2) a2.onclick=()=>{ $("#add").click(); flashBtn(a2,"¡Listo!"); };
  }
}


/* =====================================================================
   Buscador en vivo y menú de celular
   ===================================================================== */
function searchOpen(o){
  const was=document.body.classList.contains("search-open");
  document.body.classList.toggle("search-open",o);
  $("#so").setAttribute("aria-hidden",o?"false":"true");
  $("#searchBtn").setAttribute("aria-expanded",o?"true":"false");
  if(o){ const i=$("#sinput"); i.value=""; renderSearch(""); setTimeout(()=>i.focus(),40); }
  else if(was&&$("#so").contains(document.activeElement)) $("#searchBtn").focus();
}
function menuOpen(o){
  const was=document.body.classList.contains("menu-open");
  document.body.classList.toggle("menu-open",o);
  $("#mm").setAttribute("aria-hidden",o?"false":"true");
  $("#menuBtn").setAttribute("aria-expanded",o?"true":"false");
  if(o) $("#mclose").focus();
  else if(was&&$("#mm").contains(document.activeElement)) $("#menuBtn").focus();
}
function renderSearch(q){
  q=q.trim(); const k=q.toLowerCase(), box=$("#sres");
  if(!k){
    box.innerHTML=`<h4>Marcas</h4><div class="chips">${DATA.marcas.slice(0,10).map(b=>`<a class="chip" href="#/m/${b.id}">${esc(b.nombre)}</a>`).join("")||`<span class="none">Todavía no hay marcas.</span>`}</div>
    <h4>Categorías</h4><div class="chips">${DATA.categorias.slice(0,10).map(c=>`<a class="chip" href="#/c/${c.id}">${esc(c.nombre)}</a>`).join("")||`<span class="none">Todavía no hay categorías.</span>`}</div>`;
    return;
  }
  const prods=DATA.productos.filter(p=>(p.nombre+" "+p.marca+" "+p.categoria).toLowerCase().includes(k));
  const brands=DATA.marcas.filter(b=>b.nombre.toLowerCase().includes(k)).slice(0,4);
  let h="";
  if(brands.length) h+=`<h4>Marcas</h4>`+brands.map(b=>`<a class="r" href="#/m/${b.id}"><span class="th">${esc(b.nombre.charAt(0))}${b.logo?imgTag(b.logo,"",200):""}</span><span><strong>${esc(b.nombre)}</strong><small>${esc(b.leyenda||countTxt(countOf(b.id)))}</small></span><span></span></a>`).join("");
  if(prods.length) h+=`<h4>Productos</h4>`+prods.slice(0,6).map(p=>`<a class="r" href="#/p/${p.id}"><span class="th">${esc(p.nombre.charAt(0))}${p.imagen?imgTag(p.imagen,"",PW):""}</span><span><strong>${esc(p.nombre)}</strong><small>${esc(p.marca||p.categoria)}</small></span><b>${sinPrecio(p)?"Consultar":money(p.precio)}</b></a>`).join("")
    +(prods.length>6?`<a class="r" href="#/tienda?q=${encodeURIComponent(q)}"><span></span><span><strong>Ver los ${prods.length} resultados</strong></span><span></span></a>`:"");
  box.innerHTML=h||`<p class="none">No encontramos nada para “${esc(q)}”.</p>`;
}
$("#searchBtn").onclick=()=>searchOpen(true);
$("#sclose").onclick=()=>searchOpen(false);
$("#menuBtn").onclick=()=>menuOpen(true);
$("#mclose").onclick=()=>menuOpen(false);
$("#sinput").addEventListener("input",e=>renderSearch(e.target.value));
$("#sform").addEventListener("submit",e=>{ e.preventDefault(); const v=$("#sinput").value.trim(); go("#/tienda"+(v?"?q="+encodeURIComponent(v):"")); });
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){ searchOpen(false); menuOpen(false); }
  if(e.key==="/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){ e.preventDefault(); searchOpen(true); }
});

/* =====================================================================
   Asistente de la tienda
   ===================================================================== */
const AI={hist:[],busy:false,sid:""};
try{ AI.sid=sessionStorage.getItem("ng_sid")||Math.random().toString(36).slice(2,12); sessionStorage.setItem("ng_sid",AI.sid); }catch(e){ AI.sid=Math.random().toString(36).slice(2,12); }
const nrm=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const aiEnabled=()=>!no(S.asistente_activo)&&DATA.productos.length>0;
function aiSync(isAdmin){
  const b=$("#aiBtn"); b.hidden=isAdmin||!aiEnabled();
  $("#aiName").textContent=S.asistente_nombre||"Asistente";
  if(b.hidden) aiOpen(false);
}
function aiOpen(o){
  const p=$("#aiPanel"); if(!p) return;
  if(o&&!aiEnabled()) return;
  document.body.classList.toggle("ai-open",o); p.setAttribute("aria-hidden",o?"false":"true");
  if(o){ setCart(false); if(!$("#aiMsgs").children.length) aiWelcome(); setTimeout(()=>$("#aiInput").focus(),60); }
  else if(p.contains(document.activeElement)) $("#aiBtn").focus();
}
const AI_SUG=["Quiero ganar masa muscular","Busco algo para definir","¿Qué me recomendás para empezar?","Quiero más energía para entrenar","¿Cómo puedo pagar?"];
function aiWelcome(){
  aiAdd("bot",S.asistente_bienvenida||"¿En qué te ayudo?",[]);
  $("#aiSug").innerHTML=AI_SUG.map(t=>`<button type="button" class="chip" data-aisug="${esc(t)}">${esc(t)}</button>`).join("");
}
const findProd=id=>DATA.productos.find(p=>p.id===id)||DATA.productos.find(p=>slug(p.nombre)===id);
function aiAdd(who,text,ids,html){
  const box=$("#aiMsgs"), m=document.createElement("div");
  m.className="aim "+(who==="user"?"me":"bot");
  const t=document.createElement("p"); t.textContent=text; m.appendChild(t);
  if(html) m.insertAdjacentHTML("beforeend",html);   // por ejemplo, el alias con el botón para copiarlo
  const prods=(ids||[]).map(findProd).filter(Boolean);
  if(prods.length){
    const l=document.createElement("div"); l.className="aiprods";
    l.innerHTML=prods.map(p=>`<div class="aipr"><a class="aith" href="#/p/${p.id}"><span class="ini" aria-hidden="true">${esc(p.nombre.charAt(0))}</span>${imgTag(p.imagen,"",PW)}</a><div><a href="#/p/${p.id}"><strong>${esc(p.nombre)}</strong></a><small>${p.marca?esc(p.marca)+"<br>":""}${sinPrecio(p)?"Consultá el precio":money(p.precio)}${p.agotado?", agotado":""}</small></div>${p.agotado||sinPrecio(p)?"":`<button type="button" class="btn sm" data-aiadd="${esc(p.id)}" aria-label="Agregar ${esc(p.nombre)} al carrito">Agregar</button>`}</div>`).join("");
    m.appendChild(l);
  }
  box.appendChild(m); box.scrollTop=box.scrollHeight;
  return m;
}
const GOALS=[
  {k:["masa","volumen","aumentar","subir de peso","hipertrofia","musculo","crecer","ganar peso"],c:["proteina","whey","ganador","gainer","creatina","carbohidrato","masa"],t:"Para ganar masa muscular, lo básico es cubrir la proteína del día y sumar creatina."},
  {k:["definir","definicion","bajar","grasa","adelgazar","quemador","deficit","secar","marcar"],c:["proteina","whey","isolate","quemador","carnitina","cafeina","termogenico"],t:"Para definir conviene priorizar la proteína (ayuda a mantener músculo) y elegir opciones bajas en calorías."},
  {k:["fuerza","rendimiento","potencia","levantar mas"],c:["creatina","pre","beta","cafeina"],t:"Para fuerza y rendimiento, la creatina es la más estudiada; un pre-entreno puede sumar energía."},
  {k:["energia","pre entreno","preentreno","pre-entreno","cansado","cansancio","foco","concentracion"],c:["pre","cafeina","energia","beta","citrulina"],t:"Para entrenar con más energía, lo más directo es un pre-entreno."},
  {k:["recuperacion","recuperar","dolor","agujetas","aminoacidos","bcaa","glutamina"],c:["bcaa","aminoacido","glutamina","magnesio","proteina","colageno"],t:"Para recuperarte mejor, la proteína después de entrenar y un buen descanso son la base."},
  {k:["salud","bienestar","vitaminas","defensas","articulaciones","colageno","omega","huesos"],c:["omega","multivitaminico","vitamina","colageno","magnesio","zinc"],t:"Para la salud en general, lo más elegido es omega 3, un multivitamínico y colágeno."},
  {k:["empezar","principiante","arranco","primera vez","recien empiezo","nuevo en"],c:["proteina","whey","creatina"],t:"Para arrancar, lo más simple y útil es una proteína y creatina."}
];
const HEALTH=/embaraz|lactan|medicaci|medicament|enfermedad|hipertens|presion alta|diabet|cardiac|corazon|rinon|higado|menor de edad|tengo 1[0-7] anos|alergi|operad|cirugi/;
function aiLocal(q){
  const n=nrm(q), goal=GOALS.find(g=>g.k.some(k=>n.includes(k)));
  const words=n.split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!["quiero","busco","algo","para","tengo","necesito","recomendas","recomendame","cual","sirve"].includes(w));
  const score=p=>{
    const c=DATA.categorias.find(x=>x.id===slug(p.categoria)), par=c&&c.padre?DATA.categorias.find(x=>x.id===c.padre):null;
    const hay=nrm([p.nombre,p.categoria,par?par.nombre:"",p.marca,p.descripcion,p.presentacion,(p.beneficios||[]).join(" ")].join(" "));
    let sc=0; if(goal) goal.c.forEach(c=>{ if(hay.includes(c)) sc+=3; }); words.forEach(w=>{ if(hay.includes(w)) sc+=2; });
    if(sc&&p.agotado) sc-=2; if(sc&&p.destacado) sc+=.5; return sc;
  };
  let list=DATA.productos.map(p=>[p,score(p)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  let text;
  const found=list.length;
  if(!found) list=DATA.productos.filter(p=>p.destacado&&!p.agotado).slice(0,3);
  const parts=[];
  if(HEALTH.test(n)) parts.push("Como mencionás una situación de salud, te recomiendo consultar con tu médico o nutricionista antes de tomar suplementos.");
  if(found){ if(goal) parts.push(goal.t); parts.push("De lo que tenemos, estas son mis recomendaciones:"); }
  else { parts.push("No encontré algo exacto para eso en el catálogo."+(S.whatsapp?" Podés escribirnos por WhatsApp y te ayudamos.":"")); if(list.length) parts.push("Mientras tanto, estos son algunos de los más elegidos:"); }
  return {text:parts.join(" "),ids:list.map(p=>p.id)};
}
async function aiAsk(q){
  q=String(q||"").trim(); if(!q||AI.busy) return;
  AI.busy=true; $("#aiSug").innerHTML=""; aiAdd("user",q,[]);
  const wait=aiAdd("bot","Pensando…",[]); wait.classList.add("wait");
  track("asistente");
  let res=null;
  // cómo pagar: lo contesta la página con los datos exactos de Config (medios y alias), sin pasar por la IA
  if(PAY_Q.test(nrm(q))){ if(MOTION) await new Promise(r=>setTimeout(r,450)); res={text:payAnswer(),ids:[],html:aliasCard()}; }
  else if(CONFIG.ADMIN_API&&!usingDemo){
    const ctl=new AbortController(), tm=setTimeout(()=>ctl.abort(),30000);
    try{
      const r=await fetch(CONFIG.ADMIN_API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"ask",q,sid:AI.sid,hist:AI.hist.slice(-6)}),signal:ctl.signal});
      const j=await r.json(); if(j&&j.ok&&j.respuesta) res={text:j.respuesta,ids:j.productos||[]};
    }catch(e){}
    finally{ clearTimeout(tm); }
  }
  if(!res) res=aiLocal(q);
  wait.remove();
  AI.hist.push({r:"user",t:q},{r:"model",t:res.text}); AI.hist=AI.hist.slice(-12);
  aiAdd("bot",res.text,res.ids,res.html);
  AI.busy=false;
}
$("#aiBtn").onclick=()=>aiOpen(true);
$("#aiClose").onclick=()=>aiOpen(false);
$("#aiForm").addEventListener("submit",e=>{ e.preventDefault(); const i=$("#aiInput"); const v=i.value; i.value=""; aiAsk(v); });
$("#aiPanel").addEventListener("click",e=>{
  const s=e.target.closest("[data-aisug]"); if(s){ aiAsk(s.dataset.aisug); return; }
  const a=e.target.closest("[data-aiadd]"); if(a){ const p=findProd(a.dataset.aiadd); if(p&&!sinPrecio(p)) addToCart(p,(p.sabores||[])[0]||"",1); return; }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&document.body.classList.contains("ai-open")) aiOpen(false); });

/* =====================================================================
   Administrador  (#/admin)
   Habla con el script de Google (Code.gs). La contraseña se valida allá;
   esta página solo guarda un código de sesión temporal.
   ===================================================================== */
const ADM={stDays:30,st:null,ai:null,tab:"inicio",rows:[],cfg:{},stats:null,lists:{brands:[],cats:[],pages:[]},q:"",flt:"todos",brandF:"",pcount:{},loading:false,edit:null,imp:null,confirm:null,token:"",dirty:false,msg:"",link:"",err:"",focusNew:false};
try{ ADM.token=sessionStorage.getItem("ng_tok")||""; }catch(e){}

const IMGHINT="Subí la foto desde tu dispositivo o pegá el link de compartir de Drive (compartido como «Cualquier persona con el enlace»).";
const TOGGLES={activo:{on:"Visible",off:"Oculto"},agotado:{on:"Agotado",off:"Disponible"},oferta:{on:"Sí",off:"No",l:"En oferta"},menu:{on:"Sí",off:"No"}};
const SCHEMA={
  inicio:{label:"Resumen"},
  // la página principal de la tienda: qué se ve y la portada (antes estaba al final de «Tienda»)
  principal:{label:"Página principal",tab:"config",cols:[],fields:[
    {t:"h",l:"Qué se ve en la página principal"},
    {k:"inicio_franja",l:"Franja con las categorías, debajo de la portada",t:"bool",def:1},
    {k:"inicio_stack",l:"Invitación a «Armá tu stack»",t:"bool",def:1},
    {k:"inicio_destacados",l:"Productos destacados",t:"bool",def:1},
    {k:"inicio_categorias",l:"Categorías (apagado: se ven solo desde «Categorías» en el menú)",t:"bool"},
    {k:"inicio_marcas",l:"Marcas (apagado: se ven solo desde «Marcas» en el menú)",t:"bool"},
    {k:"repetir_pedido",l:"Recordatorio «¿Se te está terminando?» con el último pedido (al cliente que ya compró; también en el carrito vacío)",t:"bool"},
    {t:"h",l:"Portada (lo primero que se ve)"},
    {k:"banner_titulo",l:"Título",t:"text",wide:1,hint:"Corto y directo. Ej: Suplementos para entrenar en serio."},
    {k:"banner_texto",l:"Texto",t:"area"},
    {k:"banner_imagen",l:"Foto de la portada",t:"image",hint:"Se ve cuando el video está apagado. Vacío = portada solo con texto."},
    {k:"banner_boton",l:"Texto del botón",t:"text"},
    {k:"banner_link",l:"A dónde lleva el botón",t:"text",hint:"Ej: #/marcas, #/tienda, #/pagina/como-pedir"},
    {k:"video_activo",l:"Mostrar el video en la portada",t:"bool",def:1},
    {k:"banner_video",l:"Video de la portada (opcional)",t:"text",wide:1,hint:"Vacío = el video que viene con la página. También podés pegar el link directo de un archivo .mp4."}]},
  estadisticas:{label:"Estadísticas"},
  productos:{label:"Productos",nw:"Nuevo",one:"producto",many:"productos",tab:"productos",cols:[["nombre","Nombre"],["marca","Marca"],["precio","Precio"],["oferta","Oferta"],["agotado","Stock"],["activo","Visible"]],fields:[
    {k:"nombre",l:"Nombre",t:"text",req:1,wide:1},
    {k:"marca",l:"Marca",t:"text",list:"brands",hint:"Elegí una de la lista o escribí una nueva."},
    {k:"tipo",l:"Tipo de suplemento",t:"tipo",auto:1,hint:"Se usa para «Armá tu stack» y para mostrar en el producto lo que escribiste en la Guía. «Personalizado» te deja escribir un tipo nuevo (no entra en los stacks)."},
    {k:"categoria",l:"Categoría o subcategoría",t:"text",list:"cats",hint:"Elegí una de la lista o escribí una nueva. Las subcategorías se arman en la pestaña Categorías."},
    {k:"precio",l:"Precio",t:"text",req:1,num:1,money:1,hint:"Solo el número. Ej: 42900"},
    {k:"oferta",l:"En oferta",t:"bool",hint:"Tildalo y el producto muestra la etiqueta «Oferta» en la tienda."},
    {k:"precio_anterior",l:"Precio anterior (opcional)",t:"text",num:1,money:1,dep:"oferta",hint:"Si lo ponés, se ve tachado al lado del precio de oferta."},
    {k:"imagen",l:"Foto principal",t:"image",cut:1,hint:"Subí la foto desde tu dispositivo o pegá el link de compartir de Drive. Si tiene fondo blanco, tocá «Sacar fondo blanco» y el producto queda sobre el fondo de la tienda."},
    {k:"fotos",l:"Más fotos (opcional)",t:"images",hint:"Podés elegir varias juntas. En el producto se pasan con flechas (o deslizando en el celular). Con ‹ › cambiás el orden y con «Principal» la usás como foto principal."},
    {k:"fotos_loop",l:"Pasar las fotos solas, una detrás de otra (en loop)",t:"bool",hint:"En la tienda, la foto del producto va cambiando sola entre todas sus fotos: en la lista de productos y en la ficha. Aparece cuando el producto tiene más de una foto."},
    {k:"presentacion",l:"Presentación",t:"text",hint:"Ej: 900 g"},
    {k:"sabores",l:"Sabores",t:"text",hint:"Separados por coma. Ej: Vainilla, Chocolate"},
    {k:"beneficios",l:"Beneficios",t:"lines",hint:"Uno por línea."},
    {k:"descripcion",l:"Descripción",t:"area"},
    {k:"paginas",l:"Mostrar también dentro de estas páginas",t:"pages",hint:"Siempre aparece en la tienda, en su marca y en su categoría. Acá podés sumarlo además dentro de las páginas o subpáginas que armaste."},
    {k:"link_pago",l:"Link de pago (opcional)",t:"text",wide:1,hint:"Por ejemplo, un link de Mercado Pago. Si lo completás, aparece un botón «Pagar ahora» en el producto."},
    {k:"destacado",l:"Mostrar en el inicio",t:"bool"},
    {k:"agotado",l:"Agotado (no se puede pedir)",t:"bool"},
    {k:"activo",l:"Visible en la tienda",t:"bool",def:1}]},
  marcas:{label:"Marcas",nw:"Nueva",one:"marca",many:"marcas",tab:"marcas",cols:[["nombre","Nombre"],["_prods","Productos"],["orden","Orden"],["activo","Visible"]],fields:[
    {k:"nombre",l:"Nombre de la marca",t:"text",req:1},
    {k:"orden",l:"Orden",t:"text",num:1,ej:"1",hint:"1 aparece primero."},
    {k:"descripcion",l:"Descripción",t:"area"},
    {k:"logo",l:"Logo",t:"image"},
    {k:"leyenda",l:"Texto debajo del logo (opcional)",t:"text",wide:1,hint:"Se ve en el recuadro de la marca, abajo del logo. Ej.: Envíos a todo el país. Si lo dejás vacío, va el nombre de la marca."},
    {k:"activo",l:"Visible en la tienda",t:"bool",def:1}]},
  categorias:{label:"Categorías",nw:"Nueva",one:"categoría",many:"categorías",tab:"categorias",cols:[["nombre","Nombre"],["padre","Subcategoría de"],["activo","Visible"]],fields:[
    {k:"nombre",l:"Nombre",t:"text",req:1},
    {k:"padre",l:"¿Es una subcategoría? Elegí la categoría madre",t:"parent",hint:"Ej: «Whey» dentro de «Proteínas». La categoría madre tiene que existir primero."},
    {k:"orden",l:"Orden",t:"text",num:1,ej:"1",hint:"1 aparece primero."},
    {k:"descripcion",l:"Descripción corta",t:"text",wide:1},
    {k:"activo",l:"Visible en la tienda",t:"bool",def:1}]},
  paginas:{label:"Páginas",nw:"Nueva",one:"página",many:"páginas",tab:"paginas",cols:[["titulo","Título"],["padre","Subpágina de"],["menu","En el menú"],["activo","Visible"]],fields:[
    {k:"titulo",l:"Título",t:"text",req:1},
    {k:"padre",l:"¿Es una subpágina? Elegí la página madre",t:"parent",hint:"Las subpáginas aparecen dentro de su página madre. Para que aparezca esa lista, la madre tiene que existir primero."},
    {k:"slug",l:"Dirección (opcional)",t:"text",hint:"Ej: como-pedir. Si lo dejás vacío se arma con el título."},
    {k:"contenido",l:"Contenido",t:"lines",hint:"Un párrafo por línea."},
    {k:"imagen",l:"Foto",t:"image"},
    {k:"menu",l:"Mostrar en el menú (solo páginas principales)",t:"bool",def:1},
    {k:"activo",l:"Visible en la tienda",t:"bool",def:1}]},
  stack:{label:"Armá tu stack",tab:"config",cols:[],fields:[
    {k:"quiz_activo",l:"Mostrar «Armá tu stack» en la tienda",t:"bool",def:1},
    {k:"stack_desc_base",l:"Descuento stack Base (%)",t:"text",num:1,ej:"0",hint:"1 producto. Ej: 0"},
    {k:"stack_desc_pro",l:"Descuento stack Pro (%)",t:"text",num:1,ej:"5",hint:"2 productos. Ej: 5"},
    {k:"stack_desc_elite",l:"Descuento stack Elite (%)",t:"text",num:1,ej:"10",hint:"3 productos. Ej: 10"}]},
  guia:{label:"Guía",tab:"config",cols:[],fields:GUIDE_FIELDS},
  tienda:{label:"Tienda",tab:"config",cols:[],fields:[
    {t:"h",l:"Estilo"},
    {k:"estilo",l:"Estilo de la página",t:"choice",opts:[["grafito","Grafito y naranja (deportivo)"],["negro","Negro y dorado"],["claro","Claro (blanco y gris)"]],hint:"Cambia los colores de toda la tienda y del panel."},
    {t:"h",l:"Datos de la tienda"},
    {k:"nombre",l:"Nombre de la tienda",t:"text",req:1},
    {k:"logo_imagen",l:"Logo (opcional)",t:"image",hint:"PNG con fondo transparente, o con fondo blanco (el blanco se saca solo al subirlo). Si lo dejás vacío se usa el nombre escrito."},
    {k:"whatsapp",l:"WhatsApp para pedidos",t:"text",hint:"Solo números con código de país. Ej: 5492235000000"},
    {k:"moneda",l:"Moneda",t:"text",hint:"Ej: ARS"},
    {k:"instagram",l:"Link de Instagram",t:"text"},
    {k:"pie",l:"Texto del pie de página",t:"text",wide:1},
    {t:"h",l:"Contacto"},
    {k:"email",l:"Email",t:"text"},
    {k:"direccion",l:"Dirección",t:"text"},
    {k:"horarios",l:"Horarios de atención",t:"text",wide:1,hint:"Ej: Lunes a viernes de 9 a 19 hs"},
    {t:"h",l:"Métodos de pago"},
    {k:"pagos",l:"Medios que aceptás",t:"pay",hint:"Se muestran en el pie de la página, en cada producto y en el carrito."},
    {k:"pagos_detalle",l:"Detalle (opcional)",t:"area",hint:"Por ejemplo: «Te pasamos los datos de la cuenta por WhatsApp»."},
    {k:"transferencia_desc",l:"Descuento pagando con transferencia (%)",t:"text",num:1,ej:"10",hint:"Ej: 10. Se muestra el precio con transferencia en cada producto, en el carrito y en el pedido. Vacío = no se muestra."},
    {k:"pago_alias",l:"Alias para cobrar (Mercado Pago y transferencias)",t:"text",dv:1,wide:1,hint:"Al tocar «Comprar», el chat del pedido le pregunta al cliente cómo va a pagar. Si elige Mercado Pago o transferencia (desde Ualá, Cuenta DNI o cualquier banco o billetera), le muestra este alias con un botón para copiarlo, y el alias va también en el mensaje de WhatsApp. El asistente lo da si le preguntan cómo pagar."},
    {k:"pago_cbu",l:"CBU o CVU (opcional)",t:"text",hint:"Los 22 números, sin espacios. Si lo completás, aparece debajo del alias."},
    {k:"pago_titular",l:"Titular de la cuenta (opcional)",t:"text",hint:"El nombre que ve el cliente al transferir: le da tranquilidad de que está pagando a la cuenta correcta."},
    {t:"h",l:"Entrega"},
    {k:"entrega_retiro",l:"Ofrecer retiro",t:"bool",def:1},
    {k:"retiro_lugar",l:"Dónde se retira",t:"text",wide:1,hint:"Ej: Av. Colón 1234, de lunes a sábado de 9 a 20 hs. Vacío = se usa la dirección de Contacto o se coordina por WhatsApp."},
    {k:"entrega_envio",l:"Ofrecer envío a domicilio",t:"bool",def:1},
    {k:"envio_costo",l:"Costo del envío",t:"text",num:1,money:1,hint:"Solo el número. Ej: 3500. Vacío = «a coordinar» por WhatsApp. 0 = siempre gratis."},
    {k:"envio_gratis_desde",l:"Envío gratis desde",t:"text",num:1,money:1,hint:"Opcional. Ej: 60000. En el carrito el cliente ve cuánto le falta para llegar."},
    {k:"envio_zona",l:"Zona de envío",t:"text",wide:1,hint:"Ej: Mar del Plata y Batán. Se muestra al elegir envío."},
    {t:"h",l:"Barra superior"},
    {k:"anuncio",l:"Anuncio",t:"text",wide:1,hint:"Una frase corta arriba de todo. Dejala vacía para ocultarla."},
]},
  asistente:{label:"Asistente",tab:"config",cols:[],fields:[
    {k:"asistente_activo",l:"Mostrar el asistente en la tienda",t:"bool",def:1},
    {k:"asistente_nombre",l:"Nombre del asistente",t:"text"},
    {k:"asistente_bienvenida",l:"Mensaje de bienvenida",t:"area"}]}
};

async function admApi(action,body){
  if(!CONFIG.ADMIN_API) throw new Error("El administrador todavía no está activado.");
  let res; const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),action==="upload"?90000:30000);
  try{
    res=await fetch(CONFIG.ADMIN_API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,token:ADM.token,...body}),signal:ctl.signal});
  }catch(e){ throw new Error(e&&e.name==="AbortError"?"El servidor tardó demasiado en responder. Probá de nuevo.":"No se pudo conectar con el servidor. Revisá tu conexión y la URL de ADMIN_API."); }
  finally{ clearTimeout(t); }
  let j; try{ j=await res.json(); }catch(e){ throw new Error("El servidor respondió algo inesperado. Revisá que la implementación sea «Cualquier persona» y que la URL termine en /exec."); }
  if(!j.ok){
    if(j.error==="sesion"){ admDropSession(); throw new Error("Tu sesión venció. Volvé a entrar."); }
    throw new Error(j.error||"Error desconocido");
  }
  return j;
}
function admDropSession(){ ADM.token=""; try{ sessionStorage.removeItem("ng_tok"); }catch(e){} }

function admMount(){ if(CONFIG.ADMIN_API && ADM.token) admLoad(); else admRender(); }

const uniqNames=a=>{ const seen=new Set(),out=[]; a.forEach(x=>{ x=String(x||"").trim(); const s=slug(x); if(x&&!seen.has(s)){ seen.add(s); out.push(x); } }); return out.sort((p,q)=>p.localeCompare(q)); };
const canon=(v,list)=>{ const s=slug(v); if(!s) return v; return list.find(x=>slug(x)===s)||v; };

async function admLoadStats(){
  const T=CONFIG.TABS, rd=t=>admApi("read",{tab:t});
  const [p,m,c,g,f,inf]=await Promise.all([rd(T.productos),rd(T.marcas),rd(T.categorias),rd(T.paginas),rd(T.config),admApi("info",{}).catch(()=>null)]);
  const cfg={}; f.rows.forEach(x=>{ if(x.clave) cfg[slug(x.clave).replace(/-/g,"_")]=x.valor||""; });
  ADM.cfg=cfg;
  const pr=p.rows;
  ADM.stats={
    prods:pr.length, agot:pr.filter(r=>yes(r.agotado)).length, oculto:pr.filter(r=>no(r.activo)).length,
    foto:pr.filter(r=>String(r.imagen||"").trim()).length,
    marcas:uniqNames([...m.rows.map(r=>r.nombre),...pr.map(r=>r.marca)]).length,
    cats:uniqNames([...c.rows.map(r=>r.nombre),...pr.map(r=>r.categoria)]).length,
    pages:g.rows.length, wa:String(cfg.whatsapp||"").replace(/\D/g,"").length>=8,
    pay:String(cfg.pagos||"").trim()!=="", sheetUrl:(inf&&inf.url)||""
  };
}
async function admLoadLists(){
  let mb=[],mc=[],pg=[];
  try{
    const rd=t=>admApi("read",{tab:t});
    const [m,c,g]=await Promise.all([rd(CONFIG.TABS.marcas),rd(CONFIG.TABS.categorias),rd(CONFIG.TABS.paginas)]);
    mb=m.rows.map(r=>r.nombre); mc=c.rows.map(r=>r.nombre);
    const byId={}; c.rows.forEach(r=>{ if(r.nombre) byId[slug(r.nombre)]=r.nombre; });
    ADM.lists.catPar={}; c.rows.forEach(r=>{ if(r.nombre&&r.padre&&byId[slug(r.padre)]) ADM.lists.catPar[slug(r.nombre)]=byId[slug(r.padre)]; });
    pg=g.rows.map(r=>({id:slug(r.slug||r.titulo),t:r.titulo,padre:slug(r.padre||"")}));
  }catch(e){}
  ADM.lists.pages=pg;
  ADM.lists.brands=uniqNames([...mb,...ADM.rows.map(r=>r.marca)]);
  ADM.lists.cats=uniqNames([...mc,...ADM.rows.map(r=>r.categoria)]);
}
async function admLoad(){
  ADM.loading=true; admRender();
  try{
    if(ADM.tab==="inicio") await admLoadStats();
    else if(ADM.tab==="estadisticas") ADM.st=await admApi("stats",{days:ADM.stDays||30});
    else if(ADM.tab==="asistente"){
      const [r,st]=await Promise.all([admApi("read",{tab:CONFIG.TABS.config}),admApi("aiStatus",{})]);
      ADM.cfg={}; r.rows.forEach(x=>{ if(x.clave) ADM.cfg[slug(x.clave).replace(/-/g,"_")]=x.valor||""; });
      ADM.ai={hasKey:!!st.hasKey,model:st.model||""};
    }
    else if(["tienda","stack","principal","guia"].includes(ADM.tab)){ const r=await admApi("read",{tab:CONFIG.TABS.config}); ADM.cfg={}; r.rows.forEach(x=>{ if(x.clave) ADM.cfg[slug(x.clave).replace(/-/g,"_")]=x.valor||""; }); if(ADM.tab==="stack") admGoalsLoad(); if(ADM.tab==="guia") admGuideLoad(); }
    else{
      // en Marcas también se leen los productos, para mostrar cuántos tiene cada marca
      const [r,pp]=await Promise.all([admApi("read",{tab:CONFIG.TABS[SCHEMA[ADM.tab].tab]}),ADM.tab==="marcas"?admApi("read",{tab:CONFIG.TABS.productos}):null]);
      ADM.rows=r.rows;
      if(pp){ ADM.pcount={}; pp.rows.forEach(x=>{ const k=slug(x.marca); if(k) ADM.pcount[k]=(ADM.pcount[k]||0)+1; }); }
      if(ADM.tab==="productos") await admLoadLists();
    }
  }catch(e){ ADM.err=e.message; }
  ADM.loading=false; admRender();
}

function admRender(){
  updateAdmBtn();
  const root=$("#admin"); if(!root) return;
  root.innerHTML = !CONFIG.ADMIN_API ? admSetup() : (!ADM.token ? admLogin() : admPanel());
  if(ADM.focusNew && ADM.edit && !ADM.loading){
    const nf=root.querySelector("#admForm [name=nombre],#admForm [name=titulo]"); if(nf){ nf.focus({preventScroll:false}); }
    ADM.focusNew=false;
  }
}

function admSetup(){
  return `<div class="adm-login"><h1>Administrador</h1><p class="muted">Para entrar al panel falta conectar tu servidor de Google: pegá la dirección que termina en /exec dentro de config.js (paso 2 de la guía) y recargá la página.</p><p class="muted">Para probar el panel ahora mismo, abrí el archivo nutrigoww-PRUEBA-con-panel.html.</p></div>`;
}
function admLogin(){
  return `<div class="adm-login"><h1>Administrador</h1><p class="muted">Ingresá con tu usuario y contraseña.</p>
  ${ADM.err?`<p class="notice">${esc(ADM.err)}</p>`:""}
  <form id="admLogin"><label class="f">Usuario<input name="u" type="text" autocomplete="username" required></label>
  <label class="f">Contraseña<input name="p" type="password" autocomplete="current-password" required></label>
  <button class="btn" type="submit">Entrar</button></form></div>`;
}
function admPanel(){
  const tabs=Object.keys(SCHEMA).map(k=>`<button type="button" class="chip ${k===ADM.tab?"on":""}" data-act="tab" data-k="${k}">${SCHEMA[k].label}</button>`).join("");
  let body;
  if(ADM.loading) body=`<div class="load" style="padding:48px 0">Cargando…</div>`;
  else if(ADM.tab==="inicio") body=admHome();
  else if(ADM.tab==="estadisticas") body=admStats();
  else if(ADM.tab==="asistente") body=admAI()+`<div style="margin-top:40px">${admForm(SCHEMA.asistente.fields,{...CONFIG.DEFAULTS,...ADM.cfg},"admCfg","Cómo se presenta en la tienda")}</div>`;
  else if(ADM.tab==="stack") body=admStack();
  else if(ADM.tab==="guia") body=admGuide();
  else if(ADM.tab==="principal") body=admForm(SCHEMA.principal.fields,{...CONFIG.DEFAULTS,...ADM.cfg},"admCfg","Tu página principal");
  else if(ADM.tab==="tienda") body=admForm(SCHEMA.tienda.fields,{...CONFIG.DEFAULTS,...ADM.cfg},"admCfg","Ajustes de la tienda");
  else if(ADM.imp) body=admImport();
  else if(ADM.edit) body=admForm(SCHEMA[ADM.tab].fields,ADM.edit.data,"admForm",`${ADM.edit.row?"Editar":SCHEMA[ADM.tab].nw} ${SCHEMA[ADM.tab].one}`,ADM.tab==="productos"&&!ADM.edit.row);
  else body=admList();
  return `<div class="adm-top"><div><h1>Administrador</h1><span class="muted">Los cambios se ven en la tienda al instante.</span></div>
    <div class="r"><a class="btn out sm" href="#/">Ver la tienda</a><button type="button" class="btn out sm" data-act="out">Salir</button></div></div>
    <div class="chips">${tabs}</div>
    ${ADM.msg?`<p class="ok">${esc(ADM.msg)}${ADM.link?` <a href="${esc(ADM.link)}" style="border-bottom:1px solid;font-weight:600">Verlo en la tienda</a>`:""}</p>`:""}${ADM.err?`<p class="notice" style="margin:0 0 18px">${esc(ADM.err)}</p>`:""}
    ${body}`;
}

/* ---------- Estadísticas ---------- */
const pname=id=>{ const p=findProd(id); return p?p.nombre:String(id||"").replace(/-/g," ").replace(/^./,c=>c.toUpperCase()); };
const nf=n=>new Intl.NumberFormat("es-AR").format(n||0);
function admChart(series){
  const W=760,H=220,pl=36,pr=8,pt=12,pb=26, n=series.length;
  const max=Math.max(1,...series.map(x=>x.v)), step=(W-pl-pr)/n, bw=Math.max(2,Math.min(28,step-2));
  const ticks=max<=4?[...Array(max+1).keys()]:[0,Math.round(max/2),max];
  const y=v=>pt+(H-pt-pb)*(1-v/max);
  const fmtD=d=>d.slice(8,10)+"/"+d.slice(5,7);
  const lbl=new Set([0,Math.floor((n-1)/2),n-1]);
  let g=ticks.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}" class="cg"/><text x="${pl-8}" y="${y(t)+4}" text-anchor="end" class="ct">${nf(t)}</text>`).join("");
  g+=series.map((x,i)=>{
    const cx=pl+i*step+step/2, h=Math.max(0,(H-pt-pb)*(x.v/max)), top=H-pb-h, r=Math.min(4,bw/2,h);
    const path=h>0?`M${cx-bw/2},${H-pb} V${top+r} Q${cx-bw/2},${top} ${cx-bw/2+r},${top} H${cx+bw/2-r} Q${cx+bw/2},${top} ${cx+bw/2},${top+r} V${H-pb} Z`:"";
    return `<g class="cb" tabindex="0" data-tip="${fmtD(x.d)}: ${nf(x.v)} visita${x.v===1?"":"s"}, ${nf(x.ck)} pedido${x.ck===1?"":"s"}"><rect x="${pl+i*step}" y="${pt}" width="${step}" height="${H-pt-pb}" class="chit"/>${path?`<path d="${path}" class="cbar"/>`:""}${lbl.has(i)?`<text x="${cx}" y="${H-8}" text-anchor="middle" class="ct">${fmtD(x.d)}</text>`:""}</g>`;
  }).join("");
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Visitas por día, últimos ${n} días">${g}</svg><div class="ctip" hidden></div></div>
  <details class="ctab"><summary>Ver como tabla</summary><table><thead><tr><th>Día</th><th>Visitas</th><th>Visitantes</th><th>Pedidos</th></tr></thead><tbody>${series.slice().reverse().map(x=>`<tr><td>${fmtD(x.d)}</td><td>${nf(x.v)}</td><td>${nf(x.u)}</td><td>${nf(x.ck)}</td></tr>`).join("")}</tbody></table></details>`;
}
function admTop(title,rows,unit,isQ){
  return `<div class="topl"><h4>${title}</h4>${rows.length?`<ol>${rows.map(([k,v])=>`<li><span>${esc(isQ?k:pname(k))}</span><b>${nf(v)}${unit?` <small>${unit}</small>`:""}</b></li>`).join("")}</ol>`:`<p class="muted">Todavía no hay datos.</p>`}</div>`;
}
function admStats(){
  const s=ADM.st; if(!s) return "";
  const t=s.totals, conv=t.u?Math.round(t.ck/t.u*1000)/10:0;
  const tile=(n,l)=>`<div class="sc"><b>${n}</b><span>${l}</span></div>`;
  const range=[7,30,90].map(d=>`<button type="button" class="chip ${ADM.stDays===d?"on":""}" data-act="strange" data-k="${d}">${d} días</button>`).join("");
  const empty=!t.v&&!t.ck&&!(t.pv||0);
  return `<div class="adm-bar"><div class="chips">${range}</div><button type="button" class="btn out sm" data-act="strefresh">Actualizar</button></div>
  ${empty?`<p class="ok">Las estadísticas empiezan a sumarse cuando la tienda esté publicada y reciba visitas. Tus propias visitas como administrador no se cuentan.</p>`:""}
  <div class="stats">${tile(nf(t.v),"Visitas")}${tile(nf(t.u),"Visitantes")}${tile(nf(t.ck),"Pedidos por WhatsApp")}${tile(money(t.mo),"Monto pedido")}</div>
  <div class="stats" style="margin-top:16px">${tile(nf(t.pv||0),"Productos vistos")}${tile(nf(t.ca||0),"Agregados al carrito")}${tile(conv+"%","Conversión")}${tile(nf(t.ai),"Consultas al asistente")}</div>
  <h3 class="adm-h2">Visitas por día</h3>${admChart(s.series)}
  <div class="tops">${admTop("Más vistos",s.top.vistos,"")}${admTop("Más agregados al carrito",s.top.carrito,"u.")}${admTop("Más pedidos",s.top.pedidos,"u.")}${admTop("Lo que más buscan",s.top.busquedas,"",true)}</div>
  <p class="muted" style="margin-top:28px;max-width:70ch">Un pedido se cuenta cuando el cliente toca «Comprar» y se abre WhatsApp con el detalle. La conversión es pedidos sobre visitantes. Las visitas que hacés mientras estás dentro del panel no se cuentan.</p>`;
}
document.addEventListener("mouseover",e=>{
  const g=e.target.closest&&e.target.closest(".chart .cb"); const box=e.target.closest&&e.target.closest(".chart"); if(!box) return;
  const tip=box.querySelector(".ctip"); if(!g){ tip.hidden=true; return; }
  const r=g.getBoundingClientRect(), br=box.getBoundingClientRect();
  tip.textContent=g.dataset.tip; tip.hidden=false;
  const half=tip.offsetWidth/2+4;
  tip.style.left=Math.min(Math.max(r.left-br.left+r.width/2,half),br.width-half)+"px";
});
document.addEventListener("focusin",e=>{ const g=e.target.closest&&e.target.closest(".chart .cb"); if(g) g.dispatchEvent(new MouseEvent("mouseover",{bubbles:true})); });
document.addEventListener("mouseout",e=>{ const box=e.target.closest&&e.target.closest(".chart"); if(box&&!box.contains(e.relatedTarget)) box.querySelector(".ctip").hidden=true; });
document.addEventListener("focusout",e=>{ const box=e.target.closest&&e.target.closest(".chart"); if(box&&!box.contains(e.relatedTarget)) box.querySelector(".ctip").hidden=true; });

/* ---------- Asistente (clave de IA) ---------- */
function admAI(){
  const a=ADM.ai||{hasKey:false,model:""};
  return `<div class="aistat ${a.hasKey?"on":""}"><span class="dot">${a.hasKey?"✓":""}</span><div><strong>${a.hasKey?"IA conectada":"Modo básico"}</strong><small>${a.hasKey?`El asistente responde con inteligencia artificial usando tu catálogo${a.model?` (modelo ${esc(a.model)})`:""}.`:"El asistente recomienda productos por palabras clave. Para que responda cualquier consulta con IA, cargá una clave gratuita de Gemini."}</small></div></div>
  <form id="admAI" class="fgrid" style="margin-top:16px" autocomplete="off">
    <h3 class="fh">${a.hasKey?"Cambiar la clave de IA":"Conectar la IA (gratis)"}</h3>
    <ol class="wide muted" style="margin:0;padding-left:20px"><li>Entrá a <b>aistudio.google.com/apikey</b> con tu Gmail.</li><li>Tocá <b>Create API key</b> y copiala.</li><li>Pegala acá y tocá «Guardar y probar».</li></ol>
    <label class="f wide">Clave de Gemini<input name="key" type="password" placeholder="${a.hasKey?"Ya hay una clave guardada. Pegá otra para cambiarla.":"Pegá tu clave acá"}" autocomplete="off" spellcheck="false"><small>Queda guardada en tu servidor de Google, nunca en la página.</small></label>
    <div class="adm-acts wide" style="margin-top:0"><button class="btn" type="submit">Guardar y probar</button>${a.hasKey?`<button type="button" class="btn out" data-act="aikeyrm">Quitar la clave</button>`:""}</div>
  </form>`;
}

/* ---------- Inicio: resumen y primeros pasos ---------- */
function admHome(){
  const s=ADM.stats; if(!s) return "";
  const items=[
    {ok:s.wa,t:"Configurá tu WhatsApp",d:"Es el número al que llegan los pedidos.",b:"Ir a Tienda",act:"tab",k:"tienda"},
    {ok:s.prods>0,t:"Cargá tu primer producto",d:s.prods?`Ya tenés ${s.prods}.`:"Con nombre, precio y foto alcanza para empezar.",b:"Agregar producto",act:"newprod"},
    {ok:s.prods>0&&s.foto>=s.prods,t:"Poné foto a todos tus productos",d:s.prods?`${s.foto} de ${s.prods} tienen foto.`:"Se cargan con el botón «Subir foto».",b:"Ver productos",act:"tab",k:"productos"},
    {ok:s.pay,t:"Elegí tus métodos de pago",d:"Se muestran en el pie de la página, en cada producto y en el carrito.",b:"Ir a Tienda",act:"tab",k:"tienda"}
  ];
  const done=items.filter(i=>i.ok).length;
  const stat=(n,l)=>`<div class="sc"><b>${n}</b><span>${l}</span></div>`;
  const notes=[s.agot?`${s.agot} agotado${s.agot===1?"":"s"}`:"",s.oculto?`${s.oculto} oculto${s.oculto===1?"":"s"}`:""].filter(Boolean).join(", ");
  return `<div class="stats">${stat(s.prods,"Productos")}${stat(s.marcas,"Marcas")}${stat(s.cats,"Categorías")}${stat(s.pages,"Páginas")}</div>
  ${notes?`<p class="muted" style="margin:14px 0 0">${notes}</p>`:""}
  <div class="adm-tools" style="margin-top:18px;flex-wrap:wrap"><button type="button" class="btn out sm" data-act="tab" data-k="principal">Elegir qué se ve en la página principal</button><button type="button" class="btn out sm" data-act="tab" data-k="guia">Escribir la guía de suplementos</button></div>
  <h3 class="adm-h2">Primeros pasos <span class="muted">${done} de ${items.length}</span></h3>
  <div class="check">${items.map(i=>`<div class="ck ${i.ok?"done":""}"><span class="dot">${i.ok?"✓":""}</span><div><strong>${i.t}</strong><small>${i.d}</small></div>${i.ok?"":`<button type="button" class="btn out sm" data-act="${i.act}"${i.k?` data-k="${i.k}"`:""}>${i.b}</button>`}</div>`).join("")}</div>
  ${done===items.length?`<p class="ok" style="margin-top:14px">Tu tienda está lista. Todo lo que cargues se ve al instante.</p>`:""}
  <h3 class="adm-h2">Atajos</h3>
  <div class="acts3"><button type="button" class="btn sm" data-act="newprod">Agregar producto</button><a class="btn out sm" href="#/">Ver la tienda</a><button type="button" class="btn out sm" data-act="copylink">Copiar link de la tienda</button><button type="button" class="btn out sm" data-act="export">Descargar copia de los productos</button></div>
  <h3 class="adm-h2">Cómo usar el panel</h3>
  <ul class="tips">
    <li>Para cambiar un <b>precio</b>, escribilo directo en la lista de productos.</li>
    <li>Tocá <b>Agotado</b> o <b>Visible</b> en la lista para cambiarlo sin abrir el producto.</li>
    <li><b>Duplicar</b> sirve para armar variantes rápido: otro tamaño u otro sabor.</li>
    <li><b>Guardar y agregar otro</b> conserva la marca y la categoría para cargar varios seguidos.</li>
    <li>Las marcas y categorías nuevas se crean solas cuando las escribís en un producto.</li>
    <li>En cada producto podés elegir dentro de qué páginas o subpáginas se muestra, además de la tienda.</li>
  </ul>
  <h3 class="adm-h2" id="fotos">Cómo poner fotos a tus productos</h3>
  ${imgHowTo()}
  ${s.sheetUrl?`<h3 class="adm-h2">Tus datos</h3><p class="muted" style="max-width:62ch">Todo lo que cargás se guarda solo en una hoja de tu Google Drive. No necesitás abrirla ni tocarla, pero podés verla o hacerle una copia desde acá: <a href="${esc(s.sheetUrl)}" target="_blank" rel="noopener" style="border-bottom:1px solid;color:var(--ink)">abrir la hoja de datos</a>.</p>`:""}`;
}

/* ---------- ayuda: cómo poner fotos ---------- */
function imgHowTo(){
  return `<div class="howto">
  <p class="howto-t">Opción 1: subir la foto desde tu compu o tu celular <span class="muted">(la más fácil)</span></p>
  <ol class="steps">
    <li>Andá a <b>Productos</b> y tocá <b>Editar</b> en el producto, o <b>Agregar producto</b> si es nuevo.</li>
    <li>En el campo <b>Foto</b>, tocá <b>Subir foto</b> y elegí la imagen. En el celular podés sacarla en el momento con la cámara.</li>
    <li>Esperá el mensaje <b>«Foto subida»</b>: vas a ver la foto en el cuadrito de la derecha.</li>
    <li>Tocá <b>Guardar</b>. Listo: la foto ya se ve en la tienda.</li>
  </ol>
  <p class="howto-t">Opción 2: usar una foto que ya tenés en Google Drive</p>
  <ol class="steps">
    <li>En Drive, hacé clic derecho en la foto, <b>Compartir</b>, y en «Acceso general» elegí <b>Cualquier persona con el enlace</b>.</li>
    <li>Tocá <b>Copiar vínculo</b>.</li>
    <li>En el producto, pegá el link en el campo <b>Foto</b> y tocá <b>Guardar</b>.</li>
  </ol>
  <ul class="tips">
    <li>Para que todas las fotos se vean parejas, usá fotos <b>verticales o cuadradas</b>, con el producto centrado y fondo liso.</li>
    <li>Sirven JPG, PNG o WebP. Las fotos grandes se achican solas al subirlas, no hace falta editarlas.</li>
    <li>Para cambiar una foto, subí la nueva encima. Para sacarla, tocá <b>Quitar</b> y después <b>Guardar</b>.</li>
    <li>Si el cuadrito dice «No se pudo cargar», la foto de Drive no está compartida con «Cualquier persona con el enlace».</li>
    <li>Igual se cargan el <b>logo</b> de cada marca (pestaña Marcas), la foto de cada página y la foto del banner (pestaña Tienda).</li>
  </ul></div>`;
}

/* ---------- listas ---------- */
function admFiltered(){
  const q=ADM.q.trim().toLowerCase(), isP=ADM.tab==="productos";
  return ADM.rows.filter(r=>{
    if(isP&&ADM.flt==="agotados"&&!yes(r.agotado)) return false;
    if(isP&&ADM.flt==="ocultos"&&!no(r.activo)) return false;
    if(isP&&ADM.flt==="ofertas"&&!enOferta(r)) return false;
    if(isP&&ADM.brandF&&slug(r.marca)!==slug(ADM.brandF)) return false;
    return !q||((r.nombre||r.titulo||"")+" "+(r.marca||"")+" "+(r.categoria||"")).toLowerCase().includes(q);
  });
}
function admCell(k,v,row){
  if(k==="padre"){ if(!v) return `<span class="off">—</span>`; const m=ADM.rows.find(x=>slug(x.slug||x.titulo||x.nombre)===slug(v)); return esc(m?(m.titulo||m.nombre):v); }
  // Marcas: el nombre y la cantidad de productos abren los productos de esa marca
  if(ADM.tab==="marcas"&&(k==="nombre"||k==="_prods")){
    const r=ADM.rows.find(x=>x._row===row)||{}, n=(ADM.pcount||{})[slug(r.nombre)]||0;
    return `<button type="button" class="${k==="nombre"?"lnk":"tg"}" data-act="brandp" data-k="${esc(r.nombre||"")}">${k==="nombre"?esc(r.nombre||""):`${n} producto${n===1?"":"s"} ›`}</button>`;
  }
  if(TOGGLES[k]){
    const r=k==="oferta"?ADM.rows.find(x=>x._row===row):null;
    const on=k==="agotado"?yes(v):k==="oferta"?!!(r&&enOferta(r)):!no(v);
    const cls=k==="agotado"||k==="oferta"?(on?"sale":""):(on?"":"off");
    const al=TOGGLES[k].l?`${TOGGLES[k].l}: ${on?"sí":"no"}. Tocá para cambiar`:`${TOGGLES[k].on} o ${TOGGLES[k].off}: tocá para cambiar`;
    return `<button type="button" class="tg ${cls}" data-act="tgl" data-k="${k}" data-row="${row}" aria-label="${esc(al)}">${on?TOGGLES[k].on:TOGGLES[k].off}</button>`;
  }
  if(k==="precio") return v?esc(money(num(v))):"";
  return esc(v);
}
function admTable(){
  const sc=SCHEMA[ADM.tab], rows=admFiltered();
  if(!ADM.rows.length) return `<div class="empty">Todavía no hay ${sc.many}. Tocá «Agregar ${sc.one}».</div>`;
  if(!rows.length) return `<div class="empty">No hay ${sc.many} que coincidan con la búsqueda.</div>`;
  const isP=ADM.tab==="productos";
  return `<p class="crumbs" style="margin:0 0 12px">${rows.length} ${rows.length===1?sc.one:sc.many}</p>
  <div class="tw"><table class="adm-t"><thead><tr>${sc.cols.map(c=>`<th>${c[1]}</th>`).join("")}<th></th></tr></thead><tbody>
  ${rows.map(r=>`<tr>${sc.cols.map(c=>`<td data-l="${esc(c[1])}">${(isP&&c[0]==="precio")?`<span class="pr">$<input class="pin" type="text" inputmode="decimal" value="${esc(r.precio||"")}" data-pin="${r._row}" aria-label="Precio de ${esc(r.nombre||"")}"></span>`:admCell(c[0],r[c[0]]||"",r._row)}</td>`).join("")}<td class="a">${
    ADM.confirm===r._row
      ? `¿Eliminar? <button type="button" class="d" data-act="delyes" data-row="${r._row}">Sí</button><button type="button" data-act="delno">No</button>`
      : `<button type="button" data-act="edit" data-row="${r._row}">Editar</button>${isP?`<button type="button" data-act="dup" data-row="${r._row}">Duplicar</button>`:""}<button type="button" class="d" data-act="del" data-row="${r._row}">Eliminar</button>`
  }</td></tr>`).join("")}</tbody></table></div>`;
}
function admList(){
  const sc=SCHEMA[ADM.tab], isP=ADM.tab==="productos";
  const flt=isP?`<div class="chips">${[["todos","Todos"],["ofertas","En oferta"],["agotados","Agotados"],["ocultos","Ocultos"]].map(([k,l])=>`<button type="button" class="chip ${ADM.flt===k?"on":""}" data-act="flt" data-k="${k}">${l}</button>`).join("")}</div>`:"";
  // productos de una marca (se llega tocando la marca en la pestaña Marcas, o eligiéndola en la lista)
  const bsel=isP?`<select id="admBrand" class="admsel" aria-label="Ver los productos de una marca"><option value="">Todas las marcas</option>${(ADM.lists.brands||[]).map(b=>`<option value="${esc(b)}" ${slug(b)===slug(ADM.brandF)?"selected":""}>${esc(b)}</option>`).join("")}</select>`:"";
  const bhead=isP&&ADM.brandF?`<div class="adm-bh"><button type="button" class="btn out sm" data-act="brandback">‹ Marcas</button><h2 class="adm-h">${esc(ADM.brandF)}</h2></div>`:"";
  return `${bhead}${isP&&!ADM.brandF?`<details class="howto-box"><summary>¿Cómo le pongo foto a un producto?</summary>${imgHowTo()}</details>`:""}<div class="adm-bar"><div class="adm-tools"><input id="admQ" class="admq" type="search" placeholder="Buscar ${sc.many}…" value="${esc(ADM.q)}" aria-label="Buscar ${sc.many}">${bsel}${flt}</div><div class="adm-btns"><button type="button" class="btn out sm" data-act="impopen">Importar lista</button><button type="button" class="btn sm" data-act="new">Agregar ${sc.one}</button></div></div><div id="admTable">${admTable()}</div>`;
}

/* ---------- importar una lista copiada de una planilla (Excel o Google Sheets) ----------
   Se pega con la fila de títulos arriba. Cada fila se guarda como si se cargara a mano, una por una
   (así el orden queda igual que en la lista). Lo que ya está cargado (mismo nombre, marca y presentación)
   se saltea, así que se puede volver a pegar la misma lista sin repetir nada. Los productos sin precio
   quedan ocultos hasta que se lo pongas. */
const hk=s=>slug(s).replace(/-/g,"_");
const IMP_ALIAS={producto:"nombre",foto:"imagen",link_de_la_foto:"imagen",mas_fotos:"fotos",loop:"fotos_loop",visible:"activo",mostrar:"activo",oferta:"oferta",tipo:"tipo",
  sabor:"sabores",subcategoria_de:"padre",categoria_madre:"padre",madre:"padre",direccion:"slug",texto_debajo_del_logo:"leyenda"};
function impFields(){ return SCHEMA[ADM.tab].fields.filter(f=>f.t!=="h"); }
function impMap(fields){
  const m={};
  fields.forEach(f=>{ m[hk(f.k)]=f; m[hk(f.l)]=f; m[hk(f.l.replace(/\(.*?\)|[*¿?]/g,""))]=f; });
  Object.entries(IMP_ALIAS).forEach(([a,k])=>{ const f=fields.find(x=>x.k===k); if(f&&!m[a]) m[a]=f; });
  return m;
}
function impParse(text){
  text=String(text||"").replace(/^\ufeff/,"").replace(/\r\n?/g,"\n");
  const first=text.split("\n").find(l=>l.trim())||"";
  const d=first.includes("\t")?"\t":(first.split(";").length>first.split(",").length?";":",");
  const rows=[]; let row=[], cur="", q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ cur+='"'; i++; } else q=false; } else cur+=c; continue; }
    if(c==='"'&&cur.trim()===""){ q=true; cur=""; continue; }
    if(c===d){ row.push(cur); cur=""; continue; }
    if(c==="\n"){ row.push(cur); rows.push(row); row=[]; cur=""; continue; }
    cur+=c;
  }
  if(cur!==""||row.length){ row.push(cur); rows.push(row); }
  return rows.map(r=>r.map(x=>x.trim())).filter(r=>r.some(x=>x!==""));
}
const impBool=v=>{ const s=slug(v); return /^(si|s|x|1|true|verdadero|yes)$/.test(s)?"SI":/^(no|n|0|false|falso)$/.test(s)?"NO":null; };
const impKey=(tab,r)=>tab==="productos"?[r.nombre,r.marca,r.presentacion].map(slug).join("|"):slug(tab==="paginas"?(r.slug||r.titulo):r.nombre);
function impCheck(text){
  const fields=impFields(), isP=ADM.tab==="productos", rows=impParse(text);
  const nameF=fields.find(f=>f.k==="nombre"||f.k==="titulo");
  if(rows.length<2) return {err:"Pegá la lista con la fila de títulos arriba y al menos una fila abajo."};
  const map=impMap(fields), head=rows[0].map(h=>map[hk(h)]||map[hk(h.replace(/\(.*?\)|[*¿?]/g,""))]||null);
  if(!head.some(f=>f===nameF)) return {err:`Falta la columna «${nameF.l}» en la fila de títulos (la primera fila de la lista).`};
  const ignored=rows[0].filter((h,i)=>h&&!head[i]);
  const have=new Set(ADM.rows.map(r=>impKey(ADM.tab,r)));
  const items=[], skipped=[], bad=[];
  rows.slice(1).forEach((r,ix)=>{
    const d={}; let err="";
    head.forEach((f,i)=>{
      if(!f||err) return;
      let v=String(r[i]==null?"":r[i]).trim(); if(v==="") return;
      if(f.t==="bool"){ const b=impBool(v); if(b===null) err=`en «${f.l}» va SI o NO`; else d[f.k]=b; return; }
      if(f.t==="lines") v=v.split(/\||\n/).map(x=>x.trim()).filter(Boolean).join("|");
      if(f.num){ const n=admNum(v); if(n===null){ err=`en «${f.l}» va solo el número`; return; } v=n; }
      if(f.t==="tipo"){ const s=slug(v), t=TIPO[s]?s:(TIPOS.find(x=>slug(x.nombre)===s)||{}).id; if(t) v=t; }
      d[f.k]=v;
    });
    if(!d[nameF.k]) return;   // fila sin nombre: no se carga
    if(err){ bad.push(`Fila ${ix+2} (${d[nameF.k]}): ${err}.`); return; }
    if(isP){ if(d.marca) d.marca=canon(d.marca,ADM.lists.brands); if(d.categoria) d.categoria=canon(d.categoria,ADM.lists.cats); }
    if(!d.activo) d.activo=isP&&!d.precio?"NO":"SI";
    const k=impKey(ADM.tab,d); if(have.has(k)){ skipped.push(d[nameF.k]); return; }
    have.add(k); items.push(d);
  });
  return {items,skipped,bad,ignored};
}
const impCount=(list,k)=>{ const m=new Map(); list.forEach(d=>{ const v=String(d[k]||"").trim()||"(sin "+k+")"; m.set(v,(m.get(v)||0)+1); }); return [...m].map(([v,n])=>`${esc(v)} <b>${n}</b>`).join(" · "); };
function admImport(){
  const I=ADM.imp, sc=SCHEMA[ADM.tab], isP=ADM.tab==="productos", n=(I.items||[]).length;
  const cols=impFields().filter(f=>f.t!=="pages").map(f=>f.k==="padre"?(ADM.tab==="paginas"?"Subpágina de":"Subcategoría de"):f.k==="tipo"?"Tipo":f.k==="categoria"?"Categoría":f.k==="imagen"?"Foto":f.k==="fotos_loop"?"Loop":f.l.replace(/\s*\(.*?\)/g,"")).join(", ");
  if(I.step==="paste") return `<form id="admImp" novalidate><h2 class="adm-h">Importar ${sc.many}</h2>
    <p class="muted" style="margin:-6px 0 16px">Copiá las filas de una planilla (Excel o Google Sheets) con la fila de títulos arriba y pegalas acá. Columnas que entiende: ${esc(cols)}.${isP?" Los productos sin precio quedan ocultos hasta que se lo pongas.":""}</p>
    ${I.err?`<p class="notice" style="margin:0 0 16px">${esc(I.err)}</p>`:""}
    <label class="f">Tu lista<textarea name="txt" class="imptxt" spellcheck="false" placeholder="${isP?"Nombre&#9;Marca&#9;Categoría&#10;Whey Protein 2 lb&#9;Star Nutrition&#9;Proteínas":"Nombre&#9;Orden"}">${esc(I.text||"")}</textarea></label>
    <div class="adm-acts"><button class="btn" type="submit">Revisar la lista</button><button type="button" class="btn out" data-act="impclose">Cancelar</button></div></form>`;
  if(I.step==="check"){
    const hid=isP?I.items.filter(d=>no(d.activo)).length:0;
    const newB=isP?uniqNames(I.items.map(d=>d.marca)).filter(b=>b&&!ADM.lists.brands.some(x=>slug(x)===slug(b))):[];
    const newC=isP?uniqNames(I.items.map(d=>d.categoria)).filter(c=>c&&!ADM.lists.cats.some(x=>slug(x)===slug(c))):[];
    return `<div class="imp"><h2 class="adm-h">Revisá antes de cargar</h2>
      <p class="imptot">${n?`Se van a cargar <b>${n}</b> ${n===1?sc.one:sc.many}.`:`No hay ${sc.many} ${isP?"nuevos":"nuevas"} para cargar.`}</p>
      ${isP&&n?`<p class="impl"><span>Por marca</span>${impCount(I.items,"marca")}</p><p class="impl"><span>Por categoría</span>${impCount(I.items,"categoria")}</p>`:""}
      ${hid?`<p class="impn">${hid} ${hid===1?"queda oculto":"quedan ocultos"} porque no tienen precio: cuando se lo pongas, tocá «Oculto» en la lista para que aparezcan en la tienda.</p>`:""}
      ${newB.length?`<p class="impn">Marcas que no están en la pestaña Marcas: ${esc(newB.join(", "))}. Se ven en la tienda igual, sin logo.</p>`:""}
      ${newC.length?`<p class="impn">Categorías nuevas: ${esc(newC.join(", "))}.</p>`:""}
      ${I.skipped.length?`<p class="impn">${I.skipped.length} ya ${I.skipped.length===1?"estaba":"estaban"} ${isP?"cargado":"cargada"}${I.skipped.length===1?"":"s"} y no se ${I.skipped.length===1?"repite":"repiten"}.</p>`:""}
      ${I.ignored.length?`<p class="impn">Columnas que no se usan: ${esc(I.ignored.join(", "))}.</p>`:""}
      ${I.bad.length?`<div class="notice" style="margin:0 0 16px"><b>Estas filas no se van a cargar:</b><br>${I.bad.map(esc).join("<br>")}</div>`:""}
      <div class="adm-acts">${n?`<button type="button" class="btn" data-act="impgo">Cargar ${n} ${n===1?sc.one:sc.many}</button>`:""}<button type="button" class="btn out" data-act="impback">Volver</button></div></div>`;
  }
  const pct=n?Math.round(I.i/n*100):100, run=I.step==="run", cur=run&&I.items[I.i];
  return `<div class="imp"><h2 class="adm-h">${run?`Cargando ${sc.many}…`:I.ok===n?"¡Listo!":"Carga terminada"}</h2>
    <div class="impbar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${I.i}"><i style="width:${pct}%"></i></div>
    <p class="imptot">${run?`Van <b>${I.ok}</b> de ${n}${cur?` · ahora: ${esc(cur.nombre||cur.titulo||"")}`:""}`:`Se ${I.ok===1?"cargó":"cargaron"} <b>${I.ok}</b> de ${n}.`}</p>
    ${run?`<p class="impn">Dejá esta pestaña abierta hasta que termine (tarda un par de segundos por cada uno).</p>`:""}
    ${I.err?`<p class="notice" style="margin:0 0 16px">${esc(I.err)}</p>`:""}
    ${!run&&I.fail.length?`<div class="notice" style="margin:0 0 16px"><b>No se ${I.fail.length===1?"pudo":"pudieron"} cargar ${I.fail.length}:</b><br>${I.fail.map(x=>esc((x.d.nombre||x.d.titulo)+" ("+x.err+")")).join("<br>")}</div>`:""}
    <div class="adm-acts">${run?`<button type="button" class="btn out" data-act="impstop">Detener</button>`:`${I.fail.length?`<button type="button" class="btn" data-act="impretry">Reintentar los que fallaron</button>`:""}<button type="button" class="btn ${I.fail.length?"out":""}" data-act="impclose">Ver la lista</button>`}</div></div>`;
}
async function impRun(){
  const I=ADM.imp, tab=admTab(); I.step="run"; I.stop=false; I.err=""; admRender();
  while(I.i<I.items.length&&!I.stop){
    const d=I.items[I.i]; let ok=false, last="";
    for(let t=0;t<3&&!ok;t++){
      try{ const res=await admApi("save",{tab,row:null,data:d}); admLocal(null,d,res); ok=true; }
      catch(e){
        last=e.message;
        if(!ADM.token){ I.stop=true; I.err="Se cerró la sesión. Volvé a entrar, abrí «Importar lista» y pegá la misma lista: los que ya se cargaron no se repiten."; break; }
        await new Promise(r=>setTimeout(r,1500*(t+1)));
      }
    }
    if(!ok&&I.stop) break;
    if(ok){ I.ok++; ADM.dirty=true; } else I.fail.push({d,err:last});
    I.i++; admRender();
  }
  if(I.stop&&!I.err&&I.i<I.items.length) I.err=`Detuviste la carga: faltan ${I.items.length-I.i}. Si pegás la misma lista otra vez, se cargan solo los que faltan.`;
  I.step="done"; admRender();
}
window.addEventListener("beforeunload",e=>{ if(ADM.imp&&ADM.imp.step==="run"){ e.preventDefault(); e.returnValue=""; } });

/* ---------- formularios ---------- */
// (de 900 px, como en la tienda: más chica, Google le saca la transparencia)
const prevTag=u=>`<img src="${esc(img(u,PW))}" alt="" referrerpolicy="no-referrer" onerror="admImgErr(this)">`;
window.admImgErr=i=>{
  if(tryAlt(i)) return;
  i.parentNode.innerHTML='<span class="pe">No se pudo cargar. ¿Está compartida con «Cualquier persona con el enlace»?</span>';
};
function admNum(v){
  v=String(v==null?"":v).trim();
  if(!/^\$?\s*\d[\d.,]*$/.test(v)) return null;
  const n=num(v); return isFinite(n)?String(n):null;
}
const moneyHint=v=>{ const n=admNum(v); return (!v||n===null)?"":"Se verá como "+money(+n); };
const PAY_PRESETS=["Efectivo","Transferencia bancaria","Mercado Pago","Tarjeta de débito","Tarjeta de crédito","Cuenta DNI","Ualá","Criptomonedas"];
function admField(f,val,data){
  val=val==null?"":String(val);
  if(val===""&&f.dv) val=String(CONFIG.DEFAULTS[f.k]||"");   // muestra el valor que usa la tienda cuando la clave todavía no está en Config
  if(f.t==="h") return `<h3 class="fh">${esc(f.l)}</h3>`;
  const hint=f.hint?`<small>${esc(f.hint)}</small>`:"";
  const lab=esc(f.l)+(f.req?" *":"");
  if(f.t==="bool"){
    const on=val===""?!!f.def:yes(val);
    const box=`<label class="chk"><input type="checkbox" name="${f.k}" ${on?"checked":""}> ${esc(f.l)}</label>`;
    // «Pasar las fotos solas»: solo tiene sentido con más de una foto (loopVis lo muestra u oculta)
    if(f.k==="fotos_loop") return `<div class="f wide" data-loopopt${fotoCount(data)<2?" hidden":""}>${box}${hint}<small class="ups" data-lups></small></div>`;
    return f.hint?`<div class="f">${box}${hint}</div>`:box;
  }
  if(f.t==="images"){
    const urls=fotosOf(val);
    return `<div class="f wide" data-imgs><span>${lab}</span><input type="hidden" name="${f.k}" value="${esc(urls.join("\n"))}"><div class="mph" data-mph>${mphTiles(urls)}</div><div class="upr"><label class="btn out sm upl">Agregar fotos<input type="file" accept="image/*" multiple hidden data-uplm></label><span class="ups" data-ups></span></div>${hint}</div>`;
  }
  if(f.t==="pages"){
    const sel=new Set(String(val||"").split(/[|,]/).map(x=>slug(x)).filter(Boolean));
    const list=ADM.lists.pages||[];
    if(!list.length) return `<div class="f wide"><span>${lab}</span><small>Todavía no creaste páginas. Cuando armes una en la pestaña Páginas, vas a poder mostrar productos adentro.</small></div>`;
    const top=list.filter(x=>!x.padre), ordered=[];
    top.forEach(x=>{ ordered.push([x,false]); list.filter(k=>k.padre===x.id).forEach(k=>ordered.push([k,true])); });
    list.filter(x=>x.padre&&!top.some(t=>t.id===x.padre)).forEach(x=>ordered.push([x,true]));
    return `<div class="f wide"><span>${lab}</span><div class="cbg">${ordered.map(([x,sub])=>`<label><input type="checkbox" name="paginas" value="${esc(x.id)}" ${sel.has(x.id)?"checked":""}> ${esc(x.t)}${sub?" <small>subpágina</small>":""}</label>`).join("")}</div>${hint}</div>`;
  }
  if(f.t==="pay"){
    const cur=val.split(/[|,]/).map(x=>x.trim()).filter(Boolean), low=cur.map(x=>slug(x));
    const others=cur.filter(x=>!PAY_PRESETS.some(q=>slug(q)===slug(x)));
    return `<div class="f wide"><span>${lab}</span><div class="cbg">${PAY_PRESETS.map(x=>`<label><input type="checkbox" name="pagos_chk" value="${esc(x)}" ${low.includes(slug(x))?"checked":""}> ${esc(x)}</label>`).join("")}</div><label class="f" style="margin-top:8px">Otros (separados por coma)<input name="pagos_otros" type="text" value="${esc(others.join(", "))}"></label>${hint}</div>`;
  }
  if(f.t==="parent"){
    const cur=ADM.edit?ADM.edit.row:null;
    const opts=ADM.rows.filter(r=>!r.padre&&r._row!==cur).map(r=>{const id=slug(r.slug||r.titulo||r.nombre);return `<option value="${esc(id)}" ${val&&slug(val)===id?"selected":""}>${esc(r.titulo||r.nombre)}</option>`}).join("");
    return `<label class="f wide">${lab}<select name="${f.k}"><option value="">${ADM.tab==="categorias"?"Ninguna (es una categoría principal)":"Ninguna (es una página principal)"}</option>${opts}</select>${hint}</label>`;
  }
  if(f.t==="tipo"){
    // los tipos de fábrica, los personalizados que ya existen y «Personalizado», que abre un campo para escribir
    const v=String(val||"").trim(), opts=tipoOpts(f.auto);
    const known=opts.find(([id])=>v!=="__custom"&&slug(id)===slug(v));
    const custom=!known&&!!v, typed=custom&&v!=="__custom"?v:"";
    const selV=custom?"__custom":(known?known[0]:opts[0][0]);
    return `<div class="f ${f.wide?"wide":""}"><label for="f_${f.k}">${lab}</label><select id="f_${f.k}" name="${f.k}" data-tsel>${opts.concat([["__custom","Personalizado (lo escribís vos)"]]).map(([id,t])=>`<option value="${esc(id)}" ${id===selV?"selected":""}>${esc(t)}</option>`).join("")}</select>
      <input name="${f.k}_txt" type="text" data-tcus value="${esc(typed)}" placeholder="Escribí el tipo. Ej: Magnesio" aria-label="Tipo de suplemento personalizado" ${custom?"":"hidden"} style="margin-top:8px">${hint}</div>`;
  }
  if(f.t==="choice"){
    const cur=val||f.opts[0][0];
    return `<label class="f">${lab}<select name="${f.k}">${f.opts.map(([v,t])=>`<option value="${esc(v)}" ${slug(cur)===slug(v)?"selected":""}>${esc(t)}</option>`).join("")}</select>${hint}</label>`;
  }
  if(f.t==="area") return `<label class="f wide">${lab}<textarea name="${f.k}">${esc(val)}</textarea>${hint}</label>`;
  if(f.t==="lines") return `<label class="f wide">${lab}<textarea name="${f.k}">${esc(val.split(/\||\n/).map(x=>x.trim()).filter(Boolean).join("\n"))}</textarea>${hint}</label>`;
  if(f.t==="image") return `<div class="f wide"><label for="f_${f.k}">${lab}</label><div class="imgf"><div class="imgin"><input id="f_${f.k}" name="${f.k}" type="text" data-imgin value="${esc(val)}" placeholder="Pegá un link de Drive o subí una foto"><div class="upr"><label class="btn out sm upl">Subir foto<input type="file" accept="image/*" hidden data-upl></label><button type="button" class="btn out sm" data-act="rmimg">Quitar</button>${f.cut?`<button type="button" class="btn out sm" data-act="cutbg">Sacar fondo blanco</button><button type="button" class="btn out sm" data-act="cutbg2" hidden>Sacar más</button><button type="button" class="btn out sm" data-act="undobg" hidden>Deshacer</button>`:""}<span class="ups" data-ups></span></div></div><div class="prev" data-prev>${val?prevTag(val):""}</div></div><small>${esc(f.hint||IMGHINT)}</small></div>`;
  const list=f.list?` list="dl_${f.list}" autocomplete="off"`:"";
  // dep: el campo se ve solo si está tildada otra casilla (ej.: el precio anterior, con «En oferta»)
  const dep=f.dep?` data-dep="${f.dep}"${data&&yes(data[f.dep])?"":" hidden"}`:"";
  return `<label class="f ${f.wide?"wide":""}"${dep}>${lab}<input name="${f.k}" type="text" value="${esc(val)}"${list}${f.money?' data-money inputmode="decimal"':""}>${f.money?`<small class="mh" data-mh>${moneyHint(val)}</small>`:""}${hint}</label>`;
}
function admForm(fields,data,id,title,again){
  // producto que todavía no usó la casilla «En oferta»: se tilda sola si tiene un precio anterior mayor (como se veía antes)
  if(fields.some(f=>f.k==="oferta")&&!String(data.oferta||"").trim()) data={...data,oferta:enOferta(data)?"SI":""};
  const dls=(ADM.tab==="productos"&&id==="admForm")?`<datalist id="dl_brands">${ADM.lists.brands.map(x=>`<option value="${esc(x)}">`).join("")}</datalist><datalist id="dl_cats">${ADM.lists.cats.map(x=>{const par=(ADM.lists.catPar||{})[slug(x)];return `<option value="${esc(x)}">${par?esc(par)+" › "+esc(x):""}</option>`}).join("")}</datalist>`:"";
  const hasReq=fields.some(f=>f.req);
  return `<form id="${id}" novalidate><h2 class="adm-h">${esc(title)}</h2>${hasReq?`<p class="muted" style="margin:-6px 0 18px">Los campos con * son obligatorios.</p>`:""}
  <div class="fgrid">${fields.map(f=>admField(f,data[f.k],data)).join("")}</div>${dls}
  <div class="adm-acts"><button class="btn" type="submit">Guardar</button>${again?`<button class="btn out" type="submit" data-again="1">Guardar y agregar otro</button>`:""}${id==="admForm"||id==="admGoal"||id==="admGuia"?`<button type="button" class="btn out" data-act="${id==="admGoal"?"gcancel":id==="admGuia"?"gucancel":"cancel"}">Cancelar</button>`:""}</div></form>`;
}
function admCollect(form,fields){
  const out={}, raw={}; let bad="";
  for(const f of fields){
    if(f.t==="h") continue;
    if(f.t==="tipo"){
      const s=form.elements[f.k].value, txt=String((form.elements[f.k+"_txt"]||{}).value||"").trim();
      raw[f.k]=s==="__custom"?(txt||"__custom"):s;
      if(s==="__custom"&&!txt) bad="Escribí el tipo de suplemento (o elegí uno de la lista).";
      continue;
    }
    if(f.t==="pages"){ raw[f.k]=[...form.querySelectorAll('input[name="paginas"]:checked')].map(i=>i.value).join("|"); continue; }
    if(f.t==="pay"){
      const c=[...form.querySelectorAll('input[name="pagos_chk"]:checked')].map(i=>i.value);
      const o=(form.elements.pagos_otros.value||"").split(",").map(x=>x.trim()).filter(Boolean);
      raw[f.k]=[...c,...o].join("|"); continue;
    }
    const el=form.elements[f.k];
    raw[f.k]=f.t==="bool"?(el.checked?"SI":"NO"):el.value;
  }
  if(bad) return {err:bad,raw};
  for(const f of fields){
    if(f.t==="h") continue;
    let v=raw[f.k];
    if(f.t==="lines") v=v.split("\n").map(x=>x.trim()).filter(Boolean).join("|");
    else if(f.t!=="bool") v=v.trim();
    if(f.req && !v) return {err:`Completá «${f.l}».`,raw};
    if(f.num && v){ const n=admNum(v); if(n===null) return {err:`En «${f.l}» poné solo el número. Ej: ${f.ej||"42900"}`,raw}; v=n; }
    out[f.k]=v;
  }
  return {data:out,raw};
}

/* ---------- utilidades del panel ---------- */
async function copyText(t){
  try{ await navigator.clipboard.writeText(t); return true; }catch(e){}
  try{ const a=document.createElement("textarea"); a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); const ok=document.execCommand("copy"); a.remove(); return ok; }catch(e){ return false; }
}
/* Achica la foto antes de subirla y devuelve {data, mime}.
   Si tiene partes transparentes (un logo en PNG) va como PNG, para no perder la transparencia.
   Si es un logo con fondo blanco, el blanco se vuelve transparente: así no queda un recuadro
   blanco sobre los estilos oscuros ni sobre el video de la portada. Lo demás va en JPEG. */
async function admResize(file,max,logo){
  max=max||1400;
  const url=URL.createObjectURL(file); const im=new Image();
  try{
    await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=()=>ko(new Error("No se pudo leer esa imagen.")); im.src=url; });
    const k=Math.min(1,max/Math.max(im.width,im.height));
    const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(im.width*k)); c.height=Math.max(1,Math.round(im.height*k));
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    const r=logoCanvas(c,logo), out=r.c;
    if(r.alpha){ const png=out.toDataURL("image/png").split(",")[1]; if(png.length<5000000) return {data:png,mime:"image/png"}; }
    const j=document.createElement("canvas"); j.width=out.width; j.height=out.height;
    const y=j.getContext("2d"); y.fillStyle="#fff"; y.fillRect(0,0,j.width,j.height); y.drawImage(out,0,0);
    return {data:j.toDataURL("image/jpeg",0.86).split(",")[1],mime:"image/jpeg"};
  } finally { URL.revokeObjectURL(url); }
}
/* Mira la imagen dibujada en el canvas c. Siempre dice si tiene transparencia (alpha).
   Si es un logo: el fondo blanco se vuelve transparente y se recorta el margen vacío
   (así se ve grande en su lugar). Devuelve {c: el canvas final, alpha, changed}. */
function logoCanvas(c,logo){
  const x=c.getContext("2d"), w=c.width, h=c.height;
  let alpha=false, changed=false, out=c;
  try{
    const d=x.getImageData(0,0,w,h), p=d.data;
    for(let i=3;i<p.length;i+=4) if(p[i]<250){ alpha=true; break; }
    if(logo){
      if(!alpha&&whiteEdges(p,w,h)){ clearWhite(p); x.putImageData(d,0,0); alpha=changed=true; }
      const b=alpha?inkBox(p,w,h):null;
      if(b){
        const pad=Math.round(Math.max(b.w,b.h)*0.03);
        out=document.createElement("canvas"); out.width=b.w+pad*2; out.height=b.h+pad*2;
        out.getContext("2d").drawImage(c,b.x,b.y,b.w,b.h,pad,pad,b.w,b.h); changed=true;
      }
    }
  }catch(_){}
  return {c:out,alpha,changed};
}
// recuadro de la parte dibujada (sin el margen transparente); null si no hay margen que sacar
// (márgenes de hasta 4% del lado mayor no cuentan: así un logo ya recortado no se vuelve a tocar)
function inkBox(p,w,h){
  let x0=w, y0=h, x1=-1, y1=-1;
  for(let cy=0;cy<h;cy++) for(let cx=0;cx<w;cx++){
    if(p[(cy*w+cx)*4+3]>12){ if(cx<x0) x0=cx; if(cx>x1) x1=cx; if(cy<y0) y0=cy; if(cy>y1) y1=cy; }
  }
  if(x1<0) return null;
  const lim=Math.max(w,h)*0.04;
  if(x0<=lim&&y0<=lim&&w-1-x1<=lim&&h-1-y1<=lim) return null;
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
// ¿el borde de la imagen es blanco? (casi todos los píxeles del contorno, claros)
function whiteEdges(p,w,h){
  let n=0, white=0;
  const at=(cx,cy)=>{ const i=(cy*w+cx)*4; n++; if(Math.min(p[i],p[i+1],p[i+2])>=235) white++; };
  for(let cx=0;cx<w;cx++){ at(cx,0); at(cx,h-1); }
  for(let cy=1;cy<h-1;cy++){ at(0,cy); at(w-1,cy); }
  return n>0&&white/n>=0.9;
}
// blanco → transparente, con borde suave y sin halo blanquecino alrededor del dibujo
function clearWhite(p){
  for(let i=0;i<p.length;i+=4){
    const m=Math.min(p[i],p[i+1],p[i+2]);
    if(m<=215) continue;
    if(m>=250){ p[i+3]=0; continue; }
    const a=(250-m)/35;
    for(let q=0;q<3;q++) p[i+q]=Math.max(0,Math.min(255,Math.round((p[i+q]-255*(1-a))/a)));
    p[i+3]=Math.round(255*a);
  }
}
/* Fotos de producto: sacar el fondo blanco (19/11/2026, a pedido del dueño: «que no se vea el fondo blanco»).
   No sirve sacar todo lo blanco (como en los logos): se irían las etiquetas y los potes blancos. Entonces:
   1) desde el borde de la foto se pinta el blanco puro (≥253) sin cruzar bordes (saltos de brillo de más de 3):
      así un pote blanco no se vacía aunque se parezca al fondo;
   2) lo casi blanco (≥240) pegado al fondo también sale si queda cerca (una aureola: hasta 6% del lado menor)
      o si llega al borde de la foto (un piso o un fondo gris claro); si se mete hondo, es el envase y queda.
      «Sacar más» (strong) saca todo lo casi blanco (≥234) pegado al fondo: limpia sombras y reflejos de productos
      oscuros, pero a un envase blanco se lo puede comer (por eso es aparte y se puede deshacer);
   3) en las 3 vueltas de píxeles del contorno se separa el blanco que se mezclaba con el producto (sin halo claro).
   Probado con las 58 fotos de la tienda (19/11/2026). Devuelve {c, changed}; changed=false si no tiene fondo blanco. */
const CUT={t1:253,t2:240,g:3,r:3,dmax:0.06};
function cutWhite(c,strong){
  const w=c.width, h=c.height, n=w*h, x=c.getContext("2d");
  let d; try{ d=x.getImageData(0,0,w,h); }catch(e){ return {c,changed:false}; }
  const p=d.data, L=new Uint8Array(n), q=new Int32Array(n);
  for(let i=0,k=0;i<n;i++,k+=4) L[i]=p[k+3]<250?0:Math.min(p[k],p[k+1],p[k+2]);
  // pinta desde el borde de la foto lo que es al menos tan claro como T, sin cruzar bordes
  const fill=T=>{
    const m=new Uint8Array(n); let qh=0, qt=0;
    const add=i=>{
      if(m[i]) return; const v=L[i], cx=i%w;
      if(v>=T&&(cx===0||Math.abs(L[i-1]-v)<=CUT.g)&&(cx===w-1||Math.abs(L[i+1]-v)<=CUT.g)&&(i<w||Math.abs(L[i-w]-v)<=CUT.g)&&(i>=n-w||Math.abs(L[i+w]-v)<=CUT.g)){ m[i]=1; q[qt++]=i; }
    };
    for(let cx=0;cx<w;cx++){ add(cx); add(n-w+cx); }
    for(let cy=1;cy<h-1;cy++){ add(cy*w); add(cy*w+w-1); }
    while(qh<qt){ const i=q[qh++], cx=i%w; if(cx>0) add(i-1); if(cx<w-1) add(i+1); if(i>=w) add(i-w); if(i<n-w) add(i+w); }
    return [m,qt];
  };
  const [bg]=fill(CUT.t1), [lo,light]=fill(strong?CUT.t2-6:CUT.t2);
  if(light<n*0.03) return {c,changed:false};
  // distancia (en píxeles) desde el blanco puro, caminando por lo casi blanco
  const dist=new Int16Array(n).fill(-1); let qh=0, qt=0;
  for(let i=0;i<n;i++) if(bg[i]){ dist[i]=0; q[qt++]=i; }
  while(qh<qt){
    const i=q[qh++], cx=i%w, nd=dist[i]+1;
    if(cx>0&&lo[i-1]&&dist[i-1]<0){ dist[i-1]=nd; q[qt++]=i-1; }
    if(cx<w-1&&lo[i+1]&&dist[i+1]<0){ dist[i+1]=nd; q[qt++]=i+1; }
    if(i>=w&&lo[i-w]&&dist[i-w]<0){ dist[i-w]=nd; q[qt++]=i-w; }
    if(i<n-w&&lo[i+w]&&dist[i+w]<0){ dist[i+w]=nd; q[qt++]=i+w; }
  }
  // cada mancha casi blanca pegada al fondo: si queda cerca o llega al borde, es fondo; si se mete hondo, es el envase
  const lim=Math.max(24,Math.round(Math.min(w,h)*CUT.dmax)), seen=new Uint8Array(n), buf=new Int32Array(n);
  for(let s=0;s<n;s++){
    if(!lo[s]||bg[s]||seen[s]) continue;
    let top=0, len=0, deep=0, edge=false; q[top++]=s; seen[s]=1;
    while(top){
      const k=q[--top], cx=k%w; buf[len++]=k;
      if(dist[k]<0) deep=1e9; else if(dist[k]>deep) deep=dist[k];
      if(cx===0||cx===w-1||k<w||k>=n-w) edge=true;
      if(cx>0&&lo[k-1]&&!bg[k-1]&&!seen[k-1]){ seen[k-1]=1; q[top++]=k-1; }
      if(cx<w-1&&lo[k+1]&&!bg[k+1]&&!seen[k+1]){ seen[k+1]=1; q[top++]=k+1; }
      if(k>=w&&lo[k-w]&&!bg[k-w]&&!seen[k-w]){ seen[k-w]=1; q[top++]=k-w; }
      if(k<n-w&&lo[k+w]&&!bg[k+w]&&!seen[k+w]){ seen[k+w]=1; q[top++]=k+w; }
    }
    const all=strong||edge||deep<=lim;
    for(let j=0;j<len;j++){ const k=buf[j]; if(all||(dist[k]>=0&&dist[k]<=2)) bg[k]=1; }
  }
  // contorno: 3 vueltas de píxeles pegados al fondo, donde se separa el blanco que se mezclaba con el producto
  const ring=new Uint8Array(n);
  for(let r=1;r<=CUT.r;r++){
    for(let i=0;i<n;i++){
      if(bg[i]||ring[i]) continue;
      const cx=i%w, hit=j=>r===1?bg[j]===1:ring[j]===r-1;
      if((cx>0&&hit(i-1))||(cx<w-1&&hit(i+1))||(i>=w&&hit(i-w))||(i<n-w&&hit(i+w))) ring[i]=r;
    }
  }
  for(let i=0,k=0;i<n;i++,k+=4){
    if(bg[i]){ p[k]=p[k+1]=p[k+2]=p[k+3]=0; continue; }
    const r=ring[i]; if(!r) continue;
    const R=p[k], G=p[k+1], B=p[k+2];
    let a=Math.max(255-R,255-G,255-B)/255;
    if(r>1) a+=(1-a)*(r-1)/CUT.r;
    if(a<=0.01){ p[k+3]=0; continue; }
    p[k]=Math.max(0,Math.min(255,Math.round((R-255*(1-a))/a)));
    p[k+1]=Math.max(0,Math.min(255,Math.round((G-255*(1-a))/a)));
    p[k+2]=Math.max(0,Math.min(255,Math.round((B-255*(1-a))/a)));
    p[k+3]=Math.round(a*p[k+3]);
  }
  x.putImageData(d,0,0);
  return {c,changed:true};
}
// foto sin fondo → archivo para subir: hasta 900 px de ancho (PW: así Google la devuelve tal cual, transparente)
// y en WebP, unas 8 veces más liviana que en PNG (si el navegador no sabe hacer WebP, va en PNG)
function photoOut(c){
  if(c.width>PW){
    const o=document.createElement("canvas"); o.width=PW; o.height=Math.max(1,Math.round(c.height*PW/c.width));
    const x=o.getContext("2d"); x.imageSmoothingQuality="high"; x.drawImage(c,0,0,o.width,o.height); c=o;
  }
  const w=c.toDataURL("image/webp",0.9);
  if(w.startsWith("data:image/webp")) return {data:w.split(",")[1],mime:"image/webp"};
  return {data:c.toDataURL("image/png").split(",")[1],mime:"image/png"};
}
// panel › producto › Foto: «Sacar fondo blanco», «Sacar más» (sobre la original) y «Deshacer» (vuelve a la original).
// La foto nueva se sube a Drive (la original queda ahí) y, si el producto ya existe, se guarda sola, como al subir una.
async function admCutBg(b,act){
  const box=b.closest(".imgf"), st=box.querySelector("[data-ups]"), inp=box.querySelector("[data-imgin]"), pv=box.querySelector("[data-prev]");
  const form=b.closest("form"), key=inp.name, more=box.querySelector('[data-act="cutbg2"]'), undo=box.querySelector('[data-act="undobg"]');
  const btns=[box.querySelector('[data-act="cutbg"]'),more,undo];
  const put=async url=>{   // true si quedó guardada
    inp.value=url; pv.innerHTML=prevTag(url);
    const row=form&&form.id==="admForm"&&ADM.edit?ADM.edit.row:null;
    if(!row) return false;
    await admApi("save",{tab:admTab(),row,data:{[key]:url}}); admLocal(row,{[key]:url}); ADM.edit.data={...ADM.edit.data,[key]:url}; ADM.dirty=true;
    return true;
  };
  btns.forEach(x=>x.disabled=true);
  try{
    if(act==="undobg"){
      if(!box.dataset.orig) return;
      st.textContent="Volviendo a la foto original…";
      const saved=await put(box.dataset.orig); delete box.dataset.orig; more.hidden=undo.hidden=true;
      st.textContent=saved?"Listo: volvió la foto original.":"Volvió la foto original. Tocá «Guardar» para que quede.";
      return;
    }
    const u=(box.dataset.orig||inp.value).trim();   // «Sacar más» siempre parte de la foto original
    if(!u){ st.textContent="Primero subí una foto."; return; }
    st.textContent=act==="cutbg2"?"Sacando más blanco…":"Sacando el fondo blanco…";
    const url=await cutUpload(u,act==="cutbg2",form);
    if(!url){ st.textContent="Esta foto no tiene fondo blanco para sacar."; return; }
    if(!box.dataset.orig) box.dataset.orig=u;
    const saved=await put(url); more.hidden=act==="cutbg2"; undo.hidden=false;
    st.textContent=(saved?"Listo, guardada sin fondo.":"Lista sin fondo. Tocá «Guardar» para que quede.")+(act==="cutbg2"?" Si se comió parte del producto, tocá «Deshacer».":" Si quedó blanco alrededor, probá «Sacar más».");
  }catch(err){ st.textContent=err.message; }
  finally{ btns.forEach(x=>x.disabled=false); }
}
// foto nueva o quitada: «Sacar más» y «Deshacer» eran de la anterior
function cutReset(box){
  delete box.dataset.orig;
  box.querySelectorAll('[data-act="cutbg2"],[data-act="undobg"]').forEach(x=>{ x.hidden=true; });
  const f=box.closest("form"); if(f) loopVis(f);
}
// saca el fondo blanco de la foto u y sube la nueva a Drive: devuelve su link (null si no tenía fondo blanco)
async function cutUpload(u,strong,form){
  const id=driveId(u);
  const im=await new Promise((ok,ko)=>{
    const i=new Image(); i.crossOrigin="anonymous"; i.referrerPolicy="no-referrer";
    i.onload=()=>ok(i); i.onerror=()=>ko(new Error("No se pudo leer la foto. Si es de otra página, bajala y subila con «Subir foto»."));
    i.src=id?lh3(id,1400):u;
  });
  if(gonePic(im,im.src)) throw new Error("Esa foto ya no está en Drive. Subila de nuevo.");
  const c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight; c.getContext("2d").drawImage(im,0,0);
  const r=cutWhite(c,strong); if(!r.changed) return null;
  const pic=photoOut(r.c), nm=form&&form.elements.nombre?form.elements.nombre.value.trim():"";
  const up=await admApi("upload",{name:(nm||"foto")+" (sin fondo)",mime:pic.mime,data:pic.data});
  return up.url;
}

/* panel › producto › «Más fotos» (26/11/2026, a pedido del dueño: varias fotos por producto y un botón
   para que pasen solas). Se guardan en la columna fotos (un link por renglón, en el campo oculto); la principal
   sigue en «Foto principal» (imagen). Cada foto: ‹ › (orden), «Principal», «Sin fondo» / «Deshacer», «Quitar».
   Si el producto ya existe, cada cambio se guarda solo (como al subir la foto principal). */
const MPH={orig:{}};   // foto sin fondo → la original, para «Deshacer» (mientras no se recargue el panel)
function mphTiles(urls){
  return urls.map((u,i)=>`<div class="mpt" data-i="${i}"><div class="pv">${prevTag(u)}</div><div class="mpa">${i?`<button type="button" class="mpb" data-act="mpl" aria-label="Mover antes">‹</button>`:""}${i<urls.length-1?`<button type="button" class="mpb" data-act="mpr" aria-label="Mover después">›</button>`:""}<button type="button" class="mpb" data-act="mpmain">Principal</button>${MPH.orig[u]?`<button type="button" class="mpb" data-act="mpundo">Deshacer</button>`:`<button type="button" class="mpb" data-act="mpcut">Sin fondo</button>`}<button type="button" class="mpb" data-act="mpdel">Quitar</button></div></div>`).join("");
}
const fotoCount=d=>(String(d&&d.imagen||"").trim()?1:0)+fotosOf(d&&d.fotos).length;
// «Pasar las fotos solas» se ve solo con más de una foto
function loopVis(form){
  const opt=form&&form.querySelector("[data-loopopt]"); if(!opt) return;
  opt.hidden=fotoCount({imagen:(form.elements.imagen||{}).value,fotos:(form.elements.fotos||{}).value})<2;
}
async function mphSave(form,st,msg,after){
  const row=form&&form.id==="admForm"&&ADM.edit?ADM.edit.row:null, tail=after?" "+after:"";
  if(!row){ st.textContent=msg+" Tocá «Guardar» para que quede."+tail; return; }
  const data={fotos:form.elements.fotos.value,imagen:form.elements.imagen.value.trim()};
  await admApi("save",{tab:admTab(),row,data}); admLocal(row,data); ADM.edit.data={...ADM.edit.data,...data}; ADM.dirty=true;
  st.textContent=msg+" Ya quedó guardado."+tail;
}
async function admMph(b,act){
  const wrap=b.closest("[data-imgs]"), form=b.closest("form"); if(!wrap||!form) return;
  const inp=wrap.querySelector('input[type="hidden"]'), st=wrap.querySelector("[data-ups]");
  const t=b.closest(".mpt"), i=t?+t.dataset.i:-1, urls=fotosOf(inp.value);
  if(i<0||i>=urls.length) return;
  const redraw=()=>{ inp.value=urls.join("\n"); wrap.querySelector("[data-mph]").innerHTML=mphTiles(urls); loopVis(form); };
  const lock=on=>wrap.querySelectorAll(".mpb").forEach(x=>{ x.disabled=on; });
  lock(true);
  try{
    if(act==="mpl"||act==="mpr"){ const j=act==="mpl"?i-1:i+1; [urls[i],urls[j]]=[urls[j],urls[i]]; redraw(); await mphSave(form,st,"Orden cambiado."); }
    else if(act==="mpdel"){ urls.splice(i,1); redraw(); await mphSave(form,st,"Foto quitada."); }
    else if(act==="mpmain"){
      // la principal pasa al lugar de esta, y esta queda como principal
      const main=form.elements.imagen, mbox=main.closest(".imgf"), old=main.value.trim();
      main.value=urls[i]; if(old) urls[i]=old; else urls.splice(i,1);
      mbox.querySelector("[data-prev]").innerHTML=prevTag(main.value); cutReset(mbox); redraw();
      await mphSave(form,st,"Listo, ahora es la foto principal.");
    }
    else if(act==="mpundo"){ const o=MPH.orig[urls[i]]; if(!o) return; delete MPH.orig[urls[i]]; urls[i]=o; redraw(); await mphSave(form,st,"Volvió la foto original."); }
    else if(act==="mpcut"){
      st.textContent="Sacando el fondo blanco…";
      const url=await cutUpload(urls[i],false,form);
      if(!url){ st.textContent="Esa foto no tiene fondo blanco para sacar."; return; }
      MPH.orig[url]=urls[i]; urls[i]=url; redraw();
      await mphSave(form,st,"Listo, sin fondo.","Si se comió parte del producto, tocá «Deshacer».");
    }
  }catch(err){ st.textContent=err.message; }
  finally{ lock(false); }
}
function updateAdmBtn(){
  const b=$("#admBtn"); if(!b) return;
  b.hidden=false;
  const on=!!(CONFIG.ADMIN_API&&ADM.token);
  b.classList.toggle("in",on);
  b.querySelector(".lg").textContent=on?"Mi panel":"Administrador";
  b.querySelector(".sm").textContent=on?"Panel":"Admin";
}
const admTab=()=>CONFIG.TABS[SCHEMA[ADM.tab].tab];
function admLocal(row,data,res){
  if(row){ const r=ADM.rows.find(x=>x._row===row); if(r) Object.assign(r,data); }
  else ADM.rows.push({...data,_row:res.row});
}

/* ---------- eventos ---------- */
document.addEventListener("change",async e=>{
  // Productos: ver una sola marca
  if(e.target.id==="admBrand"){ ADM.brandF=e.target.value; ADM.confirm=null; admRender(); return; }
  // una casilla que muestra u oculta otros campos (data-dep), ej.: «En oferta» y el precio anterior
  if(e.target.matches&&e.target.matches("#admForm input[type=checkbox]")){
    e.target.form.querySelectorAll(`[data-dep="${e.target.name}"]`).forEach(el=>{ el.hidden=!e.target.checked; });
    // «Pasar las fotos solas»: si el producto ya existe, se guarda en el momento (como las fotos)
    if(e.target.name==="fotos_loop"){
      const st=e.target.closest("[data-loopopt]").querySelector("[data-lups]"), row=ADM.edit?ADM.edit.row:null, v=e.target.checked?"SI":"NO";
      const msg=e.target.checked?"Listo: las fotos pasan solas.":"Listo: queda fija la foto principal.";
      if(!row){ st.textContent=msg+" Tocá «Guardar» para que quede."; return; }
      st.textContent="Guardando…";
      try{ await admApi("save",{tab:admTab(),row,data:{fotos_loop:v}}); admLocal(row,{fotos_loop:v}); ADM.edit.data={...ADM.edit.data,fotos_loop:v}; ADM.dirty=true; st.textContent=msg; }
      catch(err){ st.textContent=err.message; }
    }
    return;
  }
  // «Más fotos»: se pueden elegir varias juntas; se suben una por una y quedan al final de la lista
  const fm=e.target.closest&&e.target.closest("[data-uplm]");
  if(fm){
    const files=[...fm.files].filter(x=>/^image\//.test(x.type)); fm.value=""; if(!files.length) return;
    const wrap=fm.closest("[data-imgs]"), form=fm.closest("form"), inp=wrap.querySelector('input[type="hidden"]'), st=wrap.querySelector("[data-ups]");
    const main=form.elements.imagen, urls=fotosOf(inp.value); let done=0;
    try{
      for(const file of files){
        st.textContent=files.length>1?`Subiendo ${done+1} de ${files.length}…`:"Subiendo…";
        const pic=await admResize(file,1400,false);
        const r=await admApi("upload",{name:file.name.replace(/\.[^.]+$/,""),mime:pic.mime,data:pic.data});
        // sin foto principal, la primera que se sube pasa a ser la principal
        if(main&&!main.value.trim()){ main.value=r.url; const mb=main.closest(".imgf"); mb.querySelector("[data-prev]").innerHTML=prevTag(r.url); }
        else urls.push(r.url);
        done++; inp.value=urls.join("\n"); wrap.querySelector("[data-mph]").innerHTML=mphTiles(urls); loopVis(form);
      }
      await mphSave(form,st,done>1?`Listo, ${done} fotos agregadas.`:"Listo, foto agregada.");
    }catch(err){
      st.textContent=(done?`Se subieron ${done} de ${files.length}. `:"")+err.message;
      if(done){ try{ await mphSave(form,st,`Se subieron ${done} de ${files.length}.`); }catch(_){} }
    }
    return;
  }
  // tipo de suplemento: «Personalizado» abre el campo para escribirlo
  const ts=e.target.closest&&e.target.closest("[data-tsel]");
  if(ts){ const inp=ts.closest(".f").querySelector("[data-tcus]"); if(inp){ const on=ts.value==="__custom"; inp.hidden=!on; if(on) inp.focus(); } return; }
  const fi=e.target.closest&&e.target.closest("[data-upl]");
  if(fi){
    const file=fi.files[0]; if(!file) return;
    const box=fi.closest(".imgf"), st=box.querySelector("[data-ups]"), inp=box.querySelector("[data-imgin]");
    const form=fi.closest("form"), key=inp.name, logo=/logo/.test(key);
    if(!/^image\//.test(file.type)){ st.textContent="Elegí una imagen (JPG, PNG o WebP)."; fi.value=""; return; }
    cutReset(box); st.textContent="Subiendo…";
    let up=false;
    try{
      const pic=await admResize(file,logo?800:1400,logo);
      const r=await admApi("upload",{name:file.name.replace(/\.[^.]+$/,""),mime:pic.mime,data:pic.data});
      inp.value=r.url; inp.dispatchEvent(new Event("input",{bubbles:true})); up=true;
      // si ya existe (o es la pestaña Tienda) la foto se guarda sola, así aparece en la tienda sin tocar «Guardar»
      const row=form&&form.id==="admForm"&&ADM.edit?ADM.edit.row:null;
      if(form&&form.id==="admCfg"){
        await admApi("saveConfig",{data:{[key]:r.url}}); ADM.cfg={...ADM.cfg,[key]:r.url}; ADM.dirty=true;
        st.textContent="Foto guardada. Ya se ve en la tienda.";
      } else if(row){
        await admApi("save",{tab:admTab(),row,data:{[key]:r.url}}); admLocal(row,{[key]:r.url}); ADM.edit.data={...ADM.edit.data,[key]:r.url}; ADM.dirty=true;
        st.textContent="Foto guardada.";
      } else st.textContent="Foto lista. Tocá «Guardar» para que aparezca en la tienda.";
    }catch(err){ st.textContent=up?"La foto se subió, pero no se guardó: "+err.message+" Tocá «Guardar».":err.message; }
    fi.value=""; return;
  }
  const pin=e.target.closest&&e.target.closest("[data-pin]");
  if(pin){
    const row=+pin.dataset.pin, v=admNum(pin.value); ADM.err=""; ADM.msg=""; ADM.link="";
    if(v===null){ ADM.err="En el precio poné solo el número. Ej: 42900"; admRender(); return; }
    try{
      await admApi("save",{tab:CONFIG.TABS.productos,row,data:{precio:v}});
      admLocal(row,{precio:v}); ADM.msg="Precio actualizado."; ADM.dirty=true;
    }catch(err){ ADM.err=err.message; }
    admRender();
  }
});

document.addEventListener("input",e=>{
  const t=e.target; if(!t.closest) return;
  const i=t.closest("[data-imgin]");
  if(i){ const box=i.closest(".imgf"), pv=box.querySelector("[data-prev]"); cutReset(box); pv.innerHTML=i.value.trim()?prevTag(i.value.trim()):""; return; }
  const m=t.closest("[data-money]");
  if(m){ const h=m.parentNode.querySelector("[data-mh]"); if(h) h.textContent=moneyHint(m.value); return; }
  if(t.id==="admQ"){ ADM.q=t.value; const box=$("#admTable"); if(box) box.innerHTML=admTable(); }
});

document.addEventListener("submit",async e=>{
  const f=e.target; if(!f.id||f.id.indexOf("adm")!==0) return;
  e.preventDefault(); ADM.err=""; ADM.msg=""; ADM.link="";
  const again=!!(e.submitter&&e.submitter.dataset&&e.submitter.dataset.again);
  f.querySelectorAll("button[type=submit]").forEach(b=>b.disabled=true);
  try{
    if(f.id==="admLogin"){
      const r=await admApi("login",{user:f.elements.u.value,pass:f.elements.p.value});
      ADM.token=r.token; try{ sessionStorage.setItem("ng_tok",r.token); }catch(_){}
      ADM.tab="inicio"; ADM.edit=null; await admLoad(); return;
    }
    if(f.id==="admAI"){
      const key=f.elements.key.value.trim();
      if(!key){ ADM.err="Pegá la clave antes de guardar."; admRender(); return; }
      const r=await admApi("setAI",{key}); ADM.ai={hasKey:r.hasKey,model:r.model||""};
      if(r.works) ADM.msg="Listo: la IA quedó conectada y respondió bien."; else ADM.err=r.warning||"La clave quedó guardada, pero no se pudo probar.";
      admRender(); return;
    }
    if(f.id==="admGoal"){ await admGoalSubmit(f); return; }
    if(f.id==="admGuia"){ await admGuideSubmit(f); return; }
    if(f.id==="admImp"){
      const I=ADM.imp; I.text=f.elements.txt.value; const r=impCheck(I.text);
      if(r.err){ I.err=r.err; admRender(); return; }
      Object.assign(I,r,{step:"check",err:"",i:0,ok:0,fail:[]}); admRender(); window.scrollTo(0,0); return;
    }
    const sc=SCHEMA[ADM.tab];
    const c=admCollect(f,sc.fields);
    if(f.id==="admCfg") ADM.cfg={...ADM.cfg,...c.raw}; else if(ADM.edit) ADM.edit.data={...ADM.edit.data,...c.raw};   // así un error no borra lo que ya escribiste
    if(c.err){ ADM.err=c.err; admRender(); return; }
    if(f.id==="admCfg"){
      await admApi("saveConfig",{data:c.data}); ADM.cfg={...ADM.cfg,...c.data}; if(c.data.estilo){ S.estilo=c.data.estilo; applyTheme(); } ADM.msg="Cambios guardados."; ADM.link=ADM.tab==="principal"?"#/":""; ADM.dirty=true; admRender(); return;
    }
    const d=c.data;
    if(ADM.tab==="productos"){ d.marca=canon(d.marca,ADM.lists.brands); d.categoria=canon(d.categoria,ADM.lists.cats); }
    const res=await admApi("save",{tab:admTab(),row:ADM.edit.row,data:d});
    admLocal(ADM.edit.row,d,res); ADM.dirty=true;
    // link para ver lo que se acaba de guardar en la tienda (si está visible)
    const vis=!no(d.activo);
    if(vis&&ADM.tab==="marcas") ADM.link="#/m/"+slug(d.nombre);
    if(vis&&ADM.tab==="paginas") ADM.link="#/pagina/"+slug(d.slug||d.titulo);
    if(ADM.tab==="productos"){
      ADM.link=vis?"#/p/"+slug(d.nombre):"";
      if(d.marca&&!ADM.lists.brands.some(x=>slug(x)===slug(d.marca))) ADM.lists.brands=uniqNames([...ADM.lists.brands,d.marca]);
      if(d.categoria&&!ADM.lists.cats.some(x=>slug(x)===slug(d.categoria))) ADM.lists.cats=uniqNames([...ADM.lists.cats,d.categoria]);
    }
    if(again&&ADM.tab==="productos"){
      ADM.edit={row:null,data:{marca:d.marca,categoria:d.categoria}}; ADM.focusNew=true; ADM.msg="Guardado. Cargá el siguiente."; ADM.link="";
      admRender(); window.scrollTo(0,0); return;
    }
    ADM.edit=null; ADM.msg="Guardado."; admRender();
  }catch(err){
    ADM.err=err.message; admRender();
  }
});

document.addEventListener("click",async e=>{
  const b=e.target.closest&&e.target.closest("#admin [data-act]"); if(!b) return;
  const act=b.dataset.act, row=+b.dataset.row;
  // mientras se importa una lista, el panel queda quieto (solo se puede tocar «Detener»)
  if(ADM.imp&&ADM.imp.step==="run"){ if(act==="impstop"){ ADM.imp.stop=true; b.disabled=true; b.textContent="Deteniendo…"; } return; }
  // sacar el fondo de la foto: los avisos van al lado de la foto (sin redibujar el formulario, que puede tener cambios)
  if(act==="cutbg"||act==="cutbg2"||act==="undobg"){ await admCutBg(b,act); return; }
  if(["mpl","mpr","mpmain","mpcut","mpundo","mpdel"].includes(act)){ await admMph(b,act); return; }
  ADM.err="";
  try{
    if(act==="impopen"){ ADM.imp={step:"paste",text:"",err:""}; ADM.msg=""; ADM.link=""; admRender(); window.scrollTo(0,0); return; }
    if(act==="impback"){ ADM.imp.step="paste"; admRender(); return; }
    if(act==="impgo"){ await impRun(); return; }
    if(act==="impretry"){ const I=ADM.imp; Object.assign(I,{items:I.fail.map(x=>x.d),fail:[],i:0,ok:0}); await impRun(); return; }
    if(act==="impclose"){ const done=ADM.imp&&ADM.imp.ok; ADM.imp=null; if(done){ await admLoad(); ADM.msg="Lista importada."; admRender(); } else admRender(); return; }
    if(act==="strange"){ ADM.stDays=+b.dataset.k; await admLoad(); return; }
    if(act==="strefresh"){ await admLoad(); return; }
    if(act==="aikeyrm"){ const r=await admApi("setAI",{key:""}); ADM.ai={hasKey:!!r.hasKey,model:""}; ADM.msg="Clave quitada. El asistente sigue funcionando en modo básico."; admRender(); return; }
    if(act.startsWith("gu")&&await admGuideAct(act,+b.dataset.i)) return;
    if(act[0]==="g"&&await admGoalAct(act,+b.dataset.i)) return;
    if(act==="brandp"){ ADM.tab="productos"; ADM.brandF=b.dataset.k; ADM.edit=null; ADM.imp=null; ADM.confirm=null; ADM.msg=""; ADM.link=""; ADM.q=""; ADM.flt="todos"; await admLoad(); window.scrollTo(0,0); return; }
    if(act==="brandback"){ ADM.tab="marcas"; ADM.brandF=""; ADM.edit=null; ADM.imp=null; ADM.confirm=null; ADM.msg=""; ADM.link=""; ADM.q=""; await admLoad(); window.scrollTo(0,0); return; }
    if(act==="tab"){ ADM.tab=b.dataset.k; ADM.brandF=""; ADM.edit=null; ADM.imp=null; ADM.gedit=null; ADM.gconfirm=null; ADM.greset=false; ADM.gdedit=null; ADM.guconfirm=null; ADM.guex=false; ADM.confirm=null; ADM.msg=""; ADM.link=""; ADM.q=""; ADM.flt="todos"; await admLoad(); }
    else if(act==="new"){ ADM.edit={row:null,data:ADM.tab==="productos"&&ADM.brandF?{marca:ADM.brandF}:{}}; ADM.focusNew=true; ADM.msg=""; ADM.link=""; admRender(); }
    else if(act==="newprod"){ ADM.tab="productos"; ADM.edit=null; ADM.msg=""; ADM.link=""; ADM.q=""; ADM.flt="todos"; await admLoad(); ADM.edit={row:null,data:{}}; ADM.focusNew=true; admRender(); }
    else if(act==="edit"){ const r=ADM.rows.find(x=>x._row===row); ADM.edit={row,data:{...r}}; ADM.msg=""; ADM.link=""; admRender(); }
    else if(act==="dup"){ const r=ADM.rows.find(x=>x._row===row); ADM.edit={row:null,data:{...r,nombre:(r.nombre||"")+" (copia)"}}; ADM.focusNew=true; ADM.msg=""; ADM.link=""; admRender(); window.scrollTo(0,0); }
    else if(act==="cancel"){ ADM.edit=null; admRender(); }
    else if(act==="flt"){ ADM.flt=b.dataset.k; admRender(); }
    else if(act==="del"){ ADM.confirm=row; admRender(); }
    else if(act==="delno"){ ADM.confirm=null; admRender(); }
    else if(act==="delyes"){
      ADM.confirm=null; await admApi("delete",{tab:admTab(),row});
      ADM.rows=ADM.rows.filter(x=>x._row!==row); ADM.rows.forEach(x=>{ if(x._row>row) x._row--; });
      ADM.msg="Eliminado."; ADM.link=""; ADM.dirty=true; admRender();
    }
    else if(act==="tgl"){
      const k=b.dataset.k, r=ADM.rows.find(x=>x._row===row); if(!r) return;
      const cur=k==="agotado"?yes(r[k]):k==="oferta"?enOferta(r):!no(r[k]), next=cur?"NO":"SI";
      await admApi("save",{tab:admTab(),row,data:{[k]:next}});
      r[k]=next; ADM.msg="Actualizado."; ADM.link=""; ADM.dirty=true; admRender();
    }
    else if(act==="rmimg"){ const box=b.closest(".imgf"), inp=box.querySelector("[data-imgin]"), had=!!inp.value.trim(); inp.value=""; cutReset(box); box.querySelector("[data-prev]").innerHTML=""; box.querySelector("[data-ups]").textContent=had?"Foto quitada. Tocá «Guardar» para confirmar.":""; }
    else if(act==="copylink"){
      const url=/^https?:/.test(location.protocol)?location.href.split("#")[0]:"";
      if(!url) ADM.msg="Cuando publiques la tienda vas a poder copiar su link desde acá.";
      else ADM.msg=(await copyText(url))?"Link copiado: "+url:"No se pudo copiar. El link de tu tienda es: "+url;
      admRender();
    }
    else if(act==="export"){
      const r=await admApi("read",{tab:CONFIG.TABS.productos}), cols=r.headers.filter(Boolean);
      const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
      const csv="\ufeff"+[cols.map(q).join(",")].concat(r.rows.map(x=>cols.map(c=>q(x[c])).join(","))).join("\r\n");
      const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
      a.download="nutrigoww-productos-"+new Date().toISOString().slice(0,10)+".csv"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),3000); ADM.msg="Copia descargada ("+r.rows.length+" productos)."; admRender();
    }
    else if(act==="out"){ try{ await admApi("logout",{}); }catch(_){} admDropSession(); ADM.rows=[]; ADM.edit=null; ADM.imp=null; ADM.msg=""; ADM.link=""; ADM.tab="inicio"; admRender(); }
  }catch(err){ ADM.err=err.message; ADM.loading=false; admRender(); }
});

/* =====================================================================
   Carrito (guardado en el navegador de cada visitante)
   ===================================================================== */
let cart=[];
try{ cart=JSON.parse(localStorage.getItem("ng_cart")||"[]"); }catch(e){}
const saveCart=()=>{ try{localStorage.setItem("ng_cart",JSON.stringify(cart));}catch(e){} };
function toast(msg,cartLink){
  const t=$("#toast"); t.textContent=msg;
  if(cartLink){ const b=document.createElement("button"); b.type="button"; b.textContent="Ver carrito"; b.onclick=()=>{ t.classList.remove("on"); setCart(true); }; t.append(b); }
  t.classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("on"),cartLink?3200:1800);
}

function addToCart(p,sabor,qty,st,silent){
  if(sinPrecio(p)) return;   // sin precio no se vende: se consulta por WhatsApp
  const key=p.id+"|"+sabor+(st?"|"+st.id:""); const ex=cart.find(i=>i.key===key);
  if(ex) ex.qty+=qty; else cart.push({key,id:p.id,nombre:p.nombre,sabor,precio:p.precio,imagen:p.imagen,qty,st:st?st.id:"",stl:st?st.l:"",stp:st?st.pct:0,stn:st?st.n:0});
  if(!silent){ saveCart(); renderCart(); toast("Agregado al carrito",true); }
  track("carrito",{id:p.id,n:qty});
}
/* ---------- precio con transferencia ---------- */
const tPct=()=>{ const n=Number(String(S.transferencia_desc==null?"":S.transferencia_desc).replace(",",".")); return isFinite(n)?Math.max(0,Math.min(50,Math.round(n*10)/10)):0; };
const tPrice=n=>Math.round(n*(1-tPct()/100));
const tLine=n=>tPct()?`<span class="tprice"><b>${money(tPrice(n))}</b> con transferencia</span>`:"";

/* ---------- entrega: retiro o envío (lo elegido y la dirección quedan en el navegador del cliente) ---------- */
const ENT={mode:""};
try{ ENT.mode=localStorage.getItem("ng_ent")||""; }catch(e){}
const saveEnt=()=>{ try{ localStorage.setItem("ng_ent",ENT.mode); }catch(e){} };
const delivOpts=()=>[!no(S.entrega_retiro)&&"retiro",!no(S.entrega_envio)&&"envio"].filter(Boolean);
const shipBase=()=>{ const v=String(S.envio_costo==null?"":S.envio_costo).trim(); return v===""?null:num(v); };   // null = a coordinar
const freeFrom=()=>num(S.envio_gratis_desde);                                                               // 0 = no hay envío gratis
const retiroLugar=()=>String(S.retiro_lugar||S.direccion||"").trim();
function orderCalc(){
  const cc=cartCalc(), opts=delivOpts();
  const mode=opts.includes(ENT.mode)?ENT.mode:(opts.length===1?opts[0]:"");
  const ff=freeFrom(), base=shipBase(), freeOk=ff>0&&cc.total>=ff;
  let ship=null;   // null = a coordinar (o no corresponde)
  if(mode==="envio") ship=freeOk?0:base;
  const add=mode==="envio"&&ship?ship:0;
  return {...cc, prod:cc.total, opts, mode, ff, freeOk, ship, total:cc.total+add, ttotal:tPct()?tPrice(cc.total)+add:0,
    known:mode==="retiro"||(mode==="envio"&&ship!==null)};
}
const shipTxt=oc=>oc.ship===null?"A coordinar":(oc.ship?money(oc.ship):"Gratis");
// el renglón «Subtotal» solo aparece si después hay algo que sumar o restar; el total dice si falta el envío
const subRow=oc=>oc.disc>0||(oc.mode==="envio"&&oc.ship!==null);
const totLabel=oc=>oc.mode==="envio"&&oc.ship===null?"Total sin envío":(oc.known||oc.disc?"Total":"Subtotal");
function envioInfo(){
  const ff=freeFrom(), base=shipBase(), zona=String(S.envio_zona||"").trim();
  const cost=base===null?"Costo a coordinar":(base?money(base):"Gratis");
  return cost+(ff&&base!==0?`, gratis desde ${money(ff)}`:"")+(zona?`. ${zona}`:"");
}

/* ---------- repetir el último pedido (queda guardado en el navegador del cliente) ---------- */
function lastOrder(){
  let o=null; try{ o=JSON.parse(localStorage.getItem("ng_last")||"null"); }catch(e){}
  if(!o||!Array.isArray(o.items)) return null;
  const items=o.items.map(x=>({p:DATA.productos.find(p=>p.id===x.id),sabor:String(x.sabor||""),qty:Math.max(1,Math.min(99,Math.round(+x.qty)||1))})).filter(x=>x.p&&!x.p.agotado);
  if(!items.length) return null;
  const d=new Date(+o.t||Date.now()), names=[...new Set(items.map(x=>x.p.nombre))];
  return {items, when:d.getDate()+"/"+(d.getMonth()+1), names:names.slice(0,3).join(", ")+(names.length>3?" y más":"")};
}
function repeatLast(){
  const lo=lastOrder(); if(!lo) return;
  lo.items.forEach(x=>addToCart(x.p,x.p.sabores.includes(x.sabor)?x.sabor:(x.p.sabores[0]||""),x.qty,null,true));
  saveCart(); renderCart(); setCart(true);
}
function reorderCard(){
  const lo=lastOrder(); if(!lo) return "";
  return `<section class="blk"><div class="reord home"><p><b>¿Se te está terminando?</b><small>Tu pedido del ${esc(lo.when)}: ${esc(lo.names)}</small></p><button type="button" class="btn" data-reorder="1">Repetir mi pedido</button></div></section>`;
}
document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("[data-reorder]")) repeatLast(); });

function renderCart(){
  const n=cart.reduce((a,i)=>a+i.qty,0), ce=$("#count"); ce.textContent=n;
  if(MOTION&&renderCart.n!=null&&n>renderCart.n){ ce.classList.remove("bump"); void ce.offsetWidth; ce.classList.add("bump"); }
  renderCart.n=n;
  const oc=orderCalc(), has=cart.length>0;
  // barra de envío gratis
  const fb=$("#ffree"), showFree=has&&oc.ff>0&&oc.opts.includes("envio")&&shipBase()!==0;
  fb.hidden=!showFree;
  if(showFree){
    const left=oc.ff-oc.prod;
    $("#ffreeTxt").innerHTML=left>0?`Te faltan <b>${money(left)}</b> para el envío gratis`:`<b>¡Tenés envío gratis!</b>`;
    $("#ffreeBar").style.width=Math.min(100,Math.round(oc.prod/oc.ff*100))+"%";
  }
  // entrega
  $("#ckf").hidden=!has;
  $("#ent").hidden=!oc.opts.length;
  $("#eoRet").hidden=!oc.opts.includes("retiro"); $("#eoEnv").hidden=!oc.opts.includes("envio");
  $("#ent .entopts").classList.toggle("one",oc.opts.length===1);
  const lugar=retiroLugar();
  $("#eoRetTxt").textContent=lugar?`Sin cargo. ${lugar}`:"Sin cargo. Coordinamos el lugar por WhatsApp";
  $("#eoEnvTxt").textContent=envioInfo();
  document.querySelectorAll('#ent input[name="ent"]').forEach(r=>{ r.checked=r.value===oc.mode; });
  const fm=$("#envForm"); fm.hidden=!oc.mode; fm.dataset.mode=oc.mode;
  $("#envTitle").textContent=oc.mode==="retiro"?"Datos para el retiro":"Datos para el envío";
  $("#envNote").textContent=oc.mode==="retiro"?"El día y el horario para retirar los coordinamos por WhatsApp.":"El día y el horario de entrega los coordinamos por WhatsApp.";
  $("#cnWrap").hidden=oc.opts.length>0;   // si hay retiro o envío, nombre y celular van en el formulario
  // resumen
  const row=(l,v,c)=>`<div class="tot${c?" "+c:""}"><span>${l}</span><span>${v}</span></div>`;
  $("#sum").innerHTML=(subRow(oc)?row("Subtotal",money(oc.sub)):"")
    +oc.groups.filter(g=>g.d).map(g=>row(`Descuento stack ${esc(g.l)} (${g.pct}%)`,"−"+money(g.d),"disc")).join("")
    +(oc.mode==="envio"?row("Envío",shipTxt(oc)):"")
    +row(totLabel(oc),money(oc.total),"big")
    +(oc.ttotal?`<p class="ttot">Pagando con transferencia: <b>${money(oc.ttotal)}</b></p>`:"");
  $("#items").innerHTML=has?cart.map((i,idx)=>`
    <div class="it">
      <div class="ph"><span class="ini">${esc(i.nombre.charAt(0))}</span>${imgTag(i.imagen,"",PW)}</div>
      <div><strong>${esc(i.nombre)}</strong>${cartBrand(i)||i.sabor?`<small>${esc([cartBrand(i),i.sabor].filter(Boolean).join(" · "))}</small>`:""}${i.st?`<small class="sttag">Stack ${esc(i.stl)}</small>`:""}
        <div class="itrow"><span class="qty"><button data-d="-1" data-i="${idx}" aria-label="Menos">−</button><span>${i.qty}</span><button data-d="1" data-i="${idx}" aria-label="Más">+</button></span><b>${money(i.precio*i.qty)}</b></div></div>
      <button class="x" data-rm="${idx}" aria-label="Quitar">×</button>
    </div>`).join(""):`<div class="empty" style="margin-top:24px">Tu carrito está vacío.</div>`+((lo=>lo&&yes(S.repetir_pedido)?`<div class="reord"><p><b>¿Repetimos tu último pedido?</b><small>Del ${esc(lo.when)}: ${esc(lo.names)}</small></p><button type="button" class="btn sm" data-reorder="1">Repetir pedido</button></div>`:"")(lastOrder()));
  $("#checkout").disabled=!has; $("#checkout").style.opacity=has?1:.5;
}
$("#items").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b||b.dataset.reorder) return;
  let keepSel="";
  if(b.dataset.d){ const i=+b.dataset.i, it=cart[i]; it.qty+=+b.dataset.d; if(it.qty<1) cart.splice(i,1); else keepSel=`[data-d="${b.dataset.d}"][data-i="${i}"]`; }
  else if(b.dataset.rm!==undefined) cart.splice(+b.dataset.rm,1);
  saveCart(); renderCart();
  // el foco queda en el mismo botón (o en el siguiente) para seguir usando el teclado
  const f=(keepSel&&$("#items "+keepSel))||$("#items [data-rm]")||$("#keep"); if(f) f.focus();
});
const setCart=o=>{
  if(!o) payClose();   // si el chat del pedido estaba abierto, se cierra con el carrito
  document.body.classList.toggle("cart-open",o);
  $("#openCart").setAttribute("aria-expanded",o?"true":"false");
  if(o){ $("#toast").classList.remove("on"); $("#closeCart").focus(); }
  else if($("#drawer").contains(document.activeElement)||$("#payChat").contains(document.activeElement)) $("#openCart").focus();
};
$("#keep").onclick=()=>setCart(false);
try{ $("#cname").value=localStorage.getItem("ng_name")||""; }catch(e){}
$("#cname").addEventListener("input",e=>{ try{ localStorage.setItem("ng_name",e.target.value); }catch(_){} });
$("#openCart").onclick=()=>setCart(true); $("#closeCart").onclick=()=>setCart(false); $("#veil").onclick=()=>setCart(false);
document.addEventListener("keydown",e=>{ if(e.key!=="Escape") return; if(document.body.classList.contains("pay-open")) payClose(true); else setCart(false); });
/* ---------- datos para el envío ----------
   Viajan en el mensaje de WhatsApp. Quedan guardados solo en el navegador del cliente,
   y solo si deja tildado «Guardar mis datos». */
const ENV_F=["nom","ape","tel","dni","mail","calle","num","piso","acl"];
const envGet=()=>Object.fromEntries(ENV_F.map(k=>[k,$("#e_"+k).value.trim()]));
function envSave(){ try{ if($("#e_save").checked) localStorage.setItem("ng_envio",JSON.stringify(envGet())); else localStorage.removeItem("ng_envio"); }catch(e){} }
try{ const o=JSON.parse(localStorage.getItem("ng_envio")||"null"); if(o) ENV_F.forEach(k=>{ if(o[k]) $("#e_"+k).value=String(o[k]); }); }catch(e){}
$("#envForm").addEventListener("input",e=>{ if(e.target.matches("input:not([type=checkbox]),textarea")){ e.target.removeAttribute("aria-invalid"); $("#entErr").hidden=true; envSave(); } });
$("#e_save").addEventListener("change",envSave);
// lo que se pide en cada caso: con retiro, nombre, apellido y celular; con envío, además DNI, email y dirección
const REQ={retiro:["nom","ape","tel"],envio:["nom","ape","tel","dni","mail","calle","num"]};
function envCheck(mode){
  const d=envGet(), bad=[], need=(k,ok,msg)=>{ if(!ok) bad.push([k,msg]); };
  need("nom",d.nom,"Completá tu nombre.");
  need("ape",d.ape,"Completá tu apellido.");
  need("tel",d.tel.replace(/\D/g,"").length>=8,"Revisá el celular: poné el número completo, con la característica.");
  if(mode==="envio"){
    need("dni",/^\d{6,9}$/.test(d.dni.replace(/[.\s-]/g,"")),"Revisá el DNI: solo números, sin puntos.");
    need("mail",/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.mail),"Revisá el email.");
    need("calle",d.calle,"Completá la calle.");
    need("num",d.num,"Completá el número de la casa o del edificio.");
  }
  ENV_F.forEach(k=>$("#e_"+k).removeAttribute("aria-invalid"));
  bad.forEach(([k])=>$("#e_"+k).setAttribute("aria-invalid","true"));
  if(bad.length) return {err:bad.length>1?"Completá los datos marcados en rojo.":bad[0][1], el:$("#e_"+bad[0][0])};
  d.dni=d.dni.replace(/[.\s-]/g,"");
  return {d};
}
// entrega: elegir retiro o envío
document.querySelectorAll('#ent input[name="ent"]').forEach(r=>r.addEventListener("change",()=>{
  ENT.mode=r.value; saveEnt(); $("#entErr").hidden=true;
  ENV_F.forEach(k=>$("#e_"+k).removeAttribute("aria-invalid"));
  renderCart();
  // la lista se acomoda para que se vea el formulario desde arriba (nombre y apellido primero)
  const box=document.querySelector(".dscroll"), top=$("#ent").getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-12;
  box.scrollTo({top,behavior:MOTION?"smooth":"auto"});
  const first=(REQ[r.value]||[]).map(k=>$("#e_"+k)).find(i=>!i.value.trim());
  if(first) setTimeout(()=>first.focus({preventScroll:true}),MOTION?380:0);
}));
function entError(msg,el){
  const er=$("#entErr"); er.textContent=msg; er.hidden=false;
  // el aviso queda arriba del botón Comprar; la lista baja hasta el dato que falta
  const f=el||[...document.querySelectorAll("#ent .eopt")].find(l=>!l.hidden).querySelector("input");
  (el||$("#ent")).scrollIntoView({block:"center",behavior:MOTION?"smooth":"auto"}); f.focus({preventScroll:true});
}
// «Comprar»: revisa la entrega y los datos, y abre el chat del pedido (ahí elige cómo pagar y se abre WhatsApp)
$("#checkout").onclick=()=>{
  if(!cart.length) return;
  if(!S.whatsapp){ toast("Falta configurar el WhatsApp de la tienda"); return; }
  const oc=orderCalc();
  if(oc.opts.length&&!oc.mode){ entError("Elegí cómo querés recibir tu pedido."); return; }
  let env=null;
  if(oc.mode){ const c=envCheck(oc.mode); if(c.err){ entError(c.err,c.el); return; } env=c.d; envSave(); }
  payOpen(oc,env);
};
// el mensaje de WhatsApp: productos, totales, entrega y forma de pago
// la marca de un producto del carrito, para el mensaje y el carrito (vacía si ya está en el nombre)
function cartBrand(i){ const p=DATA.productos.find(x=>x.id===i.id), m=p&&p.marca?String(p.marca).trim():""; return m&&!slug(i.nombre).includes(slug(m))?m:""; }
function orderMsg(oc,env,pay){
  const base=/^https?:/.test(location.protocol)?location.href.split("#")[0]:"";
  const lines=cart.map(i=>`• ${i.qty} x ${i.nombre}${cartBrand(i)?" - "+cartBrand(i):""}${i.sabor?" ("+i.sabor+")":""}${i.st?" [stack "+i.stl+"]":""} — ${money(i.qty*i.precio)}${base?`\n   ${base}#/p/${i.id}`:""}`);
  const nm=env?`${env.nom} ${env.ape}`:$("#cname").value.trim();
  const sums=[];
  if(subRow(oc)) sums.push(`Subtotal: ${money(oc.sub)}`);
  oc.groups.filter(g=>g.d).forEach(g=>sums.push(`Descuento stack ${g.l} (${g.pct}%): −${money(g.d)}`));
  if(oc.mode==="envio") sums.push(`Envío: ${oc.ship===null?"a coordinar":(oc.ship?money(oc.ship):"gratis")}`);
  sums.push(`${totLabel(oc)}: ${money(oc.total)}`);
  if(oc.ttotal&&(!pay||pay.kind==="alias")) sums.push(`Pagando con transferencia (${tPct()}% off): ${money(oc.ttotal)}`);
  const lugar=retiroLugar();
  const ent=!env?"":oc.mode==="retiro"
    ?[`Entrega: retiro${lugar?` (${lugar})`:""}`,`Nombre: ${env.nom} ${env.ape}`,`Celular: ${env.tel}`,`Día y horario: a coordinar por WhatsApp`].join("\n")
    :[`Entrega: envío a domicilio`,`Nombre: ${env.nom} ${env.ape}`,`Celular: ${env.tel}`,`DNI: ${env.dni}`,`Email: ${env.mail}`,
      `Dirección: ${env.calle} ${env.num}${env.piso?`, piso/depto ${env.piso}`:""}`].concat(env.acl?[`Aclaraciones: ${env.acl}`]:[],[`Día y horario: a coordinar por WhatsApp`]).join("\n");
  const pg=payLines(oc,pay);
  return `Hola ${S.nombre}${nm?`, soy ${nm}.`:","} ${nm?"Quiero":"quiero"} hacer este pedido:\n\n${lines.join("\n")}\n\n${sums.join("\n")}${ent?"\n\n"+ent:""}${pg.length?"\n\n"+pg.join("\n"):""}`;
}

/* =====================================================================
   Chat del pedido: se abre al tocar «Comprar» (encima del carrito).
   Pregunta cómo va a pagar el cliente; con Mercado Pago o transferencia le muestra el alias
   (Config > pago_alias, más CBU y titular si están) con botón para copiarlo, y después abre
   WhatsApp con el pedido y la forma de pago. Los medios salen de panel > Tienda > Medios que aceptás.
   ===================================================================== */
const PC={order:null,choice:null,run:0};   // run: cada paso nuevo invalida los mensajes que estaban «escribiéndose»
const payAlias=()=>String(S.pago_alias||"").trim();
const WA_ICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 19.4l1-3.5a7.9 7.9 0 1 1 2.9 2.6z"/><path d="M9.3 8.7c.2-.5.5-.6.8-.6h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.5 2.1 2.7 2.7l.6-.5c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.6.8-.6.3-1.6.3-2.9-.3a8.4 8.4 0 0 1-3.6-3.6c-.6-1.3-.6-2.3-.3-2.9z"/></svg>`;
function payOptions(oc){
  const acc=payList().map(x=>({t:x,n:nrm(x)})), any=re=>acc.some(a=>re.test(a.n));
  const RX={cash:/efectivo|contado/,mp:/mercado ?pago/,card:/tarjeta|credito|debito|visa|master/,cripto:/cripto|bitcoin|usdt|btc/};
  // billeteras y bancos que aceptás (Ualá, Cuenta DNI…): se nombran en «Transferencia»
  const wallets=acc.filter(a=>!Object.values(RX).some(r=>r.test(a.n))&&!/transferencia|banco|billetera/.test(a.n)).map(a=>a.t);
  const a=payAlias(), none=!acc.length;   // sin lista en el panel: Mercado Pago, transferencia y efectivo
  const out=[
    {id:"mp",l:"Mercado Pago",s:a?"Transferís al alias desde la app":"Te pasamos los datos por WhatsApp",kind:a?"alias":"wa"},
    {id:"tr",l:"Transferencia",s:"Desde "+(wallets.length?wallets.slice(0,3).join(", "):"Ualá, Cuenta DNI")+", tu banco o cualquier billetera",kind:a?"alias":"wa"}
  ];
  if(none||any(RX.cash)) out.push({id:"ef",l:"Efectivo",s:oc.mode==="envio"?"Pagás cuando te llega el pedido":oc.mode==="retiro"?"Pagás cuando lo retirás":"Al retirar o al recibir el pedido",kind:"cash"});
  if(any(RX.card)) out.push({id:"tj",l:"Tarjeta",s:"Te mandamos el link de pago por WhatsApp",kind:"wa"});
  if(any(RX.cripto)) out.push({id:"cr",l:"Cripto",s:"Te pasamos los datos por WhatsApp",kind:"wa"});
  return out;
}
// lo que dice el mensaje de WhatsApp sobre el pago
function payLines(oc,o){
  if(!o) return [];
  const a=payAlias();
  if(o.kind==="alias") return [`Pago: ${o.id==="mp"?"Mercado Pago":"transferencia"}${a?` al alias ${a}`:""}`,"Te mando el comprobante por acá."];
  if(o.kind==="cash") return [`Pago: efectivo${oc.mode==="envio"?" al recibir el pedido":oc.mode==="retiro"?" al retirar":""}`];
  return [`Pago: ${o.l.toLowerCase()}. ${o.id==="tj"?"Pasame el link de pago, por favor.":"Pasame los datos para pagar, por favor."}`];
}
// alias (y CBU / titular, si están) con botón para copiar: en el chat del pedido y en el asistente
function aliasCard(){
  const a=payAlias(), cbu=String(S.pago_cbu||"").replace(/\s/g,""), tit=String(S.pago_titular||"").trim();
  if(!a&&!cbu) return "";
  const row=(l,v,al)=>`<div class="pcrow"><span><small>${l}</small><b>${esc(v)}</b></span><button type="button" class="pccopy" data-copy="${esc(v)}" aria-label="${al}">Copiar</button></div>`;
  return `<div class="pcard">${a?row("Alias",a,"Copiar alias"):""}${cbu?row("CBU / CVU",cbu,"Copiar CBU"):""}${tit?`<p class="pctit">Titular: <b>${esc(tit)}</b></p>`:""}</div>`;
}
// preguntas sobre cómo pagar: las contesta el asistente con los datos de Config (ver aiAsk)
const PAY_Q=/\b(alias|cbu|cvu)\b|transfer|mercado ?pago|efectivo|medios? de pago|formas? de pago|como (te |les )?(pago|abono)|con que (pago|abono)|puedo pagar|se puede pagar|billetera|uala|cuenta dni|tarjeta|cuotas/;
function payAnswer(){
  const pl=payList().map(x=>/^(efectivo|transferencia|tarjeta|cripto)/i.test(x)?x.toLowerCase():x), a=payAlias();
  const y=l=>l.length>1?l.slice(0,-1).join(", ")+" y "+l[l.length-1]:l.join("");
  const p=[pl.length?`Podés pagar con ${y(pl)}.`:"Podés pagar en efectivo, con Mercado Pago o por transferencia."];
  if(a) p.push(`Para Mercado Pago o transferencia (desde cualquier banco o billetera) el alias es ${a}.`);
  if(tPct()) p.push(`Pagando con transferencia tenés ${tPct()}% off.`);
  p.push("Cuando tengas el pedido listo, tocá «Comprar» en el carrito: ahí elegís cómo pagar y te abrimos WhatsApp.");
  return p.join(" ");
}
async function copyText(t){
  try{ if(navigator.clipboard&&window.isSecureContext){ await navigator.clipboard.writeText(t); return true; } }catch(e){}
  try{ const x=document.createElement("textarea"); x.value=t; x.setAttribute("readonly",""); x.style.cssText="position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(x); x.select(); x.setSelectionRange(0,t.length); const ok=document.execCommand("copy"); x.remove(); return ok; }catch(e){ return false; }
}
document.addEventListener("click",async e=>{
  const b=e.target.closest&&e.target.closest("[data-copy]"); if(!b) return;
  const ok=await copyText(b.dataset.copy);
  b.textContent=ok?"¡Copiado!":"Copialo a mano"; b.classList.toggle("ok",ok);
  clearTimeout(b._t); b._t=setTimeout(()=>{ b.textContent="Copiar"; b.classList.remove("ok"); },2200);
});
// mensajes del chat (el bot «escribe» medio segundo antes de cada mensaje, salvo con menos movimiento)
function pcMsg(who,text,html){
  const box=$("#pcMsgs"), m=document.createElement("div"); m.className="aim "+(who==="me"?"me":"bot");
  const p=document.createElement("p"); p.textContent=text; m.appendChild(p);
  if(html) m.insertAdjacentHTML("beforeend",html);
  box.appendChild(m); box.scrollTop=box.scrollHeight; return m;
}
async function pcBot(text,html){
  const run=PC.run;
  if(MOTION){
    const t=pcMsg("bot",""); t.classList.add("typing"); t.firstChild.innerHTML="<i></i><i></i><i></i>"; t.setAttribute("aria-hidden","true");
    await new Promise(r=>setTimeout(r,520)); t.remove();
  }
  return run===PC.run?pcMsg("bot",text,html):null;   // null: se cerró o se cambió de paso mientras «escribía»
}
function pcOptions(){
  $("#pcActs").innerHTML=`<p class="pclbl" id="pcLbl">Elegí cómo pagar</p><div class="pcopts" role="group" aria-labelledby="pcLbl">${payOptions(PC.order.oc).map(o=>`<button type="button" class="pcopt" data-pay="${o.id}"><b>${esc(o.l)}</b><small>${esc(o.s)}</small></button>`).join("")}</div>`;
  const f=$("#pcActs .pcopt"); if(f) f.focus({preventScroll:true});
}
async function payOpen(oc,env){
  PC.order={oc,env}; PC.choice=null; const run=++PC.run;
  $("#pcMsgs").innerHTML=""; $("#pcActs").innerHTML="";
  $("#pcName").textContent=S.nombre; $("#pcAv").textContent=String(S.nombre||"N").charAt(0).toUpperCase();
  document.body.classList.add("pay-open"); $("#payChat").setAttribute("aria-hidden","false"); $("#pcClose").focus();
  const n=cart.reduce((a,i)=>a+i.qty,0), nom=env?env.nom:$("#cname").value.trim().split(/\s+/)[0];
  const ship=oc.mode==="envio"&&oc.ship===null?" más el envío, que coordinamos por WhatsApp":"";
  if(!await pcBot(`¡Ya casi${nom?", "+nom:""}! Tu pedido: ${n} ${n===1?"producto":"productos"} por ${money(oc.total)}${ship}.`)) return;
  if(!await pcBot("¿Cómo querés pagar?")||run!==PC.run) return;
  pcOptions();
}
async function pcPick(id){
  const oc=PC.order.oc, o=payOptions(oc).find(x=>x.id===id); if(!o) return;
  PC.choice=o; const run=++PC.run;
  $("#pcActs").innerHTML=""; pcMsg("me",o.l);
  let ok;
  if(o.kind==="alias"){
    const ship=oc.mode==="envio"&&oc.ship===null?" (más el envío)":"";
    ok=await pcBot(`Perfecto. Transferí ${money(oc.ttotal||oc.total)}${oc.ttotal?` (ya con el ${tPct()}% off por transferencia)`:""}${ship} a este alias:`,aliasCard());
    ok=ok&&await pcBot(`${o.id==="mp"?"Abrí Mercado Pago, tocá «Transferir» y pegá el alias.":"Podés transferir desde cualquier banco o billetera: Ualá, Cuenta DNI, Brubank, la que uses."} Después mandanos el comprobante por WhatsApp.`);
  } else if(o.kind==="cash"){
    ok=await pcBot(`Dale. Pagás ${money(oc.total)} en efectivo ${oc.mode==="envio"?"cuando te llega el pedido":oc.mode==="retiro"?"cuando lo retirás":"al recibir tu pedido"}.`);
  } else ok=await pcBot(`Dale. Te pasamos ${o.id==="tj"?"el link de pago":"los datos para pagar"} por WhatsApp.`);
  if(!ok||run!==PC.run) return;
  $("#pcActs").innerHTML=`<button type="button" class="btn pcwa" data-pcsend="1">${WA_ICO}Enviar pedido por WhatsApp</button><button type="button" class="pclink" data-pcback="1">Cambiar la forma de pago</button>`;
  $("#pcActs .pcwa").focus({preventScroll:true});
}
async function pcRepick(){
  PC.choice=null; ++PC.run; $("#pcActs").innerHTML="";
  if(await pcBot("Sin problema. ¿Cómo querés pagar?")) pcOptions();
}
function pcSend(){
  const {oc,env}=PC.order, o=PC.choice;
  const url=`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(orderMsg(oc,env,o))}`;
  try{ localStorage.setItem("ng_last",JSON.stringify({t:Date.now(),items:cart.map(i=>({id:i.id,sabor:i.sabor,qty:i.qty}))})); }catch(e){}
  track("compra",{monto:oc.prod,items:cart.map(i=>({id:i.id,n:i.qty}))}); flushTrack(true);
  window.open(url,"_blank","noopener");
  ++PC.run; $("#pcActs").innerHTML="";
  pcBot(`¡Listo! Te abrimos WhatsApp con tu pedido: mandá el mensaje y te respondemos a la brevedad.${o&&o.kind==="alias"?" No te olvides del comprobante.":""}`).then(m=>{
    if(m) $("#pcActs").innerHTML=`<a class="btn out pcwa" href="${esc(url)}" target="_blank" rel="noopener">${WA_ICO}¿No se abrió? Abrir WhatsApp</a><button type="button" class="pclink" data-pcdone="1">Volver a la tienda</button>`;
  });
}
function payClose(focus){
  if(!document.body.classList.contains("pay-open")) return;
  ++PC.run; document.body.classList.remove("pay-open"); $("#payChat").setAttribute("aria-hidden","true");
  if(focus) $("#checkout").focus();
}
$("#pcClose").onclick=()=>payClose(true);
$("#payChat").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.pay) pcPick(b.dataset.pay);
  else if(b.dataset.pcsend) pcSend();
  else if(b.dataset.pcback) pcRepick();
  else if(b.dataset.pcdone) setCart(false);
});

renderCart();
init();

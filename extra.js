// ---------- Música activada desde el primer toque ----------
document.addEventListener("click",e=>{
  if(!e.target.closest("#musica")&&!audio)musica();
  audio?.resume();
},true);

// ---------- Carta: correcciones y cortes por oraciones ----------
const texto=CARTA.join("\n\n")
  .replace(/\s*\(sí, todavía suena raro contar hasta dos\)/,"")
  .replace("simples adornos","adornos")
  .replace(" que terminó siendo tu sello","")
  .replace("me avisaste que adentro venían tus mensajes","me avisaste que podía abrirlos")
  .replace("y el paseo por el Prado con ese picnic","y ese día con ese picnic")
  .replace("en la madrugada del 25 de diciembre","en la mañana del 24 de diciembre");
HOJAS.length=0;
for(const parrafo of texto.split(/\n\s*\n/)){
  const frases=[];
  for(const f of parrafo.match(/[^.!?]+(?:[.!?]+["”)]*|$)\s*/g)){
    if(frases.length&&/^[a-záéíóúñ]/.test(f))frases[frases.length-1]+=f;
    else frases.push(f);
  }
  let h="";
  for(const f of frases){
    if(h&&(h+f).length>280){HOJAS.push(h.trim());h=""}
    h+=f;
  }
  HOJAS.push(h.trim());
}
HOJAS.splice(0,2,HOJAS[0]+"\n\n"+HOJAS[1]);
const i0=HOJAS.findIndex(h=>h.startsWith("Si miro atrás"));
if(i0>=0)HOJAS.splice(i0,0,"Recapitulemos lo que vivimos...");

// ---------- Dibujos y efectos ----------
Object.assign(C,{a:"#5ab0ff",c:"#a0663a",g:"#9a9aaa",y:"#ffd93d"});
Object.assign(D,{
  sol:["y..yy..y",".yyyyyy.",".yyyyyy.","yyyyyyyy","yyyyyyyy",".yyyyyy.",".yyyyyy.","y..yy..y"],
  nubes:["...ggg....","..gggggg..",".gggggggg.","gggggggggg",".gggggggg."],
  paraguas:["...aaaa...",".aaaaaaaa.","aaaaaaaaaa","a..abba..a","....bb....","....bb....","..b.bb....","..bbb....."],
  mate:["......b.","......b.",".....b..","cvvvvbvc","cccccccc",".cccccc.","..cccc.."],
  uva:["....c...","...cvv..",".mm.mm..","mmmmmmm.",".mm.mm..","..mmm...","...m...."],
  cable:["bbbb......","b..b......","b..bbbbb..",".......b..","...bbbbb..","...b......","..bbb.....","..bbb....."],
  corazon:[".rr..rr.","rrrrrrrr","rrrrrrrr",".rrrrrr.","..rrrr..","...rr..."],
  teleferico:["gggggggggg","....gg....","..mmmmmm..",".mbbmmbbm.",".mbbmmbbm.",".mmmmmmmm.","..mmmmmm.."],
  audifonos:["..gggg..",".g....g.","g......g","rr....rr","rr....rr","rr....rr"]
});
const fx=document.createElement("div");
fx.style.cssText="position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:5";
document.body.append(fx);

function cae(color,w,h,cuantos,ms){
  for(let n=0;n<cuantos;n++){
    const i=document.createElement("i");
    i.style.cssText=`position:absolute;top:-20px;left:${Math.random()*100}%;width:${w}px;height:${h}px;background:${color};opacity:.7`;
    fx.append(i);
    i.animate([{transform:"translateY(0)"},{transform:"translateY(105vh)"}],{duration:ms*(.8+Math.random()*.5),delay:-Math.random()*ms,iterations:Infinity});
  }
}
let puestos=0;
function aparece(nombre){
  const e=document.createElement("div"),lado=puestos%2?"right":"left";
  e.innerHTML=svg(D[nombre]);
  e.style.cssText=`position:absolute;width:100px;top:${7+Math.floor(puestos/2)*16}%;${lado}:6%`;
  puestos++;
  fx.append(e);
  e.animate([{transform:"scale(0)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:500});
  e.animate([{translate:"0 0"},{translate:"0 -10px"}],{duration:700,iterations:Infinity,direction:"alternate"});
}
const EFECTOS=[
  [/lluvia/i,()=>cae("#5ab0ff",3,16,70,900)],
  [/granizo|Nochebuena/i,()=>cae("#fff",6,6,60,2200)],
  [/nublados/i,()=>aparece("nubes")],
  [/sol fuerte/i,()=>aparece("sol")],
  [/cable/i,()=>aparece("cable")],
  [/\bmate\b/i,()=>aparece("mate")],
  [/ranita|\brana\b/i,()=>aparece("rana")],
  [/paraguas/i,()=>aparece("paraguas")],
  [/\brosa\b/i,()=>aparece("rosa")],
  [/Teleférico/i,()=>aparece("teleferico")],
  [/beso|te quiero/i,()=>aparece("corazon")],
  [/audífonos/i,()=>aparece("audifonos")],
  [/\buva\b/i,()=>aparece("uva")]
];
function limpiar(){fx.replaceChildren();puestos=0}

// ---------- El avatar narra la carta y se acerca ----------
const retrato=$(".retrato");
retrato.style.cssText="display:block;margin:0 auto 8px;max-width:100%;transition:height 1s steps(10)";
$(".hoja").style.cssText="height:auto;min-height:24svh;max-height:42svh;font-size:21px;line-height:1.55";

hoja=function(n){
  pag=n;clearInterval(reloj);limpiar();
  const t=HOJAS[n],cerca=t.startsWith("Recapitulemos")||n%3===2||n===HOJAS.length-1;
  retrato.style.height=cerca?"36svh":"20svh";
  retrato.src=`personaje/${cerca&&n%2?"happy":"normal"}.gif`;
  const pendientes=EFECTOS.map(([r,f])=>({en:t.search(r),f})).filter(e=>e.en>=0);
  $("#num").textContent=`${n+1} / ${HOJAS.length}`;
  $("#atras").disabled=!n;
  $(".hoja").scrollTop=0;
  let i=0;
  reloj=setInterval(()=>{
    $("#texto").textContent=t.slice(0,++i);
    pendientes.forEach(e=>{if(e.en===i-1)e.f()});
    if(i%4===0)nota(84,0,.04,.012);
    if(i>=t.length)clearInterval(reloj);
  },30);
};

// ---------- Pelea clara y con barras de vida ----------
FRASES.splice(0,4,
  "Le hablas sin filtros. La Distancia ataca con lluvia.",
  "Intentas abrazar. La Distancia levanta muros.",
  "Le ofreces mate. La Distancia gira confundida.",
  "Muestras la rosa. La Distancia lanza todo lo que tiene.");
const reposoAntes=reposo;
reposo=m=>reposoAntes(m.replace("* ",""));
pad.textContent="Arrastra tu dedo aquí para moverte";
$("#aviso").style.cssText="text-align:center;font-size:20px;min-height:76px";

const fila=$("#hp").parentElement;
fila.firstChild.textContent="Francin   Vida ";
fila.lastChild.textContent=" de 20";
const barra=document.createElement("div"),relleno=document.createElement("div");
barra.style.cssText="height:20px;border:3px solid #fff;margin:4px auto;max-width:340px;background:#400";
relleno.style.cssText="height:100%;width:100%;background:#ffe14d;transition:width .2s";
barra.append(relleno);fila.after(barra);
new MutationObserver(()=>{
  const v=+$("#hp").textContent;
  relleno.style.width=v*5+"%";
  relleno.style.background=v>8?"#ffe14d":"#e3314d";
}).observe($("#hp"),{childList:true,characterData:true,subtree:true});
$("#dist").style.cssText="width:180px;height:18px;vertical-align:middle";

// ---------- Final: guardar la partida ----------
const final=$("#final"),msj=final.querySelector(".dialogo"),otra=final.querySelector("[data-ir]");
msj.style.whiteSpace="pre-wrap";
const opciones=document.createElement("div");
opciones.innerHTML='<button>Sí</button> <button>Todavía no</button>';
msj.after(opciones);
const [si,no]=opciones.children;

si.onclick=()=>{
  opciones.hidden=true;
  [72,76,79,84].forEach((n,i)=>nota(n,i*.12,.5));
  escribir(msj,"Partida guardada.\n\nInventario: una rosa que no se marchita, un vale por un mate calientito y una carta.\n\nPróximo capítulo: cinco minutos, diez, o una tarde entera sin mirar el reloj.");
  ["rosa","mate","corazon"].forEach((d,i)=>setTimeout(()=>{if(!final.hidden)aparece(d)},i*700));
  otra.hidden=false;
};
no.onclick=()=>escribir(msj,"Está bien, no hay prisa. La partida te espera.");

// ---------- Cambio de pantalla ----------
const irAntes=ir;
ir=function(id){
  limpiar();
  if(id==="final"){opciones.hidden=false;otra.hidden=true}
  irAntes(id);
};



// ---------- Rosa azul ----------
C.d="#1f4fb0";
D.rosa=D.rosa.map(f=>f.replace(/r/g,"a").replace(/o/g,"d"));
document.querySelectorAll('[data-dibujo="rosa"]').forEach(e=>e.innerHTML=svg(D.rosa));


// ---------- Ajustar la pelea a la pantalla ----------
const ajuste=document.createElement("style");
ajuste.textContent=`
main:has(#batalla:not([hidden])){height:100svh;min-height:0;padding:1svh 12px;overflow:hidden}
#batalla .enemigo{width:min(170px,16svh)!important}
#batalla p{margin:.6svh 0!important;font-size:min(18px,2.4svh)}
#aviso{min-height:10svh!important;font-size:min(20px,2.4svh)!important;padding:.8svh 8px;line-height:1.4}
#arena{width:min(100%,40svh)!important;max-width:100%!important;height:auto}
#batalla #arena + div{height:12svh!important;margin-top:.8svh!important;font-size:min(18px,2.3svh)}
#batalla #menu{gap:.8svh}
#menu button{min-height:6svh;padding:0;font-size:min(18px,2.4svh)}
#hp{font-size:inherit}
#batalla p + div:not(#menu){height:min(20px,2.4svh)!important;margin:.5svh auto!important}
`;
document.head.append(ajuste);

const reposoVida=reposo;
reposo=m=>reposoVida(m.replace("Tu HP","Tu vida").replace("Recuperas HP","Recuperas vida"));

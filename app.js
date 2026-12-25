const $=s=>document.querySelector(s);

// ---------- Pixel art ----------
const D={
  regalo:["..bb..bb..",".b..bb..b.","..bbbbbb..","rrrrbbrrrr","rrrrbbrrrr",".rrrbbrrr.",".rrrbbrrr.",".rrrbbrrr."],
  rosa:["...rrrr...","..rrorrr..",".rroorror.",".rorrroor.",".rroooorr.","..rrrrrr..","v..rrrr..v","vvv.vv.vvv",".vvvvvvvv.","....vv...."],
  rana:[".vv....vv.","vbbv..vbbv","vbnvvvvbnv","vvvvvvvvvv","vrvvvvvvrv","vvnnnnnnvv",".vvvvvvvv.","vv.vvvv.vv"],
  sobre:["bbbbbbbbbb","bnbbbbbbnb","bbnbbbbnbb","bbbnrrnbbb","bbbbrrbbbb","bbbbbbbbbb"],
  nube:["..m..........m..","..mm........mm..","...mmmmmmmmmm...","..mmmmmmmmmmmm..",".mmbbbmmmmbbbmm.","mmmbrbmmmmbrbmmm","mmmmmmmmmmmmmmmm","mm.mbnbnbnbm.mm.","m..mnbnbnbnm..m.","....mmmmmmmm....","...mm..mm..mm..."]
};
const C={r:"#e3314d",o:"#7a0f22",v:"#3f9b63",b:"#fff",n:"#10251a",m:"#8a6bd1"};
const svg=d=>`<svg viewBox="0 0 ${d[0].length} ${d.length}">`+d.map((f,y)=>[...f].map((c,x)=>C[c]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${C[c]}"/>`:"").join("")).join("")+"</svg>";
document.querySelectorAll("[data-dibujo]").forEach(e=>e.innerHTML=svg(D[e.dataset.dibujo]));

// ---------- Música ----------
let audio,canal,bucle,tema="paz";
function nota(m,t=0,d=.2,v=.04,tipo="square",destino){
  if(!audio)return;
  const o=audio.createOscillator(),g=audio.createGain();
  t+=audio.currentTime;
  o.type=tipo;o.frequency.value=440*2**((m-69)/12);
  g.gain.setValueAtTime(.001,t);
  g.gain.linearRampToValueAtTime(v,t+.02);
  g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(destino||audio.destination);o.start(t);o.stop(t+d+.05);
}
// Noche de paz completa: nota:duración, en compás de 3/4
const PAZ="67:1.5 69:.5 67:1 64:3 67:1.5 69:.5 67:1 64:3 74:2 74:1 71:3 72:2 72:1 67:3 69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 74:2 74:1 77:1.5 74:.5 71:1 72:3 76:3 72:1 67:1 64:1 67:1.5 65:.5 62:1 60:6".split(" ").map(s=>s.split(":").map(Number));
const BAJOS=[48,48,48,48,43,43,48,48,41,41,48,48,41,41,48,48,43,43,48,48,48,43,48,48];
function sonar(){
  clearTimeout(bucle);
  if(canal)canal.disconnect();
  if(!audio)return;
  canal=audio.createGain();canal.connect(audio.destination);
  let largo;
  if(tema==="paz"){
    const p=.62;let t=.1;
    PAZ.forEach(([n,d])=>{nota(n,t,d*p*1.15,.09,"triangle",canal);t+=d*p});
    BAJOS.forEach((b,i)=>[0,7,12].forEach((s,k)=>nota(b+s,.1+(i*3+k)*p,p*1.4,k?.025:.06,"sine",canal)));
    largo=t+1.5;
  }else{
    // Tema de batalla, rápido y sincopado
    const p=.11,raiz=[45,45,41,43],mel=[69,0,72,76,0,74,72,0,69,72,0,67,69,0,0,64];
    for(let c=0;c<4;c++)for(let i=0;i<16;i++){
      const t=.05+(c*16+i)*p;
      if(i%2===0)nota(raiz[c]+(i%4?12:0),t,p*1.6,.07,"triangle",canal);
      if(mel[i])nota(mel[i]+(c===3?-2:0),t,p*1.8,.03,"square",canal);
      if(i%4===2)nota(96,t,.03,.012,"square",canal);
    }
    largo=64*p;
  }
  bucle=setTimeout(sonar,largo*1000);
}
function musica(){
  if(audio){clearTimeout(bucle);audio.close();audio=canal=null}
  else{audio=new AudioContext();sonar()}
}
$("#musica").onclick=musica;
function cambiar(t){if(t!==tema){tema=t;sonar()}}

// ---------- Texto y pantallas ----------
let reloj,anim;
function escribir(el,t){
  clearInterval(reloj);let i=0;
  reloj=setInterval(()=>{
    el.textContent=t.slice(0,++i);
    if(i%4===0)nota(84,0,.04,.015);
    if(i>=t.length)clearInterval(reloj);
  },25);
}
function ir(id){
  clearInterval(reloj);cancelAnimationFrame(anim);
  document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==id);
  const d=$(`#${id} .dialogo`);if(d){d.textContent="";escribir(d,d.dataset.texto)}
  cambiar(id==="batalla"?"batalla":"paz");
  if(id==="batalla")empezar();
  if(id==="carta")hoja(0);
  scrollTo(0,0);
}
document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>{
  if(b.closest("#intro")&&!audio)musica();
  nota(76);ir(b.dataset.ir);
});

// ---------- Carta ----------
const HOJAS=CARTA.join("\n\n").match(/[\s\S]{1,260}(\s|$)/g).map(t=>t.trim());
let pag=0;
function hoja(n){
  pag=n;escribir($("#texto"),HOJAS[n]);
  $("#num").textContent=`${n+1} / ${HOJAS.length}`;
  $("#atras").disabled=!n;
}
$("#sigue").onclick=()=>pag<HOJAS.length-1?hoja(pag+1):ir("final");
$("#atras").onclick=()=>hoja(pag-1);

// ---------- Batalla ----------
const lienzo=$("#arena"),x=lienzo.getContext("2d"),menu=$("#menu"),botones=[...menu.children];
lienzo.height=200;lienzo.style.maxWidth="420px";
const pad=document.createElement("div");
pad.textContent="✥ Arrastra aquí para moverte";
pad.style.cssText="height:120px;margin-top:8px;border:3px dashed #888;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none";
lienzo.after(pad);
const enemigo=$(".enemigo");
enemigo.style.width="170px";

const FRASES=["* Le hablas sin filtros. «¿Palabras simples? ¡Toma lluvia!»","* Intentas abrazar. La Distancia levanta muros.","* Ofreces mate. La Distancia gira, confundida.","* Muestras la rosa. ¡La Distancia lo lanza TODO!"];
const DURA=[540,600,660,780];
let rana,balas,hp,turno,t,activo,inv;

function reposo(msg){
  activo=false;balas=[];rana={x:120,y:150};
  menu.hidden=false;pad.hidden=true;
  botones.forEach((b,i)=>b.disabled=i!==turno);
  $("#aviso").textContent=msg;pintar();
}
function empezar(){
  hp=20;turno=0;$("#hp").textContent=hp;$("#dist").value=100;
  enemigo.style.transform="";
  reposo("* ¡La Distancia aparece!");
}
const bala=(px,py,vx,vy,w=8,h=8,extra={})=>balas.push({x:px,y:py,vx,vy,w,h,espera:0,vida:600,...extra});

const PATRONES=[
  // 1: lluvia y disparos dirigidos
  ()=>{
    if(t%10===0)bala(Math.random()*232,-10,(Math.random()-.5),1.8+Math.random(),6,11);
    if(t%55===0){const px=t%110?0:232,a=Math.atan2(rana.y,rana.x-px);bala(px,0,Math.cos(a)*2.6,Math.sin(a)*2.6,10,10)}
  },
  // 2: muros con hueco y rayos
  ()=>{
    if(t%65===0){
      const hueco=25+Math.random()*110,izq=(t/65)%2;
      for(let py=0;py<200;py+=12)if(py<hueco||py>hueco+46)bala(izq?-10:240,py,izq?1.9:-1.9,0,10,10);
    }
    if(t%100===50)bala(rana.x-9,0,0,0,18,200,{espera:45,vida:20});
  },
  // 3: espiral y anillos
  ()=>{
    if(t%7===0){const a=t*.063;bala(116,30,Math.cos(a)*1.7,Math.sin(a)*1.7)}
    if(t%90===0)for(let i=0;i<16;i++){const a=i*.393+t;bala(116,30,Math.cos(a)*1.35,Math.sin(a)*1.35,6,6)}
  },
  // 4: fase final
  ()=>{
    if(t<260)PATRONES[0]();
    else if(t<520)PATRONES[1]();
    else PATRONES[2]();
    if(t%80===40)bala(0,rana.y-8,0,0,240,16,{espera:40,vida:18});
  }
];

function pintar(){
  x.fillStyle="#000";x.fillRect(0,0,240,200);
  balas.forEach(b=>{
    x.fillStyle=b.espera>0?"rgba(227,49,77,.3)":b.w>100||b.h>100?"#fff":"#b394ff";
    x.fillRect(b.x|0,b.y|0,b.w,b.h);
  });
  if(!activo||inv<=0||(inv>>2)%2)
    D.rana.forEach((f,j)=>[...f].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect((rana.x|0)-10+i*2,(rana.y|0)-8+j*2,2,2)}}));
}
function paso(){
  t++;inv--;
  if(t<DURA[turno]-90)PATRONES[turno]();
  for(const b of balas){
    if(b.espera>0){b.espera--;continue}
    b.x+=b.vx;b.y+=b.vy;b.vida--;
    if(inv<=0&&rana.x+6>b.x&&rana.x-6<b.x+b.w&&rana.y+5>b.y&&rana.y-5<b.y+b.h){
      hp=Math.max(0,hp-4);inv=45;$("#hp").textContent=hp;
      nota(40,0,.25,.09);navigator.vibrate?.(60);
      lienzo.animate([{translate:"-6px"},{translate:"6px"},{translate:"0"}],150);
    }
  }
  balas=balas.filter(b=>b.vida>0&&b.x>-20&&b.x<260&&b.y>-20&&b.y<220);
}
function atacar(){
  t=0;inv=0;balas=[];activo=true;
  menu.hidden=true;pad.hidden=false;
  let antes=performance.now(),resto=0;
  const ciclo=ahora=>{
    // velocidad igual en pantallas de 60 o 120 Hz
    resto+=Math.min(100,ahora-antes);antes=ahora;
    while(resto>=1000/60&&hp>0&&t<DURA[turno]){paso();resto-=1000/60}
    pintar();
    if(hp<=0){
      hp=20;$("#hp").textContent=hp;
      reposo("* No te rindas, Francin. Tu HP se restauró. Inténtalo otra vez.");
      return;
    }
    if(t<DURA[turno]){anim=requestAnimationFrame(ciclo);return}
    turno++;$("#dist").value=100-25*turno;
    enemigo.style.transform=`scale(${1-turno*.15})`;
    [72,76,79].forEach((n,i)=>nota(n,i*.1,.3));
    if(turno===4){ir("premio");return}
    hp=Math.min(20,hp+8);$("#hp").textContent=hp;
    reposo("* ¡Resististe! La Distancia se encoge. Recuperas HP.");
  };
  anim=requestAnimationFrame(ciclo);
}
botones.forEach((b,i)=>b.onclick=()=>{
  menu.hidden=true;pad.hidden=false;
  escribir($("#aviso"),FRASES[i]);nota(72);
  setTimeout(()=>{if(!$("#batalla").hidden&&!activo)atacar()},1800);
});

// Control táctil: la ranita sigue el movimiento del dedo, sin taparse
[lienzo,pad].forEach(zona=>{
  let p=null;
  zona.onpointerdown=e=>{p=[e.clientX,e.clientY];zona.setPointerCapture(e.pointerId)};
  zona.onpointermove=e=>{
    if(!p||!activo)return;
    const k=240/lienzo.getBoundingClientRect().width*1.3;
    rana.x=Math.max(10,Math.min(230,rana.x+(e.clientX-p[0])*k));
    rana.y=Math.max(8,Math.min(192,rana.y+(e.clientY-p[1])*k));
    p=[e.clientX,e.clientY];
  };
  zona.onpointerup=zona.onpointercancel=()=>p=null;
});

ir("intro");

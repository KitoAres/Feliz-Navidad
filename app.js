const $=s=>document.querySelector(s);

// Dibujos en pixeles
const D={
  regalo:["..bb..bb..",".b..bb..b.","..bbbbbb..","rrrrbbrrrr","rrrrbbrrrr",".rrrbbrrr.",".rrrbbrrr.",".rrrbbrrr."],
  rosa:["...rrrr...","..rrorrr..",".rroorror.",".rorrroor.",".rroooorr.","..rrrrrr..","v..rrrr..v","vvv.vv.vvv",".vvvvvvvv.","....vv...."],
  rana:[".vv....vv.","vbbv..vbbv","vbnvvvvbnv","vvvvvvvvvv","vrvvvvvvrv","vvnnnnnnvv",".vvvvvvvv.","vv.vvvv.vv"],
  sobre:["bbbbbbbbbb","bnbbbbbbnb","bbnbbbbnbb","bbbnrrnbbb","bbbbrrbbbb","bbbbbbbbbb"],
  nube:["...mmmm...","..mmmmmm..",".mmmmmmmm.","mmbnmmnbmm","mmmmmmmmmm","mmmmnnmmmm",".mmnmmnmm.",".m..mm..m."]
};
const C={r:"#e3314d",o:"#7a0f22",v:"#3f9b63",b:"#fff",n:"#10251a",m:"#8a6bd1"};
document.querySelectorAll("[data-dibujo]").forEach(e=>{
  const d=D[e.dataset.dibujo];
  e.innerHTML=`<svg viewBox="0 0 10 ${d.length}">`+d.map((f,y)=>[...f].map((c,x)=>C[c]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${C[c]}"/>`:"").join("")).join("")+"</svg>";
});

// Sonido y música
let audio,bucle;
function nota(m,t=0,d=.2){
  if(!audio)return;
  const o=audio.createOscillator(),g=audio.createGain();
  t+=audio.currentTime;
  o.type="square";o.frequency.value=440*2**((m-69)/12);
  g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d);
}
const N=[67,69,67,64,67,69,67,64,74,74,71,72,72,67]; // Noche de paz
function sonar(){N.forEach((n,i)=>nota(n,i*.6,.55));bucle=setTimeout(sonar,10000)}
function musica(){
  clearTimeout(bucle);
  if(audio){audio.close();audio=null}else{audio=new AudioContext();sonar()}
}
$("#musica").onclick=musica;

// Texto que se escribe solo
let reloj;
function escribir(el,t){
  clearInterval(reloj);let i=0;
  reloj=setInterval(()=>{
    el.textContent=t.slice(0,++i);
    if(i%3===0)nota(84,0,.03);
    if(i>=t.length)clearInterval(reloj);
  },25);
}

// Pantallas
function ir(id){
  clearInterval(reloj);cancelAnimationFrame(anim);
  document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==id);
  const d=$(`#${id} .dialogo`);if(d){d.textContent="";escribir(d,d.dataset.texto)}
  if(id==="batalla")empezar();
  if(id==="carta")hoja(0);
  scrollTo(0,0);
}
document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>{
  if(b.closest("#intro")&&!audio)musica();
  nota(76);ir(b.dataset.ir);
});

// Carta en cuadros de diálogo cortos
const HOJAS=[];
CARTA.join("\n\n").match(/[\s\S]{1,260}(\s|$)/g).forEach(t=>HOJAS.push(t.trim()));
let pag=0;
function hoja(n){
  pag=n;
  escribir($("#texto"),HOJAS[n]);
  $("#num").textContent=`${n+1} / ${HOJAS.length}`;
  $("#atras").disabled=!n;
}
$("#sigue").onclick=()=>pag<HOJAS.length-1?hoja(pag+1):ir("final");
$("#atras").onclick=()=>hoja(pag-1);

// Batalla
const lienzo=$("#arena"),x=lienzo.getContext("2d"),botones=[...document.querySelectorAll("#menu button")];
const FRASES=["* Le hablas sin filtros. La Distancia duda.","* Un abrazo que no sabe mentir. La Distancia se encoge.","* Mate calientito. La Distancia se ablanda.","* La rosa virtual brilla. La Distancia se desvanece."];
let anim,rana,gotas,hp,turnos,activo,invencible;
function empezar(){
  hp=20;turnos=0;activo=false;rana={x:120,y:110};gotas=[];
  $("#hp").textContent=hp;$("#dist").value=100;
  $("#aviso").textContent="* ¡La Distancia aparece! Elige una acción y esquiva con la ranita.";
  botones.forEach(b=>b.disabled=false);
  pintar();
}
function pintar(){
  x.fillStyle="#000";x.fillRect(0,0,240,140);
  x.fillStyle="#8a6bd1";gotas.forEach(g=>x.fillRect(g.x,g.y,6,10));
  D.rana.forEach((f,j)=>[...f].forEach((c,i)=>{if(C[c]){x.fillStyle=C[c];x.fillRect(rana.x-10+i*2,rana.y-8+j*2,2,2)}}));
}
botones.forEach((b,i)=>b.onclick=()=>{
  b.disabled=true;botones.forEach(o=>o.style.pointerEvents="none");
  $("#aviso").textContent=FRASES[i];nota(72);
  gotas=[];activo=true;invencible=0;
  let cuadro=0;
  const paso=()=>{
    cuadro++;
    if(cuadro%14===0&&cuadro<260)gotas.push({x:Math.random()*234,y:-10,v:1+Math.random()});
    gotas.forEach(g=>{
      g.y+=g.v;
      if(cuadro>invencible&&Math.abs(g.x+3-rana.x)<9&&Math.abs(g.y+5-rana.y)<10){
        hp=Math.max(1,hp-3);invencible=cuadro+40;$("#hp").textContent=hp;nota(45);
      }
    });
    pintar();
    if(cuadro<360){anim=requestAnimationFrame(paso);return}
    activo=false;gotas=[];pintar();
    $("#dist").value=100-25*++turnos;
    botones.forEach(o=>o.style.pointerEvents="");
    if(turnos===4)setTimeout(()=>{if(!$("#batalla").hidden)ir("premio")},800);
    else $("#aviso").textContent="* Tu turno.";
  };
  anim=requestAnimationFrame(paso);
});
function mover(px,py){
  if(!activo)return;
  rana.x=Math.max(10,Math.min(230,px));rana.y=Math.max(8,Math.min(132,py));
}
function dedo(e){
  const r=lienzo.getBoundingClientRect();
  mover((e.clientX-r.left)*240/r.width,(e.clientY-r.top)*140/r.height);
}
lienzo.onpointerdown=lienzo.onpointermove=dedo;
addEventListener("keydown",e=>{
  const m={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,-9],ArrowDown:[0,9]}[e.key];
  if(m&&activo){e.preventDefault();mover(rana.x+m[0],rana.y+m[1])}
});

ir("intro");

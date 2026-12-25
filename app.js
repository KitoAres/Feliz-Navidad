const $=s=>document.querySelector(s);
let pag=0,audio=null,fin,escribe,abriendo=false;

// Dibujos en pixel art
const DIBUJOS={
  rosa:["...rrrr...","..rrorrr..",".rroorror.",".rorrroor.",".rroooorr.","..rrrrrr..","v..rrrr..v","vvv.vv.vvv",".vvvvvvvv.","....vv...."],
  rana:[".vv....vv.","vbbv..vbbv","vbnvvvvbnv","vvvvvvvvvv","vrvvvvvvrv","vvnnnnnnvv",".vvvvvvvv.","vv.vvvv.vv"]
};
const COLOR={r:"#e3314d",o:"#7a0f22",v:"#3f9b63",b:"#fff",n:"#10251a"};
document.querySelectorAll("[data-dibujo]").forEach(e=>{
  const d=DIBUJOS[e.dataset.dibujo];
  e.innerHTML=`<svg viewBox="0 0 10 ${d.length}" aria-hidden="true">`+d.map((f,y)=>[...f].map((c,x)=>COLOR[c]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${COLOR[c]}"/>`:"").join("")).join("")+"</svg>";
});

// Texto que se escribe solo
function escribir(el){
  clearInterval(escribe);
  const t=el.dataset.texto;let i=0;
  el.textContent="";
  escribe=setInterval(()=>{el.textContent=t.slice(0,++i);if(i>=t.length)clearInterval(escribe)},40);
}

function ir(id){
  document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==id);
  const d=$(`#${id} .dialogo`);if(d)escribir(d);
  if(id==="carta")hoja(0);
  if(id==="intro"){$("#caja").classList.remove("abierta");$("#carton").classList.remove("volteado");$("#leer").hidden=true;abriendo=false}
  if(id==="final"){campanas();chispas(innerWidth/2,innerHeight/3)}
  scrollTo(0,0);
}

function hoja(n){
  pag=n;
  $("#texto").textContent=CARTA[n];
  $("article").scrollTop=0;
  $("article").animate([{opacity:0,transform:"translateX(20px)"},{opacity:1,transform:"none"}],300);
  $("#num").textContent=`${n+1} de ${CARTA.length}`;
  $("#avance").value=(n+1)/CARTA.length;
  $("#atras").disabled=!n;
  $("#sigue").textContent=n===CARTA.length-1?"Ver el final":"Seguir";
}
const seguir=()=>pag<CARTA.length-1?hoja(pag+1):ir("final");
const volver=()=>{if(pag)hoja(pag-1)};

document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>ir(b.dataset.ir));
$("#sigue").onclick=seguir;
$("#atras").onclick=volver;

$("#caja").onclick=e=>{
  if(abriendo)return;
  abriendo=true;
  e.currentTarget.classList.add("abierta");
  const r=e.currentTarget.getBoundingClientRect();
  chispas(r.x+r.width/2,r.y+r.height/3);
  campanas();
  setTimeout(()=>ir("rosa"),1100);
};
$("#carton").onclick=e=>{e.currentTarget.classList.toggle("volteado");$("#leer").hidden=false;nota(79,0,.2)};

// Deslizar para pasar hojas
let x0,y0;
$("article").onpointerdown=e=>{x0=e.clientX;y0=e.clientY};
$("article").onpointerup=e=>{
  const dx=e.clientX-x0;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-y0))dx<0?seguir():volver();
};

// Música: "Noche de paz"
function nota(midi,cuando,dura){
  if(!audio)return;
  const t=audio.currentTime+cuando,o=audio.createOscillator(),g=audio.createGain();
  o.type="triangle";o.frequency.value=440*2**((midi-69)/12);
  g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+dura);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dura);
}
const campanas=()=>[72,76,79,84].forEach((n,i)=>nota(n,i*.1,.7));
const N=[[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]];
function sonar(){
  let t=.1;
  for(const[n,d]of N){nota(n,t,d*.55+.4);t+=d*.55}
  fin=setTimeout(sonar,(t+1.5)*1000);
}
function musica(si){
  clearTimeout(fin);
  if(audio){audio.close();audio=null}
  if(si){audio=new AudioContext();sonar()}
  $("#musica").setAttribute("aria-pressed",si);
}
$("#musica").onclick=()=>musica(!audio);
$("#intro .btn").addEventListener("click",()=>{if(!audio)musica(true)});

// Nieve, estrellas y destellos
function punto(clase,css){
  const i=document.createElement("i");
  i.className=clase;i.style.cssText=css;
  $("#cielo").append(i);return i;
}
for(let i=0;i<35;i++){
  punto("nieve",`left:${Math.random()*100}%;animation-duration:${7+Math.random()*8}s;animation-delay:-${Math.random()*12}s`);
  punto("estrella",`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*3}s`);
}
function chispas(x,y){
  for(let n=0;n<24;n++){
    const a=n/24*6.283,d=80+Math.random()*80;
    const p=punto("chispa",`left:${x}px;top:${y}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px`);
    setTimeout(()=>p.remove(),900);
  }
}

ir("intro");

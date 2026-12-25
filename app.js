const $=s=>document.querySelector(s);let pag=0,audio=null,fin;
function ir(id){document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==id);if(id==="carta")hoja(0);scrollTo(0,0)}
function hoja(n){pag=n;$("#texto").textContent=CARTA[n];$("article").scrollTop=0;$("#num").textContent=`${n+1} de ${CARTA.length}`;$("#atras").disabled=!n}
document.querySelectorAll("[data-ir]").forEach(b=>b.onclick=()=>ir(b.dataset.ir));
$("#sigue").onclick=()=>pag<CARTA.length-1?hoja(pag+1):ir("final");
$("#atras").onclick=()=>hoja(pag-1);
// Noche de paz (dominio público): [nota MIDI, tiempos]
const N=[[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]];
function sonar(){let t=audio.currentTime+.1;for(const[n,d]of N){const o=audio.createOscillator(),g=audio.createGain();o.type="triangle";o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d*.55+.4);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d*.55+.5);t+=d*.55}fin=setTimeout(sonar,(t-audio.currentTime+1.5)*1000)}
function musica(si){clearTimeout(fin);if(audio){audio.close();audio=null}if(si){audio=new AudioContext();sonar()}$("#musica").setAttribute("aria-pressed",si)}
$("#musica").onclick=()=>musica(!audio);
$("#intro button").addEventListener("click",()=>{if(!audio)musica(true)});
for(let i=0;i<30;i++){const c=document.createElement("i");c.style.cssText=`left:${Math.random()*100}%;animation-duration:${6+Math.random()*8}s;animation-delay:-${Math.random()*10}s`;$("#nieve").append(c)}

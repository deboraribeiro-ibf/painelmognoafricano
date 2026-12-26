// Mapa da história do mogno: acompanha o capítulo que está sendo lido.
(()=>{
const svg=document.querySelector(".mapa svg"),passos=[...document.querySelectorAll(".passo")];
if(!svg||!passos.length||!("IntersectionObserver" in window))return;
const pontos=[...svg.querySelectorAll(".pt")],camadas=[...svg.querySelectorAll("[data-c]")];
const parado=matchMedia("(prefers-reduced-motion: reduce)");
let vista=svg.getAttribute("viewBox").split(" ").map(Number),quadro=0,atual=null;
function pintar(v){vista=v;svg.setAttribute("viewBox",v.join(" "));
const k=Math.max(v[2]/svg.clientWidth,v[3]/svg.clientHeight);
pontos.forEach(p=>p.setAttribute("transform",`translate(${p.dataset.x} ${p.dataset.y}) scale(${k})`))}
function ir(alvo){cancelAnimationFrame(quadro);if(parado.matches)return pintar(alvo);
const de=vista.slice();let t0;const f=t=>{t0??=t;const x=Math.min(1,(t-t0)/1100),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
pintar(de.map((n,i)=>n+(alvo[i]-n)*e));if(x<1)quadro=requestAnimationFrame(f)};quadro=requestAnimationFrame(f)}
function abrir(p){if(p===atual)return;atual=p;passos.forEach(q=>q.classList.toggle("ativo",q===p));
camadas.forEach(c=>c.classList.toggle("on",c.dataset.c===p.dataset.passo));
ir(p.dataset.vista.split(" ").map(Number))}
svg.classList.add("vivo");abrir(passos[0]);
const o=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting&&abrir(x.target)),{rootMargin:"-62% 0px -36% 0px"});
passos.forEach(p=>o.observe(p));
addEventListener("resize",()=>pintar(vista));
})();

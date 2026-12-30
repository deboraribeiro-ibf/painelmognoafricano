(()=>{
const dl=window.dataLayer=window.dataLayer||[],ev=(event,p={})=>dl.push({event,...p});
if(CONFIG.gtmId){dl.push({"gtm.start":Date.now(),event:"gtm.js"});const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+CONFIG.gtmId;document.head.append(s)}
document.querySelectorAll("[data-b]").forEach(a=>a.addEventListener("click",()=>ev("clique_botao_"+a.dataset.b)));
if("IntersectionObserver" in window){document.documentElement.classList.add("js");const o=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;x.target.classList.add("on");if(x.target.dataset.dobra)ev("ver_dobra",{dobra:x.target.dataset.dobra});o.unobserve(x.target)}),{threshold:.15});document.querySelectorAll("[data-dobra],.r").forEach(s=>o.observe(s))}
const barra=document.querySelector(".progresso"),andar=()=>{const t=document.documentElement.scrollHeight-innerHeight;barra.style.transform=`scaleX(${t>0?Math.min(1,scrollY/t):0})`};
addEventListener("scroll",andar,{passive:true});addEventListener("resize",andar);andar();
const marcos=[25,50,75,100];addEventListener("scroll",()=>{const p=(scrollY+innerHeight)/document.documentElement.scrollHeight*100;while(marcos.length&&p>=marcos[0]-1)ev("rolagem_"+marcos.shift())},{passive:true});
[30,60,120].forEach(s=>setTimeout(()=>ev("tempo_"+s+"s"),s*1000));
})();
;(function(){const s=document.querySelector(".procura");if(!s||!window.IntersectionObserver)return;
const v=s.querySelector("video"),b=s.querySelector(".parar"),calmo=matchMedia("(prefers-reduced-motion:reduce)").matches||(navigator.connection&&navigator.connection.saveData);
let parado=!!calmo,visto=false;
const rotulo=()=>{b.textContent=parado?"Tocar vídeo":"Pausar vídeo"};
const tocar=()=>{if(parado||!visto){v.pause();return}if(!v.src)v.src=matchMedia("(max-width:700px)").matches?v.dataset.m:v.dataset.d;v.play().catch(()=>{parado=true;rotulo()})};
v.addEventListener("playing",()=>v.classList.add("on"));
b.addEventListener("click",()=>{parado=!parado;rotulo();tocar()});
rotulo();b.hidden=false;
new IntersectionObserver(e=>{visto=e[0].isIntersecting;tocar()},{rootMargin:"100px"}).observe(s)})();

// Botão flutuante no celular: aparece depois da abertura e some onde o mesmo botão já está na tela (painel e fechamento) e sobre a peça 3D, para não cobrir quem está girando.
(()=>{const b=document.querySelector(".flutua");if(!b||!("IntersectionObserver" in window))return;
const vistos=new Set(),alvos=[".hero",".materia",".painel",".fim"].map(s=>document.querySelector(s)).filter(Boolean);
b.hidden=false;
const o=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vistos.add(e.target):vistos.delete(e.target));b.classList.toggle("ve",vistos.size===0)},{threshold:.12});
alvos.forEach(a=>o.observe(a));
})();

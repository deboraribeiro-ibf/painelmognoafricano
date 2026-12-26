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
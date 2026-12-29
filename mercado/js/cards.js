// Movimento dos blocos: cada desenho conta o que o texto diz e se repete quando a pessoa volta a ele.
(()=>{
if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const cartoes=[...document.querySelectorAll(".etapas,.blocos>div,.aneis,.cambio,.reais")];
const livre=new Map();
const tocar=c=>{livre.set(c,performance.now()+3200);c.classList.remove("vai");void c.offsetWidth;c.classList.add("vai")};
const o=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){o.unobserve(x.target);tocar(x.target)}}),{threshold:.4});
cartoes.forEach(c=>{c.classList.add("anima");o.observe(c);
const repetir=()=>{if(!c.classList.contains("vai")||performance.now()<livre.get(c))return;tocar(c)};
c.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!c.matches(".etapas"))repetir()});c.addEventListener("click",repetir)});
/* Contagem dos anos junto com o crescimento do tronco */
const an=document.querySelector(".aneis");if(an){const n=an.querySelector(".ano");let r=0;
an.addEventListener("animationstart",e=>{if(e.animationName!=="cresce")return;const t0=performance.now();cancelAnimationFrame(r);
const f=t=>{const a=Math.min(18,Math.floor((t-t0)/2700*18)+1);n.textContent=a;if(t-t0<2700)r=requestAnimationFrame(f)};r=requestAnimationFrame(f)})}
/* Fotos: profundidade e brilho de verniz que seguem o cursor */
if(matchMedia("(hover:hover) and (pointer:fine)").matches)document.querySelectorAll(".g figure,.prova .foto").forEach(f=>{
f.classList.add("verniz");f.addEventListener("pointermove",e=>{const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
f.style.setProperty("--x",x*100+"%");f.style.setProperty("--y",y*100+"%");f.style.setProperty("--dx",(.5-x)*26+"px");f.style.setProperty("--dy",(.5-y)*26+"px")});
f.addEventListener("pointerleave",()=>{f.style.setProperty("--dx","0px");f.style.setProperty("--dy","0px")})});
})();

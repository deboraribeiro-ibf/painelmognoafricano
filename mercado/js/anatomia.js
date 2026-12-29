// Anatomia da tora: pontos discretos na madeira. Ao passar por um deles, a linha cresce até a informação, uma por vez.
(()=>{
const base=document.querySelector(".anatomia");if(!base)return;
const palco=base.querySelector(".palco"),itens=[...base.querySelectorAll(".ficha>div")],svg=base.querySelector(".linhas-tora");
const el=(t,at,pai)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in at)e.setAttribute(k,at[k]);pai.append(e);return e};
const largo=matchMedia("(min-width:900px)");
/* Graus e raio de cada ponto (0 é o centro, 1 é a borda), na ordem da ficha. O alburno fica na faixa clara; o resto, no cerne. */
const DIREITA=[1,5,6,7];
const PONTOS=[[104,.36],[66,.8],[146,.62],[188,.46],[262,.22],[24,.62],[352,.38],[316,.6]];
const contorno=t=>1+.035*Math.sin(2*t+.6)+.028*Math.sin(3*t+2.1)+.016*Math.sin(5*t+4)+.008*Math.sin(9*t+1);
const fios=PONTOS.map((p,i)=>{const g=el("g",{class:i===1?"fio-t escuro":"fio-t",style:`--i:${i}`},svg);return{g,halo:el("path",{class:"halo",pathLength:1},g),fio:el("path",{class:"traco",pathLength:1},g),anel:el("circle",{class:"anel-t",r:11},g),pt:el("circle",{class:"ponto-t",r:3.5},g),x:0,y:0}});
let m,cx=0,cy=0,lado=0,saidas=[],ativo=-1;
{const a=Math.cos(-.38),b=Math.sin(-.38),c=Math.cos(.42),d=Math.sin(.42);m=[c,b*d,-a*d,0,a,b,d,-b*c,a*c]}
base.classList.add("viva");
const lugar=e=>{let x=0,y=0;for(let n=e;n&&n!==base;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}return[x,y]};
/* No verso da peça, o ponto é espelhado: a linha continua do lado do seu texto. */
function projetar(graus,r){if(m[8]<0)graus=180-graus;const t=graus*Math.PI/180,q=r*contorno(t),x=q*Math.cos(t),y=q*Math.sin(t),z=m[8]<0?-.2:.2;
const X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z,Z=m[2]*x+m[5]*y+m[8]*z,w=4.6-Z;return[cx+X*3.6/w*lado/2,cy-Y*3.6/w*lado/2]}
function medir(){const[x,y]=lugar(palco);lado=palco.offsetWidth;cx=x+lado/2;cy=y+lado/2;svg.setAttribute("viewBox",`0 0 ${base.offsetWidth} ${base.offsetHeight}`);
saidas=itens.map((it,i)=>{const[a,b]=lugar(it),dt=it.querySelector("dt"),esq=!DIREITA.includes(i);return largo.matches?[esq?a+it.offsetWidth+16:a-16,b+Math.min(dt.offsetHeight/2,24),esq?1:-1]:[cx,b-10,0]});pintar()}
const n=v=>v.toFixed(1);
function pintar(){if(!lado)return;svg.style.setProperty("--vis",Math.min(1,Math.max(0,(Math.abs(m[8])-.12)*5)));
fios.forEach((f,i)=>{[f.x,f.y]=projetar(...PONTOS[i]);[f.pt,f.anel].forEach(c=>{c.setAttribute("cx",n(f.x));c.setAttribute("cy",n(f.y))});
const[x,y,s]=saidas[i],d=s?`M${n(f.x)} ${n(f.y)}L${n(x+s*30)} ${n(y)}H${n(x)}`:`M${n(f.x)} ${n(f.y)}L${n(x)} ${n(y-24)}V${n(y)}`;f.fio.setAttribute("d",d);f.halo.setAttribute("d",d)})}
function mostrar(i){if(i===ativo)return;ativo=i;fios.forEach((f,j)=>f.g.classList.toggle("sim",i===j));itens.forEach((t,j)=>t.classList.toggle("sim",i===j))}
palco.addEventListener("giro",e=>{m=e.detail;pintar()});
new ResizeObserver(medir).observe(base);if(document.fonts)document.fonts.ready.then(medir);
/* O ponto mais próximo do cursor ou do dedo; arrastar continua girando a peça */
let baixo=null;
function perto(e,raio){const r=base.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let k=-1,d=raio;fios.forEach((f,i)=>{const h=Math.hypot(f.x-x,f.y-y);if(h<d){d=h;k=i}});return Math.abs(m[8])<.15?-1:k}
palco.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||e.buttons)return;const k=perto(e,34);palco.style.cursor=k<0?"":"pointer";if(k>=0)mostrar(k)});
palco.addEventListener("pointerdown",e=>{baixo=[e.clientX,e.clientY]});
palco.addEventListener("pointerup",e=>{if(baixo&&Math.hypot(e.clientX-baixo[0],e.clientY-baixo[1])<8){const k=perto(e,44);if(k>=0)mostrar(k)}baixo=null});
itens.forEach((it,i)=>{it.tabIndex=0;it.addEventListener("focus",()=>mostrar(i))});
/* A primeira informação abre sozinha e mostra como a dobra funciona */
const abrir=()=>{base.classList.add("vista");setTimeout(()=>{if(ativo<0)mostrar(0)},900)};
if("IntersectionObserver" in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();abrir()}},{threshold:.45});o.observe(palco)}else abrir();
})();

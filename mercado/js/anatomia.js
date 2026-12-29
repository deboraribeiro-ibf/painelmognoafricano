// Prancha de anatomia: liga cada informação a um ponto da tora e acompanha o giro da peça em 3D.
(()=>{
const base=document.querySelector(".anatomia");if(!base)return;
const palco=base.querySelector(".palco"),itens=[...base.querySelectorAll(".ficha>div")],svg=base.querySelector(".linhas-tora");
const el=(t,at,pai,tx)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in at)e.setAttribute(k,at[k]);if(tx)e.textContent=tx;pai.append(e);return e};
const largo=matchMedia("(min-width:620px)");
/* Pontos em graus e raio (0 é o centro, 1 é a borda), na ordem da ficha. Todas são propriedades da madeira: ficam no cerne. */
const PONTOS=[[142,.6],[184,.42],[262,.2],[32,.62],[354,.36],[318,.6]];
/* Partes da tora, com o nome acima da peça */
const PARTES=[["Casca",118,.985,.2],["Alburno",92,.885,.5],["Cerne",64,.5,.8]];
const contorno=t=>1+.035*Math.sin(2*t+.6)+.028*Math.sin(3*t+2.1)+.016*Math.sin(5*t+4)+.008*Math.sin(9*t+1);
const criar=(i,classe,nome)=>{const g=el("g",{class:"fio-t "+classe,style:`--i:${i}`},svg);return{halo:el("path",{class:"halo",pathLength:1},g),fio:el("path",{class:"traco",pathLength:1},g),pt:el("circle",{r:4},g),tx:el("text",nome?{class:"parte"}:{class:"num"},g,nome||String(i+1)),g}};
const partes=PARTES.map((p,i)=>criar(i,"de-parte",p[0])),infos=PONTOS.map((p,i)=>criar(i,"de-info"));
let m=null,cx=0,cy=0,lado=0,saidas=[];
const giro=(rx,ry)=>{const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry);return[c,b*d,-a*d,0,a,b,d,-b*c,a*c]};
const lugar=e=>{let x=0,y=0;for(let n=e;n&&n!==base;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}return[x,y]};
/* No verso da peça, o ponto é espelhado: a linha continua do lado do seu texto. */
function projetar(graus,r){if(m[8]<0)graus=180-graus;const t=graus*Math.PI/180,q=r*contorno(t),x=q*Math.cos(t),y=q*Math.sin(t),z=(m[8]<0?-.2:.2);
const X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z,Z=m[2]*x+m[5]*y+m[8]*z,w=4.6-Z;return[cx+X*3.6/w*lado/2,cy-Y*3.6/w*lado/2]}
function medir(){const[x,y]=lugar(palco);lado=palco.offsetWidth;cx=x+lado/2;cy=y+lado/2;svg.setAttribute("viewBox",`0 0 ${base.offsetWidth} ${base.offsetHeight}`);
const folga=base.offsetWidth<900?6:14;saidas=itens.map((it,i)=>{const[a,b]=lugar(it),dt=it.querySelector("dt"),esq=i<3;return[esq?a+it.offsetWidth+folga:a-folga,b+dt.offsetTop*(dt.offsetParent===it?1:0)+dt.offsetHeight/2,esq?1:-1]});pintar()}
const n=v=>v.toFixed(1);
function pintar(){if(!lado)return;const lg=largo.matches,vis=Math.min(1,Math.max(0,(Math.abs(m[8])-.12)*5));svg.style.setProperty("--vis",vis);
infos.forEach((f,i)=>{const[px,py]=projetar(...PONTOS[i]);f.pt.setAttribute("cx",n(px));f.pt.setAttribute("cy",n(py));f.pt.setAttribute("r",lg?4:11);f.tx.setAttribute("x",n(px));f.tx.setAttribute("y",n(py+4.5));
const[x,y,s]=saidas[i],d=lg?`M${n(x)} ${n(y)}H${n(x+s*(base.offsetWidth<900?8:26))}L${n(px)} ${n(py)}`:"";f.fio.setAttribute("d",d);f.halo.setAttribute("d",d)});
partes.forEach((f,i)=>{const[,g,r,fx]=PARTES[i],[px,py]=projetar(g,r),x=cx-lado/2+lado*fx,y=lg&&base.offsetWidth<900?8:cy-lado/2+(lg?16:12);f.pt.setAttribute("cx",n(px));f.pt.setAttribute("cy",n(py));f.pt.setAttribute("r",lg?4:3);f.tx.setAttribute("x",n(x));f.tx.setAttribute("y",n(y));
const d=`M${n(x)} ${n(y+8)}V${n(y+18)}L${n(px)} ${n(py)}`;f.fio.setAttribute("d",d);f.halo.setAttribute("d",d)})}
m=giro(-.38,.42);palco.addEventListener("giro",e=>{m=e.detail;pintar()});
new ResizeObserver(medir).observe(base);if(document.fonts)document.fonts.ready.then(medir);
/* Destaque: a informação apontada e a sua linha */
const focar=i=>{base.classList.toggle("foco",i>=0);infos.forEach((f,j)=>f.g.classList.toggle("sim",i===j));itens.forEach((t,j)=>t.classList.toggle("sim",i===j))};
itens.forEach((it,i)=>{it.addEventListener("pointerenter",()=>focar(i));it.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")focar(-1)})});
document.addEventListener("pointerdown",e=>{if(!e.target.closest(".ficha>div"))focar(-1)});
if("IntersectionObserver" in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){base.classList.add("vista");o.disconnect()}},{threshold:.35});o.observe(palco)}else base.classList.add("vista");
})();

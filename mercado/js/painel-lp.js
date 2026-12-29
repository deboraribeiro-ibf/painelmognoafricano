// Mostra na LP os dados do painel. Lê ../dados.js e ../cambio.js: nenhum valor é copiado para cá.
(()=>{
const D=window.PAINEL_DADOS,C=window.PAINEL_CAMBIO||{};
const ordem=n=>{const [v,e]=n.split(":").map(Number);return v*24+e-1};
const num=(v,o)=>v.toLocaleString("pt-BR",o),$=s=>document.querySelector(s);
const calmo=matchMedia("(prefers-reduced-motion: reduce)");
if(C.euroEmReais>0&&C.data){const b=$(".cambio");b.querySelector(".valor").textContent="€ 1 = R$ "+num(C.euroEmReais,{minimumFractionDigits:2,maximumFractionDigits:4});b.querySelector(".origem").textContent=`${C.data}, ${C.fonte}`;b.hidden=false}
if(!D||!D.edicoes.length)return;
const eds=D.edicoes.map(e=>({...e,o:ordem(e.numero)})).sort((a,b)=>a.o-b.o),atual=eds[eds.length-1];
const NOMES={tora:"Tora",serrada:"Madeira serrada",lamina:"Lâmina"},CORES={tora:"#d08a5c",serrada:"#e6d3b8",lamina:"#98bd11"};
const itens=D.produtos.filter(p=>p.principal&&NOMES[p.categoria]),val=(e,p)=>e.precos[p.id]>0?e.precos[p.id]:null;
const txt=v=>v===null?"Em atualização":"€ "+num(Math.round(v));

const a=$(".precos"),lista=a.querySelector(".lista");
a.querySelector(".edicao").textContent=`Preço por m³, FOB. ITTO, edição ${atual.numero}, ${atual.periodo}`;
itens.forEach(p=>{const s=document.createElement("span"),b=document.createElement("b");s.className="item";b.textContent=txt(val(atual,p));s.append(b,NOMES[p.categoria]);lista.append(s)});
a.hidden=false;

/* O gráfico: três formas de ver os mesmos preços */
if(eds.length<2)return;
const fig=$(".evolucao"),svg=fig.querySelector("svg"),titulo=fig.querySelector("h3"),legenda=fig.querySelector(".legenda"),botoes=[...document.querySelectorAll(".modos button")];
const MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],NOTA=legenda.textContent;
const el=(t,at,pai,tx)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);pos(e,at);if(tx!==undefined)e.textContent=tx;pai.append(e);return e};
const pos=(e,at)=>{for(const k in at)e.setAttribute(k,at[k])};
const maior=Math.max(...eds.flatMap(e=>itens.map(p=>val(e,p)||0))),topoAtual=Math.max(1,...itens.map(p=>val(atual,p)||0));
const recorte=el("rect",{x:0,y:-20,height:2000,width:0},el("clipPath",{id:"abre"},svg));
const gLin=el("g",{},svg),gFios=el("g",{"clip-path":"url(#abre)"},gLin),gRaiz=el("g",{fill:"none",stroke:"#e6d3b8","stroke-opacity":.5,"stroke-linecap":"round"},svg),cursor=el("line",{stroke:"#fff","stroke-opacity":.55,visibility:"hidden"},gLin);
const marcas=[...itens].sort((p,q)=>(val(atual,p)||0)-(val(atual,q)||0)).map(p=>({p,m:el("rect",{fill:CORES[p.categoria]},svg),n:el("text",{},svg,NOMES[p.categoria]),v:el("text",{class:"num"},svg),agora:null}));
let W=0,H=0,modo="linhas",k=1,abre=calmo.matches?1:0,sel=eds.length-1,X,Y,dir,base,quadro=0,t0=0,visto=false;
const suave=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mix=(a,b,t)=>a+(b-a)*t;

const LUGAR={
linhas(){let piso=base+2;return marcas.map(({p})=>{const v=val(atual,p),yp=Y(v||0),y=Math.min(yp+16,piso);piso=y-46;return{x:X(atual),y:yp,w:12,h:12,r:6,tx:W-dir+14,ty:y-20,vy:y+2,vx:W-dir+14,a:"start"}})},
barras(){const f=H/3,al=Math.min(34,f*.32),livre=W-96;return marcas.map(({p},i)=>{const w=livre*(val(atual,p)||0)/topoAtual,y=f*(2-i)+f*.62;return{x:w/2,y,w,h:al,r:3,tx:0,ty:y-al/2-9,vx:w+12,vy:y+8,a:"start"}})},
raiz(){const R=Math.min(H*.23,W*.15),xs=[.16,.47,.8],ys=W<520?[.4,.66,.4]:[.5,.62,.5];return marcas.map(({p},i)=>{const r=Math.max(10,R*Math.sqrt((val(atual,p)||0)/topoAtual)),x=W*xs[i],y=H*ys[i];return{x,y,w:r*2,h:r*2,r,tx:x,ty:y+r+22,vx:x,vy:y+r+48,a:"middle"}})}};

function montar(){
W=svg.clientWidth;H=svg.clientHeight;if(!W)return;
dir=W<520?112:138;base=H-28;const o0=eds[0].o;
X=e=>2+(W-dir-2)*(e.o-o0)/(atual.o-o0);Y=v=>base-(base-14)*v/maior;
gFios.replaceChildren();gLin.querySelectorAll(".eixo").forEach(e=>e.remove());gRaiz.replaceChildren();
el("line",{class:"eixo",x1:2,x2:W-dir,y1:base,y2:base,stroke:"#fff","stroke-opacity":.35},gLin);
[eds[0],atual].forEach((e,i)=>el("text",{class:"eixo",x:X(e),y:H-6,"text-anchor":i?"end":"start"},gLin,`${MES[Math.floor(e.o%24/2)]} ${1996+Math.floor(e.o/24)}`));
marcas.forEach(q=>{const c=CORES[q.p.categoria];q.pts=[];
for(let i=1;i<eds.length;i++){const u=eds[i-1],w=eds[i],vu=val(u,q.p),vw=val(w,q.p);if(vu===null||vw===null)continue;
el("line",{x1:X(u),y1:Y(vu),x2:X(w),y2:Y(vw),stroke:c,"stroke-width":2.5,"stroke-linecap":"round",...(w.o-u.o>1?{"stroke-dasharray":"2 7"}:{})},gFios)}
eds.forEach((e,i)=>{const v=val(e,q.p);q.pts[i]=v===null?null:el("circle",{cx:X(e),cy:Y(v),r:3.5,fill:c},gFios)})});
LUGAR.raiz().forEach(l=>el("path",{d:`M${W/2} 0C${W/2} ${l.y*.5} ${l.x} ${l.y*.2} ${l.x} ${l.y}`,"stroke-width":3,pathLength:1,"stroke-dasharray":1},gRaiz));
const d=LUGAR[modo]();marcas.forEach((q,i)=>{q.de=q.agora=q.para=d[i]});k=1;pintar()}

function pintar(){
const e=suave(k),lin=modo==="linhas"?e:marcas.some(q=>q.deModo==="linhas")?1-e:0,rz=modo==="raiz"?e:0,ab=1-Math.pow(1-abre,3);
recorte.setAttribute("width",(W-dir+10)*ab);
gLin.setAttribute("opacity",modo==="linhas"?(k<1?e:1):lin);
gRaiz.setAttribute("opacity",rz);gRaiz.querySelectorAll("path").forEach(p=>p.setAttribute("stroke-dashoffset",1-rz));
const rot=k<1?Math.abs(2*k-1):Math.max(0,(ab-.6)/.4),lado=k<.5?"de":"para",ed=modo==="linhas"?eds[sel]:atual;
marcas.forEach(q=>{const d=q.de,p=q.para,g=q.agora={};for(const c of ["x","y","w","h","r"])g[c]=mix(d[c],p[c],e);
if(modo==="linhas"&&k===1&&sel!==eds.length-1){const v=val(ed,q.p);g.x=X(ed);if(v!==null)g.y=Y(v)}
pos(q.m,{x:g.x-g.w/2,y:g.y-g.h/2,width:g.w,height:g.h,rx:Math.min(g.r,g.w/2,g.h/2),opacity:modo==="linhas"&&ab<1?Math.max(0,(ab-.85)/.15):1});
const l=q[lado];pos(q.n,{x:l.tx,y:l.ty,"text-anchor":l.a,opacity:rot});pos(q.v,{x:l.vx,y:l.vy,"text-anchor":l.a,opacity:rot});
const v=val(ed,q.p);q.v.textContent=v===null?txt(v):txt(v*(abre<1?ab:1))})}

function passo(t){quadro=0;const dt=t0?Math.min(40,t-t0):16;t0=t;if(visto&&abre<1)abre=Math.min(1,abre+dt/1700);if(k<1)k=Math.min(1,k+dt/750);pintar();
if((visto&&abre<1)||k<1)quadro=requestAnimationFrame(passo);else t0=0}
const andar=()=>{if(!quadro)quadro=requestAnimationFrame(passo)};
function escolher(i){sel=Math.max(0,Math.min(eds.length-1,i));const e=eds[sel],fim=sel===eds.length-1;
pos(cursor,{x1:X(e),x2:X(e),y1:4,y2:base,visibility:fim?"hidden":"visible"});
legenda.textContent=fim?NOTA:`Edição ${e.numero}, ${e.periodo}`;pintar()}
function trocar(m){if(m===modo||!W)return;escolher(eds.length-1);const d=LUGAR[m]();marcas.forEach((q,i)=>{q.de={...q.para,...q.agora};q.deModo=modo;q.para=d[i]});
modo=m;abre=1;k=calmo.matches?1:0;botoes.forEach(b=>b.setAttribute("aria-pressed",b.dataset.modo===m));
titulo.textContent=m==="linhas"?"Evolução por categoria":"Preço por categoria";legenda.textContent=m==="linhas"?NOTA:`Edição ${atual.numero}, ${atual.periodo}`;descrever();andar();pintar()}
function descrever(){svg.setAttribute("aria-label",modo==="linhas"?`Preços de ${eds[0].periodo} até ${atual.periodo}. `+itens.map(p=>`${NOMES[p.categoria]}: de ${txt(val(eds[0],p))} para ${txt(val(atual,p))}`).join(". ")+". Use as setas para percorrer as edições.":itens.map(p=>`${NOMES[p.categoria]}: ${txt(val(atual,p))}`).join(". "))}
botoes.forEach(b=>b.addEventListener("click",()=>{trocar(b.dataset.modo);(window.dataLayer=window.dataLayer||[]).push({event:"lp_painel_modo",modo:b.dataset.modo})}));
const apontar=e=>{if(modo!=="linhas"||k<1||abre<1)return;const x=e.clientX-svg.getBoundingClientRect().left;let i=0;eds.forEach((d,j)=>{if(Math.abs(X(d)-x)<Math.abs(X(eds[i])-x))i=j});if(i!==sel)escolher(i)};
svg.addEventListener("pointermove",apontar);svg.addEventListener("pointerdown",apontar);
svg.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&modo==="linhas"&&W)escolher(eds.length-1)});
svg.setAttribute("tabindex",0);svg.addEventListener("keydown",e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(!s||modo!=="linhas")return;e.preventDefault();abre=1;escolher(sel+s);legenda.setAttribute("aria-live","polite")});
fig.hidden=false;descrever();new ResizeObserver(montar).observe(svg);if(document.fonts)document.fonts.ready.then(montar);
if("IntersectionObserver" in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){visto=true;o.disconnect();andar()}},{threshold:.35});o.observe(fig)}else abre=1;
})();

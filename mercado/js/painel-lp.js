// Mostra na LP os dados do painel. Lê ../dados.js e ../cambio.js: nenhum valor é copiado para cá.
(()=>{
const D=window.PAINEL_DADOS,C=window.PAINEL_CAMBIO||{};
const ordem=n=>{const [v,e]=n.split(":").map(Number);return v*24+e-1};
const num=(v,o)=>v.toLocaleString("pt-BR",o),$=s=>document.querySelector(s);
if(C.euroEmReais>0&&C.data){const b=$(".cambio");b.querySelector(".valor").textContent="€ 1 = R$ "+num(C.euroEmReais,{minimumFractionDigits:2,maximumFractionDigits:4});b.querySelector(".origem").textContent=`${C.data}, ${C.fonte}`;b.hidden=false}
if(!D||!D.edicoes.length)return;
const eds=D.edicoes.map(e=>({...e,o:ordem(e.numero)})).sort((a,b)=>a.o-b.o),atual=eds[eds.length-1];
const NOMES={tora:"Tora",serrada:"Madeira serrada",lamina:"Lâmina"},CORES={tora:"#d08a5c",serrada:"#e6d3b8",lamina:"#98bd11"};
const itens=D.produtos.filter(p=>p.principal&&NOMES[p.categoria]),val=(e,p)=>e.precos[p.id]>0?e.precos[p.id]:null;
const txt=v=>v===null?"Em atualização":"€ "+num(v);

const a=$(".precos"),lista=a.querySelector(".lista");
a.querySelector(".edicao").textContent=`Preço por m³, FOB. ITTO, edição ${atual.numero}, ${atual.periodo}`;
itens.forEach(p=>{const s=document.createElement("span"),b=document.createElement("b");s.className="item";b.textContent=txt(val(atual,p));s.append(b,NOMES[p.categoria]);lista.append(s)});
a.hidden=false;

if(eds.length<2)return;
const fig=$(".evolucao"),svg=fig.querySelector("svg"),MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const el=(t,at,tx)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in at)e.setAttribute(k,at[k]);if(tx!==undefined)e.textContent=tx;svg.append(e)};
svg.setAttribute("aria-label",`Preços de ${eds[0].periodo} até ${atual.periodo}. `+itens.map(p=>`${NOMES[p.categoria]}: de ${txt(val(eds[0],p))} para ${txt(val(atual,p))}`).join(". "));
function desenhar(){
const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;svg.replaceChildren();
const dir=W<520?112:138,esq=2,topo=14,base=H-28,max=Math.max(...eds.flatMap(e=>itens.map(p=>val(e,p)||0)));
const X=e=>esq+(W-dir-esq)*(e.o-eds[0].o)/(atual.o-eds[0].o),Y=v=>base-(base-topo)*v/max;
el("line",{x1:esq,x2:W-dir,y1:base,y2:base,stroke:"#fff","stroke-opacity":.35});
[eds[0],atual].forEach((e,i)=>el("text",{x:X(e),y:H-6,"text-anchor":i?"end":"start"},`${MES[Math.floor(e.o%24/2)]} ${1996+Math.floor(e.o/24)}`));
let piso=base+2;
[...itens].sort((p,q)=>(val(atual,p)||0)-(val(atual,q)||0)).forEach(p=>{const c=CORES[p.categoria];
for(let i=1;i<eds.length;i++){const u=eds[i-1],w=eds[i],vu=val(u,p),vw=val(w,p);if(vu===null||vw===null)continue;
el("line",{x1:X(u),y1:Y(vu),x2:X(w),y2:Y(vw),stroke:c,"stroke-width":2.5,"stroke-linecap":"round",...(w.o-u.o>1?{"stroke-dasharray":"2 7"}:{})})}
eds.forEach(e=>{const v=val(e,p);if(v!==null)el("circle",{cx:X(e),cy:Y(v),r:e===atual?6:3.5,fill:c})});
const y=Math.min(Y(val(atual,p)||0)+16,piso);piso=y-46;
el("text",{x:W-dir+14,y:y-20},NOMES[p.categoria]);el("text",{x:W-dir+14,y:y+2,class:"num"},txt(val(atual,p)))})}
fig.hidden=false;new ResizeObserver(desenhar).observe(svg);if(document.fonts)document.fonts.ready.then(desenhar);
})();

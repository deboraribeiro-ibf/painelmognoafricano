(() => {
'use strict';

/* ---------- Dados e configuração ---------- */
const CFG = window.PAINEL_CONFIG || {};
const DADOS = window.PAINEL_DADOS || { produtos: [], edicoes: [] };
const $ = id => document.getElementById(id);

const CATEGORIAS = {
  tora:    { nome: 'Tora',            cor: '#87482a', termo: 'Tronco cortado, ainda sem serrar.' },
  serrada: { nome: 'Madeira serrada', cor: '#c08a3e', termo: 'Tora já cortada em tábuas ou pranchas.' },
  lamina:  { nome: 'Lâmina',          cor: '#0c3733', termo: 'Folha fina de madeira, usada para revestir móveis e painéis.' }
};
const TERMO_FOB = 'Preço com a carga já embarcada no porto de origem, sem frete nem seguro internacional.';
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const FALTA = 'Em atualização';

// Cada volume do ITTO é um ano com 24 edições; isso dá a posição da edição no tempo.
const ordem = numero => { const [v, n] = numero.split(':').map(Number); return v * 24 + n - 1; };
const produtos = DADOS.produtos.filter(p => CATEGORIAS[p.categoria]);
const principais = produtos.filter(p => p.principal);
const edicoes = DADOS.edicoes.map(e => ({ ...e, ordem: ordem(e.numero) })).sort((a, b) => a.ordem - b.ordem);
const atual = edicoes[edicoes.length - 1] || { numero: '', periodo: FALTA, fonte: '', precos: {}, ordem: 0 };
const valido = v => typeof v === 'number' && isFinite(v) && v > 0;
const preco = (p, e = atual) => valido(e.precos[p.id]) ? e.precos[p.id] : null;
const maior = Math.max(1, ...produtos.map(p => preco(p) || 0));

const cambio = window.PAINEL_CAMBIO || {};
const temCambio = valido(cambio.euroEmReais) && !!cambio.data;
const num = v => Math.round(v).toLocaleString('pt-BR');
const euros = v => v === null ? FALTA : '€ ' + num(v);
const reais = v => v === null || !temCambio ? FALTA : 'R$ ' + num(v * cambio.euroEmReais);

/* ---------- Acesso e rastreamento ---------- */
const app = CFG.app || {};
const modoApp = !!app.parametro && new URLSearchParams(location.search).get(app.parametro) === app.valor;
const CHAVE = 'painel-mogno-cadastro';
const form = CFG.formulario || {};
const rd = form.rd || {};
let livre = modoApp;
try { if (localStorage.getItem(CHAVE) === '1') livre = true; } catch (e) { /* armazenamento bloqueado */ }
// Em modo de teste, a liberação vale só enquanto a aba estiver aberta.
try { if (!form.endpoint && !rd.id && sessionStorage.getItem(CHAVE) === 'teste') livre = true; } catch (e) { /* armazenamento bloqueado */ }

function rastrear(evento, dados) {
  if (modoApp || !CFG.gtm) return;
  window.dataLayer.push({ event: evento, ...dados });
}
if (!modoApp && CFG.gtm) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.gtm);
  document.head.append(s);
}

/* ---------- Utilidades de desenho ---------- */
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, pai) => {
  const el = document.createElementNS(NS, tag);
  set(el, attrs);
  if (pai) pai.append(el);
  return el;
};
const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
const html = (tag, texto, classe) => {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
};
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const mistura = (a, b, t) => a + (b - a) * t;
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const chegada = t => 1 - Math.pow(1 - limitar(t, 0, 1), 3);
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

const palco = $('palco'), cena = $('cena'), cartao = $('cartao'), dica = $('dica');
let W = 0, H = 0, modo = 'raiz';

/* ---------- Tronco ---------- */
// Contorno do tronco do guia da marca: raio a cada 10 graus, do cerne e da borda.
const CERNE = [75.7, 73.1, 72.6, 73, 72.6, 71.1, 69.9, 70.1, 71.1, 71.6, 72.6, 73.7, 74.9, 74.3, 72, 70.1, 70.4, 72.5, 73.8, 74.2, 74.5, 74.9, 74.2, 72.6, 72, 72.3, 72.3, 70.6, 68.2, 67.5, 68.9, 71.3, 73.5, 75.4, 77.1, 77.6];
const BORDA = [97.7, 96.2, 96.7, 97.4, 95.7, 93.4, 92.9, 94.8, 97, 97.5, 97.5, 97, 96.2, 94.3, 92.2, 92.6, 96, 99.2, 99.9, 99.1, 98.9, 99.2, 98.4, 96.9, 95.7, 94.8, 92.9, 90.2, 88.8, 90.7, 95, 98.7, 100.3, 100.6, 100.8, 99.7];
const ANOS = 18, ANOS_CERNE = 12; // um anel por ano do ciclo do mogno africano
const gTronco = $('tronco');
const contorno = raios => {
  // Curva fechada suave (Catmull-Rom) pelos pontos do contorno.
  const n = raios.length, p = raios.map((r, k) => [Math.cos(k / n * 2 * Math.PI) * r, Math.sin(k / n * 2 * Math.PI) * r]);
  const f = v => v.toFixed(2);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let k = 0; k < n; k++) {
    const [a, b, c, e] = [p[(k + n - 1) % n], p[k], p[(k + 1) % n], p[(k + 2) % n]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
};
const anel = ano => {
  if (ano > ANOS_CERNE) { const t = (ano - ANOS_CERNE) / (ANOS - ANOS_CERNE); return CERNE.map((c, k) => mistura(c, BORDA[k], t)); }
  const t = ano / ANOS_CERNE;
  return CERNE.map((c, k) => mistura(72.5, c, t) * t * (1 + .025 * (1 - t) * Math.sin(k * .52 + ano)));
};
const aneis = [];
{
  const por = (d, classe, ano) => { const el = svg('path', { d, class: 'anel ' + classe }, gTronco); el.style.animationDelay = ano * 36 + 'ms'; el.style.transitionDelay = (18 - ano) * 28 + 'ms'; return el; };
  por(contorno(BORDA.map(r => r + 2)), 'casca', ANOS);
  for (let ano = ANOS; ano >= 1; ano--) aneis[ano] = por(contorno(anel(ano)), ano > ANOS_CERNE ? 'alburno' : 'cerne', ano);
  svg('circle', { r: .9, class: 'medula' }, gTronco);
}

/* ---------- Marcas: um retângulo arredondado por produto, que muda de forma entre os modos ---------- */
const gMarcas = $('marcas'), gRaizes = $('raizes'), gEixos = $('eixos');
const marcas = produtos.map(p => {
  const c = CATEGORIAS[p.categoria];
  const g = svg('g', { class: 'marca', tabindex: 0, role: 'button' }, gMarcas);
  const m = {
    p, c, g,
    halo: svg('rect', { class: 'halo', fill: c.cor, 'fill-opacity': .14, stroke: c.cor, 'stroke-opacity': 0 }, g),
    forma: svg('rect', { class: 'forma', style: `--cor:${c.cor}` }, g),
    rotulos: svg('g', {}, g),
    nome: null, valor: null, real: null,
    de: null, para: null, agora: { x: 0, y: 0, w: 0, h: 0, r: 0, o: 0, R: 0, a: 0 },
    dx: 0, dy: 0, vx: 0, vy: 0, fio: 0
  };
  m.nome = svg('text', { class: 'nome' }, m.rotulos);
  m.valor = svg('text', { class: 'valor' }, m.rotulos);
  m.real = svg('text', { class: 'real' }, m.rotulos);
  return m;
});

/* ---------- Disposição de cada modo ---------- */
const larguraTexto = (() => {
  const ctx = document.createElement('canvas').getContext('2d');
  const TEXTO = 'Montserrat, sans-serif', NUMERO = '"Barlow Condensed", sans-serif';
  return (t, tam, peso) => { ctx.font = `${peso} ${tam}px ${peso === 700 ? NUMERO : TEXTO}`; return ctx.measureText(t).width; };
})();
let tronco = { x: 0, y: 0, r: 0, o: 1 }, troncoDe = null, troncoPara = null, linhas = null;

const soNumeros = () => modo === 'raiz';
const deitada = () => W > H * (W < 600 ? 1.35 : 1.1);
// Em repouso, só os números. O fio nasce no número (ini) e cresce até o tronco.
const numero = (m, x, y, tam, lado) => {
  const v = preco(m.p), t = v === null ? 15 : tam, yv = y + tam * .74 + 8, real = livre && v !== null, meio = larguraTexto(euros(v), t, 700) / 2;
  return { x, y: yv, w: 0, h: 0, r: 0, R: 0, a: 0, o: 0, soTexto: m.p.principal,
    ini: lado ? [x + lado * (meio + 16), yv - tam * .35] : [x, y - 24],
    caixa: [x - Math.max(meio, larguraTexto(m.c.nome, 15, 600) / 2) - 12, y - 22, 0, (real ? yv + 27 : yv + 10) - y + 22],
    txt: { nome: [x, y], valor: [x, yv], real: [x, yv + 22], ancora: 'middle', tam: t, titulo: m.c.nome } };
};
function disporRaiz() {
  const d = deitada(), r = d ? Math.min(H * .33, W * (W < 600 ? .11 : .17)) : Math.min(W * .29, H * .19), cy = d ? H * .5 : Math.max(H * .27, r + 40);
  const tam = d ? limitar(H * .1, 26, 56) : limitar(H * .08, 28, 40);
  const alt = tam * .74 + 8 + (livre ? 26 : 6), fx = W < 600 ? .2 : .27;
  const pos = d ? { tora: [fx, Math.max(H * .2, 58), 1], serrada: [fx, Math.min(H * .64, H - alt - 6), 1], lamina: [1 - fx, H * .5 - alt * .4, -1] }
    : { tora: [.19, .64, 0], serrada: [.5, .78, 0], lamina: [.82, .64, 0] };
  // Tela baixa, como celular deitado: os dois da esquerda ficam lado a lado.
  if (d && W >= 600 && H < 58 + alt * 2 + 30) { const y = Math.max(58, H * .5 - alt * .4); pos.tora = [.12, y, 1]; pos.serrada = [.3, y, 1]; pos.lamina = [.75, y, -1]; }
  const alvos = marcas.map(m => { const [x, y, l] = pos[m.p.categoria]; return numero(m, W * x, d ? y : Math.min(H * y, H - alt - 30), tam, l); });
  return { t: { x: W / 2, y: cy, r, o: 1 }, alvos };
}
function disporBarras() {
  const marg = limitar(W * .03, 16, 40), topo = H < 300 ? 38 : 52;
  const larg = W - marg * 2, x0 = marg;
  const fila = [...marcas].sort((a, b) => (preco(a.p) ?? Infinity) - (preco(b.p) ?? Infinity));
  const passo = (H - topo - 4) / fila.length, apertado = passo < 40;
  const tam = apertado ? 18 : limitar(passo * .32, 22, 36);
  const alt = apertado ? Math.min(8, Math.max(5, passo - 24)) : limitar(passo * .15, 8, 16);
  const comReal = livre ? larguraTexto('R$ 00.000', 14, 400) + 10 : 0;
  const util = larg - larguraTexto('€ 0.000', tam, 700) - 12 - comReal;
  const alvos = marcas.map(m => {
    const i = fila.indexOf(m), v = preco(m.p);
    const w = v === null ? 0 : util * v / maior, y0 = topo + passo * i;
    const y = y0 + Math.max(20 + alt / 2, 16 + tam * .5), xv = x0 + w + (w ? 10 : 0);
    return {
      x: x0 + w / 2, y, w, h: alt, r: Math.min(4, alt / 2), R: alt / 2, a: 0, o: 1,
      txt: { nome: [x0, y0 + 13], valor: [xv, y + tam * .35], real: [xv + larguraTexto(euros(v), tam, 700) + 10, y + tam * .35], ancora: 'start', tam: v === null ? 15 : tam, titulo: m.p.nome }
    };
  });
  return { t: marcaDagua(), alvos };
}

function disporLinhas() {
  const estreito = W < 600;
  const e = (estreito ? 0 : limitar(W * .03, 16, 40)) + 46, d = Math.ceil(larguraTexto('Madeira serrada', estreito ? 13 : 15, 600)) + (estreito ? 24 : 54);
  const topo = 44, base = H - 30;
  const o0 = edicoes[0].ordem, o1 = atual.ordem;
  const pico = Math.max(...edicoes.flatMap(ed => principais.map(p => preco(p, ed) || 0)));
  const passoY = [100, 200, 250, 500, 1000, 2000].find(s => pico / s <= 2) || Math.ceil(pico / 2000) * 1000;
  const teto = Math.ceil(pico / passoY) * passoY;
  const X = ed => mistura(e, W - d, (ed.ordem - o0) / (o1 - o0));
  const Y = v => mistura(base, topo, v / teto);
  linhas = { X, Y, e, d, topo, base, teto, passoY, o0, o1 };

  // Rótulos no fim das linhas, afastados para não se sobrepor.
  const bloco = livre ? 58 : 42;
  let piso = base + 14;
  const yRot = new Map();
  marcas.filter(m => m.p.principal).sort((a, b) => (preco(a.p) || 0) - (preco(b.p) || 0)).forEach(m => {
    const v = preco(m.p);
    const y = Math.min(Y(v || 0) + bloco / 2, piso);
    yRot.set(m, y);
    piso = y - bloco - 2;
  });
  const alvos = marcas.map(m => {
    const v = preco(m.p), y = Y(v || 0), x = W - d, yb = yRot.get(m) ?? y, lx = x + 13;
    const yV = livre ? yb - 18 : yb;
    return {
      x, y, w: 10, h: 10, r: 5, R: 5, a: 0, o: m.p.principal && v !== null ? 1 : 0, soTexto: m.p.principal,
      txt: { nome: [lx, yV - 25], valor: [lx, yV - 2], real: [lx, yb], ancora: 'start', tam: v === null ? 16 : 24, titulo: m.c.nome }
    };
  });
  return { t: marcaDagua(), alvos };
}
const marcaDagua = () => { const r = Math.min(W, H) * .56; return { x: W * .8, y: H * .72, r, o: .12 }; };
const DISPOR = { raiz: disporRaiz, barras: disporBarras, linhas: disporLinhas };

/* ---------- Fios: ligam o número ao tronco ---------- */
const fios = marcas.map(m => svg('path', { fill: 'none', 'stroke-width': 2, 'stroke-linecap': 'round', pathLength: 1 }, gRaizes));
const pontos = marcas.map(() => svg('circle', { fill: '#87482a', r: 0 }, gRaizes));
function desenharFios() {
  const { x, y, r } = tronco, deitado = deitada();
  let ligado = false;
  marcas.forEach((m, i) => {
    const f = fios[i], ini = m.para && m.para.ini;
    if (!ini || !m.fio || modo !== 'raiz') { f.setAttribute('d', ''); pontos[i].setAttribute('r', 0); return; }
    const fx = ini[0] + m.dx, fy = ini[1] + m.dy, c = m.p.categoria, n = v => v.toFixed(1), g2 = suave(m.fio);
    const em = an => { const ra = r * BORDA[(Math.round(an / 10) + 36) % 36] / 100; return [x + Math.cos(an * Math.PI / 180) * ra, y + Math.sin(an * Math.PI / 180) * ra]; };
    let a, b, q;
    if (deitado) {
      // Chega na tangente, como um anel que se desenrola.
      a = em(c === 'serrada' ? 90 : 270);
      const d = fx - a[0]; b = [a[0] + d * .5, a[1]]; q = [fx - d * .5, fy];
    } else {
      a = em({ tora: 180, serrada: 90, lamina: 0 }[c]);
      const h = fy - a[1]; b = [a[0], a[1] + h * .5]; q = [fx, fy - h * .5];
    }
    set(f, { d: `M${n(fx)} ${n(fy)}C${n(q[0])} ${n(q[1])} ${n(b[0])} ${n(b[1])} ${n(a[0])} ${n(a[1])}`, stroke: '#87482a', 'stroke-dasharray': m.fio < 1 ? `${g2.toFixed(4)} 2` : 'none' });
    set(pontos[i], { cx: n(fx), cy: n(fy), r: n(3.5 * Math.min(1, m.fio * 5)) });
    if (sel === m && m.fio > .88) ligado = true;
  });
  gTronco.classList.toggle('ligado', ligado);
}
/* ---------- Eixos do modo Linhas ---------- */
let gCursor = null;
function desenharEixos() {
  gEixos.replaceChildren();
  gCursor = null;
  if (modo === 'barras') {
    const a = marcas.map(m => m.para);
    const x = Math.min(...a.map(p => p.x - p.w / 2));
    svg('line', { x1: x, x2: x, y1: Math.min(...a.map(p => p.y - p.h / 2)) - 4, y2: Math.max(...a.map(p => p.y + p.h / 2)) + 4, stroke: '#0c3733', 'stroke-opacity': .35 }, gEixos);
  }
  if (modo !== 'linhas') return;
  const { X, Y, e, d, topo, base, teto, passoY, o0, o1 } = linhas;
  for (let v = 0; v <= teto; v += passoY) {
    svg('line', { x1: e, x2: W - d, y1: Y(v), y2: Y(v), stroke: '#0c3733', 'stroke-opacity': v ? .1 : .35 }, gEixos);
    svg('text', { x: e - 8, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, class: 'sec' }, gEixos).textContent = num(v);
  }
  let ultimo = -99;
  for (let o = o0; o <= o1; o++) {
    if (o % 2 && o !== o0) continue;
    const x = X({ ordem: o });
    if (x - ultimo < (ultimo < 0 ? 0 : W < 600 ? 40 : 52)) continue;
    const mes = Math.floor(o % 24 / 2), primeiro = o === o0;
    svg('text', { x, y: base + 20, 'text-anchor': primeiro ? 'start' : 'middle', 'font-size': 12, class: 'sec' }, gEixos)
      .textContent = MESES[mes] + (primeiro || mes === 0 ? ' ' + (1996 + Math.floor(o / 24)) : '');
    ultimo = x + (primeiro ? 36 : 0);
  }
  gCursor = svg('line', { y1: topo, y2: base, stroke: '#0c3733', 'stroke-opacity': .5, visibility: 'hidden' }, gEixos);
  principais.forEach(p => {
    const c = CATEGORIAS[p.categoria].cor;
    for (let i = 1; i < edicoes.length; i++) {
      const a = edicoes[i - 1], b = edicoes[i], va = preco(p, a), vb = preco(p, b);
      if (va === null || vb === null) continue;
      const at = { x1: X(a), y1: Y(va), x2: X(b), y2: Y(vb), stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round' };
      if (b.ordem - a.ordem > 1) at['stroke-dasharray'] = '2 6';
      svg('line', at, gEixos);
    }
    edicoes.forEach(ed => {
      const v = preco(p, ed);
      if (v !== null) svg('circle', { cx: X(ed), cy: Y(v), r: 3, fill: c, stroke: '#f2f4f1', 'stroke-width': 1 }, gEixos);
    });
  });
}

/* ---------- Pintura ---------- */
let sel = null;         // marca em destaque
let selEd = null;       // edição em destaque no modo Linhas
let intro = 0;          // 0 a 1, só na primeira carga
let trans = 1;          // 0 a 1, entre modos

function textos(m) {
  const { txt, soTexto, o } = m.para, v = preco(m.p), por = (el, [x, y], tam) => set(el, { x, y, 'text-anchor': txt.ancora, 'font-size': tam });
  por(m.nome, txt.nome, modo === 'linhas' && W < 600 || W < 350 || H < 300 ? 13 : modo === 'barras' && W < 600 ? 14 : 15);
  por(m.valor, txt.valor, txt.tam);
  por(m.real, txt.real, 14);
  m.nome.textContent = txt.titulo;
  m.real.textContent = livre && v !== null ? reais(v) : '';
  m.temRotulo = o || soTexto;
  const ativo = m.para.o > 0 || soTexto;
  m.g.setAttribute('tabindex', ativo ? 0 : -1);
  m.g.style.display = '';
  const nome = modo === 'barras' ? m.p.nome : m.c.nome;
  m.g.setAttribute('aria-label', `${nome}: ${v === null ? FALTA : num(v) + ' euros por metro cúbico'}${livre && v !== null ? ', ' + reais(v) : ''}. ${m.c.termo}`);
  ativo ? m.g.removeAttribute('aria-hidden') : m.g.setAttribute('aria-hidden', 'true');
}

function pintar() {
  const k = suave(trans);
  if (troncoPara) for (const c in troncoPara) tronco[c] = mistura(troncoDe[c], troncoPara[c], k);
  set(gTronco, { transform: `translate(${tronco.x.toFixed(1)} ${tronco.y.toFixed(1)}) scale(${(tronco.r / 100).toFixed(4)})`, opacity: tronco.o.toFixed(3) });
  const gn = chegada((intro - .62) / .3), gc = chegada((intro - .6) / .4);
  desenharFios();
  gEixos.setAttribute('opacity', limitar(k * 2 - 1, 0, 1).toFixed(3));

  marcas.forEach(m => {
    const a = m.agora;
    for (const c of ['x', 'y', 'w', 'h', 'r', 'o', 'R', 'a']) a[c] = mistura(m.de[c], m.para[c], k);
    const x = a.x + m.dx, y = a.y + m.dy, w = a.w * gn, h = a.h * gn;
    set(m.forma, { x: (x - w / 2).toFixed(1), y: (y - h / 2).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), rx: Math.min(a.r, w / 2, h / 2).toFixed(1), opacity: preco(m.p) === null ? 0 : a.o.toFixed(3) });
    const ativo = sel === m, f = 7, lw = w, lh = h;
    set(m.halo, { x: (x - lw / 2 - f).toFixed(1), y: (y - lh / 2 - f).toFixed(1), width: (lw + f * 2).toFixed(1), height: (lh + f * 2).toFixed(1), rx: (Math.min(a.r, lw / 2, lh / 2) + f).toFixed(1), opacity: ativo ? a.o : 0, 'fill-opacity': .2 });
    if (soNumeros() && m.para.caixa) { const [cx, cy, , ch] = m.para.caixa, meia = m.para.x - cx; set(m.halo, { x: cx + m.dx, y: cy + m.dy, width: meia * 2, height: ch, rx: 8, opacity: ativo ? 1 : 0, 'fill-opacity': 0 }); }
    const vis = m.temRotulo ? limitar(k * 2 - 1, 0, 1) * gn : 0;
    m.rotulos.setAttribute('opacity', vis.toFixed(3));
    m.rotulos.setAttribute('transform', `translate(${m.dx.toFixed(1)} ${m.dy.toFixed(1)})`);
    m.g.setAttribute('opacity', sel && !ativo ? modo === 'barras' ? .5 : soNumeros() ? .28 : 1 : 1);
    if (m.temRotulo) { const v = preco(m.p); m.valor.textContent = v === null ? FALTA : euros(v * gc); }
  });
}

/* ---------- Movimento ---------- */
const ponteiro = { x: 0, y: 0, dentro: false };
let arrasto = null, quadro = 0, antes = 0, inicioIntro = 0, inicioTrans = 0, acordado = 0;
const DUR_INTRO = 2300, DUR_TRANS = 750;

function passo(agora) {
  quadro = 0;
  const dt = Math.min(32, agora - antes || 16) / 16;
  if (intro < 1) {
    if (!inicioIntro) inicioIntro = agora;
    intro = Math.min(1, (agora - inicioIntro) / DUR_INTRO);
    if (intro === 1) gTronco.classList.remove('crescer');
  }
  if (trans < 1) {
    if (!inicioTrans) inicioTrans = agora;
    trans = Math.min(1, (agora - inicioTrans) / DUR_TRANS);
  }
  let vivo = intro < 1 || trans < 1;
  marcas.forEach((m, i) => {
    // O fio cresce em 0,8 s e se recolhe mais rápido.
    const alvo = soNumeros() && sel === m ? 1 : 0;
    if (m.fio !== alvo) { m.fio = calmo.matches ? alvo : limitar(m.fio + (alvo ? dt / 48 : -dt / 22), 0, 1); vivo = true; }
    let ax = 0, ay = 0;
    if (modo === 'raiz' && m.p.principal && !calmo.matches) {
      if (arrasto && arrasto.m === m && arrasto.moveu) {
        m.dx = ponteiro.x - arrasto.ox; m.dy = ponteiro.y - arrasto.oy; m.vx = m.vy = 0; vivo = true;
        return;
      }
      // Balanço leve e atração do cursor.
      ax = Math.sin(agora / 1900 + i * 2) * 4.5; ay = Math.cos(agora / 2300 + i * 1.4) * 4.5;
      if (ponteiro.dentro) {
        const px = ponteiro.x - m.para.x, py = ponteiro.y - m.para.y, dist = Math.hypot(px, py) || 1;
        const forca = 14 * Math.exp(-dist / 240) * Math.min(1, dist / 30);
        ax += px / dist * forca; ay += py / dist * forca;
      }
    }
    m.vx = (m.vx + (ax - m.dx) * .06 * dt) * Math.pow(.84, dt);
    m.vy = (m.vy + (ay - m.dy) * .06 * dt) * Math.pow(.84, dt);
    m.dx += m.vx * dt; m.dy += m.vy * dt;
    if (Math.abs(m.vx) + Math.abs(m.vy) > .12) vivo = true;
    else if (modo !== 'raiz') m.dx = m.dy = 0;
  });
  antes = agora;
  pintar();
  if (vivo || ponteiro.dentro) return pedir();
  // Em repouso, o balanço roda a poucos quadros por segundo para poupar o aparelho.
  if (modo === 'raiz' && !calmo.matches && !document.hidden) acordado = setTimeout(pedir, 50);
}
function pedir() {
  if (quadro) return;
  clearTimeout(acordado);
  quadro = requestAnimationFrame(passo);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });

function dispor(animar) {
  const { t, alvos } = DISPOR[modo]();
  troncoDe = { ...tronco }; troncoPara = t;
  marcas.forEach((m, i) => { m.para = alvos[i]; m.de = animar ? { ...m.agora } : alvos[i]; textos(m); });
  desenharEixos();
  trans = animar && !calmo.matches ? 0 : 1;
  inicioTrans = 0;
  if (trans === 1) troncoDe = t;
  pintar();
  pedir();
}

/* ---------- Cartão de detalhes ---------- */
function abrirCartao(titulo, corpo, x, y, folga) {
  cartao.replaceChildren(html('h2', titulo), ...corpo);
  cartao.hidden = false;
  const cw = cartao.offsetWidth, ch = cartao.offsetHeight;
  let cx, cy;
  if (W < 600) {
    cx = (W - cw) / 2;
    cy = y > H / 2 ? 6 : H - ch - 6;
  } else {
    cx = x + folga + 14 + cw < W - 8 ? x + folga + 14 : x - folga - 14 - cw;
    cy = y - ch / 2;
  }
  cartao.style.left = limitar(cx, 8, Math.max(8, W - cw - 8)) + 'px';
  cartao.style.top = limitar(cy, 4, Math.max(4, H - ch - 4)) + 'px';
}
const linhaCartao = (nome, detalhe, v) => {
  const li = html('li'), a = html('span', nome), b = html('span');
  if (detalhe) a.append(html('small', detalhe));
  b.append(html('b', euros(v)));
  if (livre && v !== null) b.append(html('em', reais(v)));
  li.append(a, b);
  return li;
};
const avisoReais = () => livre ? [] : [html('p', 'Em reais: disponível após o cadastro.', 'suave')];

function mostrarProduto(m) {
  const lista = html('ul');
  const itens = modo === 'barras' ? [m.p] : produtos.filter(p => p.categoria === m.p.categoria);
  itens.forEach(p => lista.append(linhaCartao(p.origem, p.qualidade, preco(p))));
  abrirCartao(modo === 'barras' ? m.p.nome : m.c.nome, [lista, ...avisoReais()], m.para.x + (modo === 'barras' ? m.para.w / 2 : 0), m.para.y, modo === 'barras' ? 110 : Math.max(66, m.para.R));
  posicionarCartao(m);
}
// Largura livre do lado de fora do número: sem ela, o cartão só abre no segundo toque.
const cabeCartao = () => W >= 1260 && H >= 300;
function posicionarCartao(m) {
  if (!soNumeros() || !cabeCartao()) return;
  const [cx, cy, , ch] = m.para.caixa, cw = cartao.offsetWidth, alt = cartao.offsetHeight, meia = m.para.x - cx;
  const x = m.p.categoria === 'lamina' ? m.para.x + meia + 12 : cx - cw - 12, y = cy + ch / 2 - alt / 2;
  cartao.style.left = limitar(x, 8, W - cw - 8) + 'px';
  cartao.style.top = limitar(y, 40, Math.max(40, H - alt - 6)) + 'px';
}
function mostrarEdicao(i) {
  selEd = limitar(i, 0, edicoes.length - 1);
  const ed = edicoes[selEd], x = linhas.X(ed), lista = html('ul');
  set(gCursor, { x1: x, x2: x, visibility: 'visible' });
  [...principais].reverse().forEach(p => lista.append(linhaCartao(CATEGORIAS[p.categoria].nome, '', preco(p, ed))));
  abrirCartao(`Edição ${ed.numero}`, [html('p', ed.periodo, 'suave'), lista], x, H * .25, 0);
}
function mostrarTermo(titulo, texto, x, y, folga) { abrirCartao(titulo, [html('p', texto)], x, y, folga); }

/* ---------- Anos do tronco ---------- */
let anoAtivo = 0;
function marcarAno(ano) {
  if (ano === anoAtivo) return;
  if (sel) { sel = null; pedir(); }
  if (anoAtivo) aneis[anoAtivo].classList.remove('ano');
  anoAtivo = ano;
  if (!ano) { cartao.hidden = true; return; }
  dica.style.opacity = 0;
  aneis[ano].classList.add('ano');
  abrirCartao(`Ano ${ano} de ${ANOS}`, [html('p', 'Cada anel marca um ano do ciclo do mogno africano, até o corte final.')], tronco.x, tronco.y, tronco.r);
  if (W >= 600) {
    cartao.style.left = tronco.x - cartao.offsetWidth / 2 + 'px';
    cartao.style.top = Math.min(tronco.y + tronco.r * 1.05 + 12, H - cartao.offsetHeight - 4) + 'px';
  }
}
function acharAno() {
  const dx = (ponteiro.x - tronco.x) / tronco.r * 100, dy = (ponteiro.y - tronco.y) / tronco.r * 100, dist = Math.hypot(dx, dy);
  const k = Math.round((Math.atan2(dy, dx) / (2 * Math.PI) + 1) * CERNE.length) % CERNE.length;
  for (let ano = 1; ano <= ANOS; ano++) if (dist <= anel(ano)[k]) return ano;
  return 0;
}
gTronco.addEventListener('focus', () => { if (gTronco.matches(':focus-visible') && modo === 'raiz') marcarAno(1); });
gTronco.addEventListener('blur', () => marcarAno(0));
gTronco.addEventListener('keydown', e => {
  const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (!s || modo !== 'raiz') return;
  e.preventDefault();
  marcarAno(limitar(anoAtivo + s, 1, ANOS));
});

let esperaEvento = 0, esperaCartao = 0;
function destacar(m, via) {
  if (m && anoAtivo) marcarAno(0);
  if (sel === m) return;
  sel = m;
  clearTimeout(esperaEvento);
  clearTimeout(esperaCartao);
  if (m) {
    dica.style.opacity = 0;
    if (!soNumeros()) mostrarProduto(m);
    else { cartao.hidden = true; if (cabeCartao()) esperaCartao = setTimeout(() => { if (sel === m && !(arrasto && arrasto.moveu)) mostrarProduto(m); }, calmo.matches ? 0 : 850); }
    esperaEvento = setTimeout(() => rastrear('painel_interacao_preco', { produto: m.p.id, modo, via }), 400);
  } else fecharCartao();
  pedir();
}
function fecharCartao() {
  cartao.hidden = true;
  if (anoAtivo) { aneis[anoAtivo].classList.remove('ano'); anoAtivo = 0; }
  sel = null; selEd = null;
  clearTimeout(esperaEvento); clearTimeout(esperaCartao);
  if (gCursor) gCursor.setAttribute('visibility', 'hidden');
  pedir();
}

/* ---------- Mouse e toque ---------- */
let segurar = 0, segurando = false;
const local = e => { const r = palco.getBoundingClientRect(); ponteiro.x = e.clientX - r.left; ponteiro.y = e.clientY - r.top; };
function achar() {
  const { x, y } = ponteiro;
  let melhor = null, menor = Infinity;
  marcas.forEach(m => {
    const a = m.para;
    if (!a.o && !(soNumeros() && a.soTexto)) return;
    let d;
    if (soNumeros()) {
      const [cx, cy, , ch] = a.caixa, px = x - m.dx, py = y - m.dy;
      d = Math.abs(px - a.x) < a.x - cx + 8 && py > cy - 8 && py < cy + ch + 8 ? Math.hypot(px - a.x, py - a.y) : Infinity;
    } else
    if (modo === 'barras') {
      const passoB = (H - 38) / marcas.length;
      d = Math.abs(y - (a.y - 6)) < passoB / 2 && x > a.x - a.w / 2 - 12 && x < a.x + a.w / 2 + 160 ? Math.abs(y - a.y) : Infinity;
    } else {
      // Área de toque maior que o nó, incluindo o rótulo logo abaixo.
      const dx = x - a.x - m.dx, dy = y - a.y - m.dy, r = Math.max(26, a.R + 8);
      d = Math.hypot(dx, dy) < r || (Math.abs(dx) < 60 && dy > 0 && dy < a.R + 56) ? Math.hypot(dx, dy) : Infinity;
    }
    if (d < menor) { menor = d; melhor = m; }
  });
  return melhor;
}
function apontar(via) {
  if (modo === 'linhas') {
    if (ponteiro.y < 36) return fecharCartao();
    let i = 0;
    edicoes.forEach((ed, k) => { if (Math.abs(linhas.X(ed) - ponteiro.x) < Math.abs(linhas.X(edicoes[i]) - ponteiro.x)) i = k; });
    if (i !== selEd) {
      mostrarEdicao(i);
      dica.style.opacity = 0;
      clearTimeout(esperaEvento);
      esperaEvento = setTimeout(() => rastrear('painel_interacao_preco', { edicao: edicoes[i].numero, modo, via }), 400);
    }
    return;
  }
  const m = achar();
  if (!m && modo === 'raiz') {
    const ano = acharAno();
    if (ano || anoAtivo) return marcarAno(ano);
  }
  destacar(m, via);
}
palco.addEventListener('pointerdown', e => {
  if (e.target.id === 'fob' || e.button) return;
  local(e);
  ponteiro.dentro = true;
  try { palco.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro já encerrado */ }
  const jaEra = sel;
  apontar(e.pointerType);
  if (soNumeros() && jaEra && jaEra === sel) cartao.hidden || cabeCartao() ? mostrarProduto(sel) : cartao.hidden = true;
  const m = modo === 'linhas' ? null : achar();
  arrasto = { m, x0: ponteiro.x, y0: ponteiro.y, ox: ponteiro.x - (m ? m.dx : 0), oy: ponteiro.y - (m ? m.dy : 0), moveu: false };
  clearTimeout(segurar);
  if (m) segurar = setTimeout(() => {
    segurando = true;
    mostrarTermo(m.c.nome, m.c.termo, m.para.x, m.para.y, m.para.w / 2);
    posicionarCartao(m);
  }, 550);
  pedir();
});
palco.addEventListener('pointermove', e => {
  if (e.target.id === 'fob' && !arrasto) return;
  local(e);
  ponteiro.dentro = true;
  if (arrasto && Math.hypot(ponteiro.x - arrasto.x0, ponteiro.y - arrasto.y0) > 8) {
    arrasto.moveu = true;
    clearTimeout(segurar);
    if (arrasto.m && modo === 'raiz' && !segurando) { if (soNumeros()) { clearTimeout(esperaCartao); cartao.hidden = true; } else fecharCartao(); }
  }
  if (segurando) return;
  if (!(arrasto && arrasto.m && modo === 'raiz')) apontar(e.pointerType);
  pedir();
});
function soltar(e) {
  clearTimeout(segurar);
  const m = arrasto && arrasto.m;
  arrasto = null;
  if (e.pointerType !== 'mouse') ponteiro.dentro = false;
  // No toque, a explicação continua na tela até o próximo toque.
  if (segurando && m && e.pointerType === 'mouse') mostrarProduto(m);
  segurando = false;
  pedir();
}
palco.addEventListener('pointerup', soltar);
palco.addEventListener('pointercancel', soltar);
palco.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !arrasto) { ponteiro.dentro = false; fecharCartao(); } });
palco.addEventListener('contextmenu', e => e.preventDefault());

const fob = $('fob');
fob.setAttribute('aria-description', TERMO_FOB);
fob.addEventListener('click', () => { fecharCartao(); mostrarTermo('FOB', TERMO_FOB, fob.offsetLeft, 0, 0); cartao.style.top = '40px'; });
fob.addEventListener('blur', fecharCartao);

/* ---------- Teclado ---------- */
marcas.forEach(m => {
  m.g.addEventListener('focus', () => {
    if (!m.g.matches(':focus-visible')) return;
    if (modo === 'linhas') mostrarEdicao(edicoes.length - 1); else destacar(m, 'teclado');
  });
  m.g.addEventListener('blur', fecharCartao);
  m.g.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (e.repeat) { mostrarTermo(m.c.nome, m.c.termo, m.para.x, m.para.y, m.para.w / 2); posicionarCartao(m); }
      else if (modo === 'linhas') mostrarEdicao(selEd ?? edicoes.length - 1);
      else { sel = m; mostrarProduto(m); pedir(); }
    } else if (modo === 'linhas' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      mostrarEdicao((selEd ?? edicoes.length - 1) + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharCartao(); });

/* ---------- Seletor de modos ---------- */
const botoes = [...document.querySelectorAll('#modos button')].filter(b => {
  const fora = b.dataset.modo === 'linhas' && edicoes.length < 2;
  b.hidden = fora;
  return !fora;
});
function marcarModo() {
  botoes.forEach(b => { const a = b.dataset.modo === modo; b.setAttribute('aria-checked', a); b.tabIndex = a ? 0 : -1; });
  dica.textContent = modo === 'linhas'
    ? (edicoes.some((e, i) => i && e.ordem - edicoes[i - 1].ordem > 1) ? 'Pontilhado: sem dados' : '')
    : matchMedia('(hover:hover)').matches ? 'Passe o mouse em um preço. Clique para ver detalhes.' : 'Toque em um preço. Toque de novo para detalhes.';
  dica.style.opacity = modo === 'barras' ? 0 : 1;
  if (modo === 'linhas') { dica.style.bottom = 'auto'; dica.style.top = '9px'; dica.style.left = 'auto'; dica.style.textAlign = 'right'; }
  else dica.removeAttribute('style');
  if (modo === 'barras') dica.style.opacity = 0;
}
function trocar(novo) {
  if (novo === modo) return;
  fecharCartao();
  modo = novo;
  cena.classList.toggle('agua', modo !== 'raiz');
  intro = 1;
  gTronco.classList.remove('crescer');
  marcarModo();
  gTronco.setAttribute('tabindex', modo === 'raiz' ? 0 : -1);
  dica.hidden = modo === 'raiz' && W < 600 && H < 370;
  dispor(true);
  rastrear('painel_troca_modo', { modo });
}
botoes.forEach((b, i) => {
  b.addEventListener('click', () => trocar(b.dataset.modo));
  b.addEventListener('keydown', e => {
    const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!s) return;
    e.preventDefault();
    const alvo = botoes[(i + s + botoes.length) % botoes.length];
    alvo.focus();
    trocar(alvo.dataset.modo);
  });
});

/* ---------- Textos fixos e tabela para leitor de tela ---------- */
{
  const ed = $('edicao');
  if (!atual.numero) ed.textContent = FALTA;
  else {
    ed.append(`Edição ${atual.numero}, ${atual.periodo}. Fonte: `);
    const a = html(/^https:\/\//.test(atual.fonte) ? 'a' : 'span', 'relatório do ITTO');
    if (a.tagName === 'A') { a.href = atual.fonte; a.target = '_blank'; a.rel = 'noopener'; }
    a.title = 'ITTO Tropical Timber Market Report';
    ed.append(a);
  }
  if (CFG.logo) {
    $('logo').src = CFG.logoSimbolo || CFG.logo;
    $('logo-integral').srcset = CFG.logo;
    $('logo').hidden = false;
  }
  if (CFG.logoRodape) { $('logo-rodape').src = CFG.logoRodape; $('logo-rodape').hidden = false; }
}
function montarTabela() {
  const t = html('table'), cab = html('tr');
  t.append(html('caption', `Preços de referência, edição ${atual.numero}, em euros por metro cúbico, FOB`));
  ['Produto', 'Origem', 'Qualidade', 'Euros', ...(livre ? ['Reais'] : [])].forEach(c => { const h = html('th', c); h.scope = 'col'; cab.append(h); });
  t.append(cab);
  produtos.forEach(p => {
    const l = html('tr'), v = preco(p);
    [p.nome, p.origem, p.qualidade, euros(v), ...(livre ? [reais(v)] : [])].forEach(c => l.append(html('td', c)));
    t.append(l);
  });
  $('tabela').replaceChildren(t);
}

/* ---------- Conversão em reais ---------- */
const mercado = CFG.mercado || {};
if (mercado.link) {
  $('ir-mercado').href = mercado.link;
  $('ir-mercado').textContent = mercado.botao;
  $('ir-mercado').addEventListener('click', () => rastrear('painel_clique_mercado'));
}
function pintarReais() {
  document.body.classList.toggle('livre', livre);
  $('ver-reais').hidden = livre;
  const cotacao = temCambio ? `1 euro = R$ ${cambio.euroEmReais.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}. Câmbio de ${cambio.data}${cambio.fonte ? ', ' + cambio.fonte : ''}.`
    : 'Conversão em reais: em atualização.';
  // Depois do cadastro, o convite para a página do mercado. No app, quem vê já é cliente.
  const convite = livre && !modoApp && !!mercado.link;
  $('ir-mercado').hidden = $('cambio').hidden = !convite;
  $('reais-texto').textContent = convite ? mercado.pergunta : livre ? cotacao : 'Quanto isso representa em reais hoje?';
  $('cambio').textContent = !convite ? '' : temCambio ? `€ 1 = R$ ${cambio.euroEmReais.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} em ${cambio.data}, ${(cambio.fonte || '').split(', ').pop()}` : cotacao;
  document.body.classList.toggle('convite', convite);
  montarTabela();
}
const janela = $('janela'), cadastro = $('cadastro'), erro = $('erro');
$('privacidade').textContent = form.privacidade || '';
if (/^https?:\/\//.test(form.linkPrivacidade || '')) {
  const a = html('a', 'Política de privacidade');
  a.href = form.linkPrivacidade; a.target = '_blank'; a.rel = 'noopener';
  $('privacidade').append(form.privacidade ? ' ' : '', a);
}
if (!form.endpoint) {
  $('teste').hidden = false;
  $('teste').textContent = 'Formulário em teste: os dados digitados não são enviados nem guardados.';
}
function liberar() {
  livre = true;
  if (janela.open) janela.close();
  pintarReais();
  medir();
  if (!$('ir-mercado').hidden) $('ir-mercado').focus({ preventScroll: true });
}
// Guarda só a informação de que houve cadastro, nunca os dados pessoais.
function lembrarCadastro() {
  try { localStorage.setItem(CHAVE, '1'); } catch (x) { /* armazenamento bloqueado */ }
}

/* ---------- Formulário do RD Station ---------- */
const RD_SCRIPT = 'https://d335luupugsy2.cloudfront.net/js/rdstation-forms/stable/rdstation-forms.min.js';
let rdEstado = '';
function montarRd() {
  // Só carrega quando a pessoa pede para ver em reais.
  if (rdEstado) return;
  rdEstado = 'carregando';
  const area = $('rd-formulario'), aviso = $('rd-aviso');
  aviso.textContent = 'Carregando o formulário…';
  area.replaceChildren();
  const alvo = html('div');
  alvo.id = rd.id;
  area.append(alvo);
  const falhou = () => {
    if (rdEstado !== 'carregando') return;
    rdEstado = '';
    olho.disconnect();
    aviso.textContent = 'O formulário não carregou. Verifique a conexão ou o bloqueador de anúncios, feche e tente de novo.';
  };
  const olho = new MutationObserver(() => {
    if (!alvo.querySelector('form')) return;
    // O botão repete o que a pessoa clicou, e o alerta de agradecimento do RD não interrompe o retorno.
    const botao = alvo.querySelector('.bricks-form__submit button'), obrigado = alvo.querySelector('[name=thankyou_message]');
    if (botao) botao.textContent = 'Ver em reais';
    if (obrigado) obrigado.value = '';
    rdEstado = 'pronto';
    aviso.textContent = '';
    olho.disconnect();
    clearTimeout(prazo);
  });
  olho.observe(alvo, { childList: true, subtree: true });
  const prazo = setTimeout(falhou, 12000);
  const criar = () => { try { new window.RDStationForms(rd.id, rd.codigo).createForm(); } catch (x) { falhou(); } };
  if (window.RDStationForms) return criar();
  const s = document.createElement('script');
  s.src = RD_SCRIPT;
  s.onload = criar;
  s.onerror = () => { clearTimeout(prazo); falhou(); };
  document.head.append(s);
}
// O RD devolve a pessoa para #cadastro-ok depois do envio. Na mesma página, isso não recarrega nada.
function conferirRetorno() {
  if (location.hash !== '#cadastro-ok') return;
  history.replaceState(null, '', location.pathname + location.search);
  if (!rd.id || livre) return;
  lembrarCadastro();
  rastrear('painel_formulario_enviado');
  liberar();
}
if (rd.id) {
  cadastro.hidden = true;
  $('rd').hidden = false;
  janela.setAttribute('aria-labelledby', 'rd-titulo');
  $('rd-fechar').addEventListener('click', () => janela.close());
  window.addEventListener('hashchange', conferirRetorno);
  // A lista de países do RD nasce no fim da página, atrás da janela. Aqui ela vem para dentro.
  new MutationObserver(() => {
    if (janela.open) document.querySelectorAll('body>#select2-drop-mask,body>.select2-drop').forEach(e => janela.append(e));
  }).observe(document.body, { childList: true });
}

$('ver-reais').addEventListener('click', () => {
  rastrear('painel_clique_ver_reais');
  if (rd.id) montarRd();
  janela.showModal();
  rastrear('painel_formulario_aberto');
});
$('fechar').addEventListener('click', () => janela.close());
janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });
// Quem chega da página do mercado pelo botão "Ver os preços em reais" (#reais) já encontra o cadastro aberto.
if (location.hash === '#reais') {
  history.replaceState(null, '', location.pathname + location.search);
  if (!livre && !modoApp) {
    rastrear('painel_reais_vindo_do_mercado');
    if (rd.id) montarRd();
    janela.showModal();
    rastrear('painel_formulario_aberto');
  }
}

cadastro.addEventListener('submit', async e => {
  e.preventDefault();
  const campos = [
    [$('nome'), v => v.length > 1, 'Informe seu nome.'],
    [$('email'), v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Confira o e-mail.'],
    [$('telefone'), v => { const n = v.replace(/\D/g, '').length; return n >= 10 && n <= 15; }, 'Informe o telefone com DDD.']
  ];
  const ruins = campos.filter(([c, ok]) => { const r = !ok(c.value.trim()); c.setAttribute('aria-invalid', r); return r; });
  erro.textContent = ruins.map(r => r[2]).join(' ');
  if (ruins.length) return ruins[0][0].focus();
  if (form.endpoint) {
    $('enviar').disabled = true;
    try {
      const r = await fetch(form.endpoint, { method: 'POST', body: new FormData(cadastro), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      lembrarCadastro();
    } catch (x) {
      erro.textContent = 'O cadastro não foi enviado. Verifique a conexão e tente de novo.';
      return;
    } finally { $('enviar').disabled = false; }
    rastrear('painel_formulario_enviado');
  } else {
    try { sessionStorage.setItem(CHAVE, 'teste'); } catch (x) { /* armazenamento bloqueado */ }
  }
  cadastro.reset();
  liberar();
});

/* ---------- Início ---------- */
function medir() {
  W = palco.clientWidth; H = palco.clientHeight;
  if (!W || !H) return;
  if (!cartao.hidden) fecharCartao();
  dica.hidden = modo === 'raiz' && W < 600 && H < 370;
  dispor(false);
}
pintarReais();
marcarModo();
if (calmo.matches) intro = 1; else gTronco.classList.add('crescer');
new ResizeObserver(medir).observe(palco);
if (document.fonts) document.fonts.ready.then(medir);
conferirRetorno();
})();

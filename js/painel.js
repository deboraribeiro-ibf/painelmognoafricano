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

const cambio = CFG.cambio || {};
const temCambio = valido(cambio.euroEmReais) && !!cambio.data;
const num = v => Math.round(v).toLocaleString('pt-BR');
const euros = v => v === null ? FALTA : '€ ' + num(v);
const reais = v => v === null || !temCambio ? FALTA : 'R$ ' + num(v * cambio.euroEmReais);

/* ---------- Acesso e rastreamento ---------- */
const app = CFG.app || {};
const modoApp = !!app.parametro && new URLSearchParams(location.search).get(app.parametro) === app.valor;
const CHAVE = 'painel-mogno-cadastro';
const form = CFG.formulario || {};
let livre = modoApp;
try { if (localStorage.getItem(CHAVE) === '1') livre = true; } catch (e) { /* armazenamento bloqueado */ }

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
{
  const por = (d, classe, ano) => { svg('path', { d, class: 'anel ' + classe }, gTronco).style.animationDelay = ano * 36 + 'ms'; };
  por(contorno(BORDA.map(r => r + 3.4)), 'casca', ANOS);
  for (let ano = ANOS; ano >= 1; ano--) por(contorno(anel(ano)), ano > ANOS_CERNE ? 'alburno' : 'cerne', ano);
  svg('circle', { r: .9, class: 'medula' }, gTronco);
  // O mesmo desenho, em linha, no fundo do topo.
  const fundo = $('aneis');
  for (let ano = 1; ano <= ANOS + 6; ano++) svg('path', { d: contorno(ano <= ANOS ? anel(ano) : BORDA.map(r => r * (1 + (ano - ANOS) * .07))) }, fundo);
}

/* ---------- Marcas: um retângulo arredondado por produto, que muda de forma entre os modos ---------- */
const gMarcas = $('marcas'), gRaizes = $('raizes'), gEixos = $('eixos');
const marcas = produtos.map(p => {
  const c = CATEGORIAS[p.categoria];
  const g = svg('g', { class: 'marca', tabindex: 0, role: 'button' }, gMarcas);
  const m = {
    p, c, g,
    halo: svg('rect', { class: 'halo', fill: c.cor, 'fill-opacity': .14, stroke: c.cor, 'stroke-opacity': 0 }, g),
    forma: svg('rect', { fill: c.cor }, g),
    rotulos: svg('g', {}, g),
    nome: null, valor: null, real: null,
    de: null, para: null, agora: { x: 0, y: 0, w: 0, h: 0, r: 0, o: 0 },
    dx: 0, dy: 0, vx: 0, vy: 0, realce: 0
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

function disporRaiz() {
  const deitado = W > H * 1.1, baixo = H < 300;
  const R = deitado ? Math.min(H * .27, W * .16) : Math.min(W * .27, H * .19);
  const t = { x: W / 2, y: deitado ? H * .5 : H * .29, r: R, o: 1 };
  const pos = deitado && baixo && W > 600
    ? { tora: [.11, .27], serrada: [.27, .56], lamina: [.8, .38] }
    : deitado
    ? { tora: [.22, .2], serrada: [.2, baixo ? .62 : .64], lamina: [.79, baixo ? .38 : .42] }
    : { tora: [.16, .62], serrada: [.47, .74], lamina: [.81, .58] };
  const Rm = deitado ? Math.min(H * .17, W * .1) : Math.min(W * .14, H * .115);
  const tamValor = baixo ? 24 : deitado ? limitar(H * .068, 30, 42) : limitar(H * .068, 24, 32);
  const alvos = marcas.map(m => {
    const v = preco(m.p);
    const [fx, fy] = pos[m.p.categoria];
    // A área do nó acompanha o preço.
    const r = v === null ? Rm * .35 : Math.max(7, Rm * Math.sqrt(v / maior));
    const x = W * fx, y = H * fy;
    const lx = x, base = y + r + (baixo ? 18 : 25);
    return {
      x, y, w: r * 2, h: r * 2, r, o: m.p.principal ? 1 : 0,
      txt: { nome: [lx, base], valor: [lx, base + tamValor * .74 + 8], real: [lx, base + tamValor * .74 + 27], ancora: 'middle', tam: v === null ? 15 : tamValor, titulo: m.c.nome }
    };
  });
  return { t, alvos };
}

function disporBarras() {
  const marg = limitar(W * .03, 16, 40), topo = H < 300 ? 38 : 52;
  const larg = W - marg * 2, x0 = marg;
  const fila = [...marcas].sort((a, b) => (preco(a.p) ?? Infinity) - (preco(b.p) ?? Infinity));
  const passo = (H - topo - 4) / fila.length, apertado = passo < 40;
  const tam = apertado ? 18 : limitar(passo * .32, 22, 36);
  const alt = apertado ? Math.max(6, passo - 24) : limitar(passo * .3, 12, 30);
  const comReal = livre ? larguraTexto('R$ 00.000', 14, 400) + 10 : 0;
  const util = larg - larguraTexto('€ 0.000', tam, 700) - 12 - comReal;
  const alvos = marcas.map(m => {
    const i = fila.indexOf(m), v = preco(m.p);
    const w = v === null ? 0 : util * v / maior, y0 = topo + passo * i;
    const y = y0 + 20 + alt / 2, xv = x0 + w + (w ? 10 : 0);
    return {
      x: x0 + w / 2, y, w, h: alt, r: Math.min(4, alt / 2), o: 1,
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
  const passoY = [100, 200, 250, 500, 1000, 2000].find(s => pico / s <= 4) || Math.ceil(pico / 4000) * 1000;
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
      x, y, w: 12, h: 12, r: 6, o: m.p.principal && v !== null ? 1 : 0, soTexto: m.p.principal,
      txt: { nome: [lx, yV - 25], valor: [lx, yV - 2], real: [lx, yb], ancora: 'start', tam: v === null ? 16 : 24, titulo: m.c.nome }
    };
  });
  return { t: marcaDagua(), alvos };
}
const marcaDagua = () => ({ x: W * .8, y: H * .72, r: Math.min(W, H) * .56, o: .13 });
const DISPOR = { raiz: disporRaiz, barras: disporBarras, linhas: disporLinhas };

/* ---------- Raízes ---------- */
const caminhoRaiz = (a, b, c, d, w0, w1, ate = 1) => {
  // Curva de Bézier com espessura que afina até a ponta.
  const n = 16, esq = [], dir = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n * ate, u = 1 - t;
    const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0];
    const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1];
    const tx = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (d[0] - c[0]);
    const ty = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (d[1] - c[1]);
    const l = Math.hypot(tx, ty) || 1, w = (w1 + (w0 - w1) * Math.pow(1 - t, 1.7)) / 2;
    esq.push((x - ty / l * w).toFixed(1) + ' ' + (y + tx / l * w).toFixed(1));
    dir.unshift((x + ty / l * w).toFixed(1) + ' ' + (y - tx / l * w).toFixed(1));
  }
  return 'M' + esq.join('L') + 'L' + dir.join('L') + 'Z';
};
const ponto = (a, b, c, d, t) => [0, 1].map(k => { const u = 1 - t; return u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; });
const soltas = svg('path', { fill: '#593623', 'fill-opacity': .16 }, gRaizes);
const finas = svg('path', { fill: '#593623', 'fill-opacity': .4 }, gRaizes);
const mestras = svg('path', { fill: '#593623' }, gRaizes);

function desenharSoltas(g) {
  // Raízes curtas em volta do tronco, sem dado associado: só desenho.
  let d = '';
  const { x, y, r } = tronco;
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * Math.PI * 2 + .25 * Math.sin(i * 7), l = r * (1.45 + .5 * Math.abs(Math.sin(i * 2.7))) * (.5 + .5 * g);
    const b = a + (i % 2 ? .22 : -.2), q = (ang, raio) => [x + Math.cos(ang) * raio, y + Math.sin(ang) * raio];
    d += caminhoRaiz(q(a, r * .85), q(a, mistura(r, l, .4)), q(b, mistura(r, l, .7)), q(b + (i % 3 - 1) * .12, l), r * .15, .8, g || .001);
  }
  soltas.setAttribute('d', d);
}
function desenharMestras(g) {
  let dm = '', df = '';
  marcas.forEach((m, i) => {
    if (!m.p.principal) return;
    const { x, y, r } = tronco, fx = m.agora.x + m.dx, fy = m.agora.y + m.dy;
    const ang = Math.atan2(fy - y, fx - x), L = Math.hypot(fx - x, fy - y), lado = i % 2 ? 1 : -1;
    const q = (a, raio) => [x + Math.cos(a) * raio, y + Math.sin(a) * raio];
    const a = q(ang + lado * .3, r * .8), b = q(ang + lado * .34, mistura(r, L, .42)), c = q(ang - lado * .2, mistura(r, L, .66)), d = [fx, fy];
    dm += caminhoRaiz(a, b, c, d, r * .27, 3, g || .001);
    [[.34, 1, .3], [.52, -1, .26], [.7, 1, .17]].forEach(([t, s, tam]) => {
      if (g < t) return;
      const p0 = ponto(a, b, c, d, t), p1 = ponto(a, b, c, d, t + .04), dir = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const comp = L * tam * limitar((g - t) * 3, 0, 1), v = (an, k) => [p0[0] + Math.cos(an) * k, p0[1] + Math.sin(an) * k];
      df += caminhoRaiz(p0, v(dir + s * .35, comp * .35), v(dir + s * .75, comp * .7), v(dir + s * .62, comp), r * .07, .8);
    });
  });
  mestras.setAttribute('d', dm);
  finas.setAttribute('d', df);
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
      if (v !== null) svg('circle', { cx: X(ed), cy: Y(v), r: 4, fill: c, stroke: '#fff', 'stroke-width': 1.5 }, gEixos);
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
  por(m.nome, txt.nome, modo === 'linhas' && W < 600 || H < 300 ? 13 : modo === 'barras' && W < 600 ? 14 : 15);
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
  if (troncoPara) for (const c of ['x', 'y', 'r', 'o']) tronco[c] = mistura(troncoDe[c], troncoPara[c], k);
  set(gTronco, { transform: `translate(${tronco.x.toFixed(1)} ${tronco.y.toFixed(1)}) scale(${(tronco.r / 100).toFixed(4)})`, opacity: tronco.o.toFixed(3) });
  const gr = chegada((intro - .48) / .4), gn = chegada((intro - .62) / .3), gc = chegada((intro - .6) / .4);
  const raiz = modo === 'raiz' ? (trans < 1 ? k : 1) : 1 - k;
  gRaizes.setAttribute('opacity', raiz.toFixed(3));
  if (raiz > 0) { desenharMestras(gr); if (trans < 1 || intro < 1 || !soltas.hasAttribute('d') || soltas.sujo) { desenharSoltas(gr); soltas.sujo = false; } }
  gEixos.setAttribute('opacity', limitar(k * 2 - 1, 0, 1).toFixed(3));

  marcas.forEach(m => {
    const a = m.agora;
    for (const c of ['x', 'y', 'w', 'h', 'r', 'o']) a[c] = mistura(m.de[c], m.para[c], k);
    const x = a.x + m.dx, y = a.y + m.dy, w = a.w * gn, h = a.h * gn;
    const falta = preco(m.p) === null;
    set(m.forma, { x: (x - w / 2).toFixed(1), y: (y - h / 2).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), rx: Math.min(a.r, w / 2, h / 2).toFixed(1), opacity: a.o.toFixed(3) });
    if (falta) set(m.forma, { fill: '#fff', stroke: m.c.cor, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
    const ativo = sel === m, f = 7;
    set(m.halo, { x: (x - w / 2 - f).toFixed(1), y: (y - h / 2 - f).toFixed(1), width: (w + f * 2).toFixed(1), height: (h + f * 2).toFixed(1), rx: (Math.min(a.r, w / 2, h / 2) + f).toFixed(1), opacity: ativo || (modo === 'raiz' && trans === 1) ? a.o : 0, 'fill-opacity': ativo ? .3 : .12 });
    const vis = m.temRotulo ? limitar(k * 2 - 1, 0, 1) * gn : 0;
    m.rotulos.setAttribute('opacity', vis.toFixed(3));
    m.rotulos.setAttribute('transform', `translate(${m.dx.toFixed(1)} ${m.dy.toFixed(1)})`);
    m.g.setAttribute('opacity', sel && !ativo && modo === 'barras' ? .5 : 1);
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
    let ax = 0, ay = 0;
    if (modo === 'raiz' && m.p.principal && !calmo.matches) {
      if (arrasto && arrasto.m === m && arrasto.moveu) {
        m.dx = ponteiro.x - arrasto.ox; m.dy = ponteiro.y - arrasto.oy; m.vx = m.vy = 0; vivo = true;
        return;
      }
      // Balanço leve e atração do cursor.
      ax = Math.sin(agora / 1900 + i * 2) * 2.2; ay = Math.cos(agora / 2300 + i * 1.4) * 2.2;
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
  soltas.sujo = true;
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
  abrirCartao(modo === 'barras' ? m.p.nome : m.c.nome, [lista, ...avisoReais()], m.para.x + (modo === 'barras' ? m.para.w / 2 : 0), m.para.y, modo === 'barras' ? 110 : m.para.w / 2);
}
function mostrarEdicao(i) {
  selEd = limitar(i, 0, edicoes.length - 1);
  const ed = edicoes[selEd], x = linhas.X(ed), lista = html('ul');
  set(gCursor, { x1: x, x2: x, visibility: 'visible' });
  [...principais].reverse().forEach(p => lista.append(linhaCartao(CATEGORIAS[p.categoria].nome, '', preco(p, ed))));
  abrirCartao(`Edição ${ed.numero}`, [html('p', ed.periodo, 'suave'), lista], x, H * .25, 0);
}
function mostrarTermo(titulo, texto, x, y, folga) { abrirCartao(titulo, [html('p', texto)], x, y, folga); }

let esperaEvento = 0;
function destacar(m, via) {
  if (sel === m) return;
  sel = m;
  clearTimeout(esperaEvento);
  if (m) {
    dica.style.opacity = 0;
    mostrarProduto(m);
    esperaEvento = setTimeout(() => rastrear('painel_interacao_preco', { produto: m.p.id, modo, via }), 400);
  } else fecharCartao();
  pedir();
}
function fecharCartao() {
  cartao.hidden = true;
  sel = null; selEd = null;
  clearTimeout(esperaEvento);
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
    if (!a.o) return;
    let d;
    if (modo === 'barras') {
      const passoB = (H - 38) / marcas.length;
      d = Math.abs(y - (a.y - 6)) < passoB / 2 && x > a.x - a.w / 2 - 12 && x < a.x + a.w / 2 + 160 ? Math.abs(y - a.y) : Infinity;
    } else {
      // Área de toque maior que o nó, incluindo o rótulo logo abaixo.
      const dx = x - a.x - m.dx, dy = y - a.y - m.dy, r = Math.max(26, a.r + 8);
      d = Math.hypot(dx, dy) < r || (Math.abs(dx) < 60 && dy > 0 && dy < a.r + 56) ? Math.hypot(dx, dy) : Infinity;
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
  destacar(achar(), via);
}
palco.addEventListener('pointerdown', e => {
  if (e.target.id === 'fob' || e.button) return;
  local(e);
  ponteiro.dentro = true;
  try { palco.setPointerCapture(e.pointerId); } catch (x) { /* ponteiro já encerrado */ }
  apontar(e.pointerType);
  const m = modo === 'linhas' ? null : achar();
  arrasto = { m, x0: ponteiro.x, y0: ponteiro.y, ox: ponteiro.x - (m ? m.dx : 0), oy: ponteiro.y - (m ? m.dy : 0), moveu: false };
  clearTimeout(segurar);
  if (m) segurar = setTimeout(() => {
    segurando = true;
    mostrarTermo(m.c.nome, m.c.termo, m.para.x, m.para.y, m.para.w / 2);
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
    if (arrasto.m && modo === 'raiz' && !segurando) fecharCartao();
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
      if (e.repeat) mostrarTermo(m.c.nome, m.c.termo, m.para.x, m.para.y, m.para.w / 2);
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
    : 'Toque para ver detalhes. Segure para entender o termo.';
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
  if (CFG.logo) { $('logo').src = CFG.logo; $('logo').hidden = false; }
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
function pintarReais() {
  document.body.classList.toggle('livre', livre);
  $('ver-reais').hidden = livre;
  $('reais-texto').textContent = !livre ? 'Quanto isso representa em reais hoje?'
    : temCambio ? `1 euro = R$ ${cambio.euroEmReais.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}. Câmbio de ${cambio.data}${cambio.fonte ? ', ' + cambio.fonte : ''}.`
    : 'Conversão em reais: em atualização.';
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
$('ver-reais').addEventListener('click', () => {
  rastrear('painel_clique_ver_reais');
  janela.showModal();
  rastrear('painel_formulario_aberto');
});
$('fechar').addEventListener('click', () => janela.close());
janela.addEventListener('click', e => { if (e.target === janela) janela.close(); });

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
      // Guarda só a informação de que houve cadastro, nunca os dados pessoais.
      try { localStorage.setItem(CHAVE, '1'); } catch (x) { /* armazenamento bloqueado */ }
    } catch (x) {
      erro.textContent = 'O cadastro não foi enviado. Verifique a conexão e tente de novo.';
      return;
    } finally { $('enviar').disabled = false; }
    rastrear('painel_formulario_enviado');
  }
  livre = true;
  cadastro.reset();
  janela.close();
  pintarReais();
  medir();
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
})();

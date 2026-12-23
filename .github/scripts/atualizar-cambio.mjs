// Grava em cambio.js a última cotação de venda do euro publicada pelo Banco Central.
import { readFileSync, writeFileSync } from 'node:fs';

const URL_BC = process.env.URL_BC || 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.21619/dados/ultimos/1?formato=json';
const ARQUIVO = 'cambio.js';
const VARIACAO_MAXIMA = 0.1;

const parar = motivo => { console.error('Câmbio não atualizado: ' + motivo); process.exit(1); };
const dia = d => d.split('/').reverse().join('');

async function buscar() {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(URL_BC, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error('resposta ' + r.status);
      return await r.json();
    } catch (e) {
      if (tentativa === 3) parar('Banco Central indisponível (' + e.message + ').');
      await new Promise(ok => setTimeout(ok, tentativa * 5000));
    }
  }
}

const dados = await buscar();
const ultimo = Array.isArray(dados) ? dados.at(-1) : null;
const valor = Number(ultimo?.valor), data = String(ultimo?.data);
if (!(valor > 0) || !/^\d{2}\/\d{2}\/\d{4}$/.test(data)) parar('formato inesperado.');

const texto = readFileSync(ARQUIVO, 'utf8');
const antes = Number(texto.match(/euroEmReais: ([\d.]+)/)?.[1]), dataAntes = texto.match(/data: "([\d/]+)"/)?.[1];
if (!antes || !dataAntes) parar('cambio.js sem valor ou data.');
if (dia(data) < dia(dataAntes)) parar(`a cotação recebida (${data}) é mais antiga que a atual (${dataAntes}).`);
if (Math.abs(valor / antes - 1) > VARIACAO_MAXIMA) parar(`variação acima de 10%, de ${antes} para ${valor}. Confira e ajuste à mão.`);

writeFileSync(ARQUIVO, texto.replace(/euroEmReais: [\d.]+/, 'euroEmReais: ' + valor).replace(/data: "[\d/]+"/, `data: "${data}"`));
console.log(`Euro: R$ ${valor}, cotação de ${data}.`);

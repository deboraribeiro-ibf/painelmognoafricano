# Painel de preços do mogno africano

Página única em HTML, CSS e JavaScript puros. Mostra os preços de referência publicados pelo ITTO (Tropical Timber Market Report).

## Arquivos

| Arquivo | Para quê |
|---|---|
| `dados.js` | Preços de cada edição do ITTO. É o único arquivo a mudar a cada quinzena. |
| `cambio.js` | Câmbio do dia, atualizado por rotina. |
| `config.js` | Logo, formulário, GTM e parâmetro do app. |
| `css/painel.css` | Cores e fonte, no bloco `:root`. |
| `index.html`, `js/painel.js` | Estrutura e funcionamento. |

## Atualizar os preços

1. Abra `dados.js` e copie o último bloco de `edicoes`.
2. Cole no fim, separado por vírgula, e troque número, período, fonte e preços.
3. Preço ausente no relatório: escreva `null`. O painel mostra "Em atualização".

A edição de número mais alto aparece como atual. O modo Linhas some quando há uma só edição.

## Câmbio

O arquivo `cambio.js` é atualizado pela rotina "Atualizar câmbio" (aba Actions), de segunda a sexta, no meio da tarde. Ela busca a cotação de venda do euro na série 21619 do Banco Central, e grava valor e data. A publicação automática no GitHub Pages está desligada enquanto o painel é de uso interno.

- Se a busca falhar ou o valor variar mais de 10% de uma vez, nada muda e a rotina aparece com erro em Actions. O painel segue com o último valor e a data dele.
- Para rodar na hora: Actions, "Atualizar câmbio", Run workflow.
- Para tirar a conversão do ar: desative a rotina em Actions e troque `euroEmReais` por `null`. O painel mostra "Em atualização".

## Modos de acesso

- Público: `index.html`
- App: `index.html?modo=app`, com reais abertos, sem formulário e sem rastreamento

O parâmetro não é uma trava de segurança: quem conhecer o endereço vê os valores em reais.

## Formulário

O cadastro usa o formulário do RD Station, definido em `formulario.rd`, no `config.js`. Ele só é carregado quando a pessoa clica em "Ver em reais", e nunca no modo app.

No RD, o formulário precisa redirecionar para o endereço do painel terminado em `#cadastro-ok`, com a mensagem de agradecimento desligada. É esse retorno que abre os valores em reais, sem recarregar a página. Sem o redirecionamento, o contato chega ao RD, mas os reais não abrem. O painel troca o texto do botão para "Ver em reais" e silencia a mensagem de agradecimento.

O navegador guarda só o fato de que houve cadastro.

Com `rd.id` vazio, vale o formulário próprio: envia um POST (`multipart/form-data`) com `nome`, `email` e `telefone` para `endpoint`. Sem `endpoint`, ele fica em teste, não envia nada, e os reais ficam liberados só enquanto a aba estiver aberta.

## Página do mercado

A pasta `mercado` guarda a base da futura LP editorial. Ela usa as fontes e imagens do painel e, por estar no mesmo endereço, vai reconhecer quem já se cadastrou e ler os mesmos `dados.js` e `cambio.js`.

- O convite para ela aparece no painel quando os reais são liberados. Texto e link ficam em `mercado`, no `config.js`.
- Enquanto estiver em preparação, a página tem `noindex`. Retire essa linha quando a LP ficar pronta.

## Eventos no GTM

`painel_troca_modo`, `painel_interacao_preco`, `painel_clique_ver_reais`, `painel_formulario_aberto`, `painel_formulario_enviado`, `painel_clique_mercado`.

## Publicar

No GitHub: Settings, Pages, Deploy from a branch, `main`, pasta raiz.

## Marca

Segue o guia "A evolução da marca IBF" (dezembro de 2026):

- Títulos e números em Barlow Condensed Bold; textos em Montserrat. As duas têm licença aberta, na pasta `fontes`.
- Fundo claro `#F2F4F1`, com dois anéis em verde suave atrás do tronco. Base e lâmina em verde-escuro `#0C3733`. Verde-lima `#98BD11` e vermelho folha `#B50404` só em detalhes, nunca encostados.
- Tronco com 18 anéis, um por ano do ciclo, com o contorno do guia.
- Topo com a nova identidade (dois anéis e IBF no centro), redesenhada em curvas a partir do guia. Rodapé com o logo atual.
- Os nós repetem o símbolo: dois anéis e um centro. A área do anel de fora acompanha o preço.
- Passar o cursor ou o dedo pelo tronco mostra o ano de cada anel.

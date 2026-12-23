# Painel de preços do mogno africano

Página única em HTML, CSS e JavaScript puros. Mostra os preços de referência publicados pelo ITTO (Tropical Timber Market Report).

## Arquivos

| Arquivo | Para quê |
|---|---|
| `dados.js` | Preços de cada edição do ITTO. É o único arquivo a mudar a cada quinzena. |
| `config.js` | Câmbio, logo, formulário, GTM e parâmetro do app. |
| `css/painel.css` | Cores e fonte, no bloco `:root`. |
| `index.html`, `js/painel.js` | Estrutura e funcionamento. |

## Atualizar os preços

1. Abra `dados.js` e copie o último bloco de `edicoes`.
2. Cole no fim, separado por vírgula, e troque número, período, fonte e preços.
3. Preço ausente no relatório: escreva `null`. O painel mostra "Em atualização".

A edição de número mais alto aparece como atual. O modo Linhas some quando há uma só edição.

## Atualizar o câmbio

Em `config.js`, troque `euroEmReais` e `data` juntos. O valor inicial é a PTAX de venda do euro no Banco Central.

## Modos de acesso

- Público: `index.html`
- App: `index.html?modo=app`, com reais abertos, sem formulário e sem rastreamento

O parâmetro não é uma trava de segurança: quem conhecer o endereço vê os valores em reais.

## Formulário

Com `endpoint` vazio, o formulário fica em teste e não envia nada. Preenchido, envia um POST (`multipart/form-data`) com `nome`, `email` e `telefone`. O serviço precisa responder com status 2xx e aceitar chamadas do domínio da página (CORS). O navegador guarda só o fato de que houve cadastro.

## Eventos no GTM

`painel_troca_modo`, `painel_interacao_preco`, `painel_clique_ver_reais`, `painel_formulario_aberto`, `painel_formulario_enviado`.

## Publicar

No GitHub: Settings, Pages, Deploy from a branch, `main`, pasta raiz.

## Marca

Segue o guia "A evolução da marca IBF" (dezembro de 2026):

- Títulos e números em Barlow Condensed Bold; textos em Montserrat. As duas têm licença aberta, na pasta `fontes`.
- Fundo branco e verde-escuro `#0C3733` nos textos; verde-lima `#98BD11` só no modo ativo, no botão e nos reais do cartão; vermelho folha `#B50404` só nos erros do formulário.
- Tronco com 18 anéis, um por ano do ciclo, com o contorno do guia.
- Logo atual, na versão reduzida. O símbolo dos dois anéis só entra após a aprovação da diretoria.

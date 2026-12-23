/* Configuração do painel. Preencha entre aspas; o que ficar vazio fica desligado. */
window.PAINEL_CONFIG = {
  // Nova identidade, no topo: integral em telas largas, símbolo nas demais.
  logo: "imagens/ibf-integral.svg",
  logoSimbolo: "imagens/ibf-simbolo.svg",
  // Logo atual, no rodapé. Imagem tirada do guia em PDF; troque pelo SVG oficial.
  logoRodape: "imagens/logo-ibf-reduzida.png",

  formulario: {
    // Formulário do RD Station. Com o id preenchido, ele substitui o formulário próprio.
    // No RD, em "ações do formulário", redirecione para o endereço do painel com #cadastro-ok no final
    // e deixe a mensagem de agradecimento desligada.
    rd: {
      id: "painel-mogno-africano-0aae570448d8f7ce9030",
      codigo: "UA-8937815-4"
    },

    // Usados só quando o RD estiver vazio.
    // Endereço que recebe o cadastro (POST com os campos nome, email e telefone).
    // Vazio = modo de teste: abre os valores em reais, mas não envia nem guarda nada.
    endpoint: "",
    privacidade: "",      // aviso curto exibido junto ao formulário
    linkPrivacidade: ""   // endereço da política completa
  },

  // Convite que aparece quando os valores em reais são liberados.
  // Sem link, o convite some. No modo app ele nunca aparece.
  mercado: {
    link: "mercado/index.html",
    pergunta: "O que faz uma madeira valer isso?",
    botao: "Conhecer esse mercado"
  },

  // Exemplo: "GTM-XXXXXXX". Nunca é carregado no modo app.
  gtm: "",

  // O app abre a página com ?modo=app
  app: { parametro: "modo", valor: "app" }
};

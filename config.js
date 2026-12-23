/* Configuração do painel. Preencha entre aspas; o que ficar vazio fica desligado. */
window.PAINEL_CONFIG = {
  // Nova identidade, no topo: integral em telas largas, símbolo nas demais.
  logo: "imagens/ibf-integral.svg",
  logoSimbolo: "imagens/ibf-simbolo.svg",
  // Logo atual, no rodapé. Imagem tirada do guia em PDF; troque pelo SVG oficial.
  logoRodape: "imagens/logo-ibf-reduzida.png",

  formulario: {
    // Endereço que recebe o cadastro (POST com os campos nome, email e telefone).
    // Vazio = modo de teste: abre os valores em reais, mas não envia nem guarda nada.
    endpoint: "",
    privacidade: "",      // aviso curto exibido junto ao formulário
    linkPrivacidade: ""   // endereço da política completa
  },

  // Exemplo: "GTM-XXXXXXX". Nunca é carregado no modo app.
  gtm: "",

  // O app abre a página com ?modo=app
  app: { parametro: "modo", valor: "app" }
};

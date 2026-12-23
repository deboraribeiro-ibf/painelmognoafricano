/* Configuração do painel. Preencha entre aspas; o que ficar vazio fica desligado. */
window.PAINEL_CONFIG = {
  // Câmbio usado na conversão. Atualize valor e data juntos.
  // Para tirar a conversão do ar, use euroEmReais: null (o painel mostra "Em atualização").
  cambio: {
    euroEmReais: 6.0622,
    data: "22/12/2026",
    fonte: "PTAX venda, Banco Central"
  },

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

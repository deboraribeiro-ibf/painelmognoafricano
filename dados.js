/* Preços do ITTO (Tropical Timber Market Report), em euros por metro cúbico, FOB.

   A cada quinzena: copie o último bloco de "edicoes", cole no fim e troque
   número, período, fonte e preços. A edição de número mais alto vira a atual.
   Preço que não saiu no relatório: escreva null. O painel mostra "Em atualização".
   Use ponto só para decimais: 1479, e não 1.479. */
window.PAINEL_DADOS = {
  // "principal" é o produto que representa a categoria nos modos Raiz e Linhas.
  produtos: [
    { id: "tora", categoria: "tora", principal: true,
      nome: "Tora de Khaya", origem: "África Ocidental", qualidade: "Classes LM e B" },
    { id: "serradaKhaya", categoria: "serrada", principal: true,
      nome: "Serrada de Khaya", origem: "África Ocidental", qualidade: "FAS GMS" },
    { id: "serradaIvorensisAr", categoria: "serrada",
      nome: "Serrada de Ivorensis, seca ao ar", origem: "Gana", qualidade: "FAS, seca ao ar" },
    { id: "serradaIvorensisEstufa", categoria: "serrada",
      nome: "Serrada de Ivorensis, seca em estufa", origem: "Gana", qualidade: "FAS, seca em estufa" },
    { id: "lamina", categoria: "lamina", principal: true,
      nome: "Lâmina fatiada de mogno", origem: "Gana", qualidade: "Lâmina fatiada de face" }
  ],

  edicoes: [
    { numero: "30:1", periodo: "1 a 15 de janeiro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_1-15_January%202026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 910, lamina: 1479 } },
    { numero: "30:2", periodo: "16 a 31 de janeiro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS%20_16-31_January2026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 910, lamina: 1479 } },
    { numero: "30:3", periodo: "1 a 15 de fevereiro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_1-15_February_2026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 910, lamina: 1479 } },
    { numero: "30:4", periodo: "16 a 28 de fevereiro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_16-28_February%202026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 910, lamina: 1479 } },
    { numero: "30:9", periodo: "1 a 15 de maio de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_1-15_May.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 889, lamina: 1386 } },
    { numero: "30:10", periodo: "16 a 31 de maio de 2026",
      fonte: "https://www.itto.int/direct/topics/topics_pdf_download/topics_id=202419&no=1",
      precos: { tora: 240, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 889, lamina: 1443 } },
    { numero: "30:12", periodo: "16 a 30 de junho de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_16-30_June2026.pdf",
      precos: { tora: 240, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 889, lamina: 1762 } },
    { numero: "30:16", periodo: "16 a 31 de agosto de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_16-31_August%202026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 927, lamina: 1762 } },
    { numero: "30:17", periodo: "1 a 15 de setembro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_1-15_Sept2026.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 927, lamina: 1762 } },
    { numero: "30:22", periodo: "16 a 30 de novembro de 2026",
      fonte: "https://www.itto.int/files/user/mis/MIS_16-30_November.pdf",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 927, lamina: 1971 } },
    { numero: "30:23", periodo: "1 a 15 de dezembro de 2026",
      fonte: "https://www.itto.int/direct/topics/topics_pdf_download/topics_id=1250001&no=1",
      precos: { tora: 220, serradaKhaya: 420, serradaIvorensisAr: 783, serradaIvorensisEstufa: 927, lamina: 1691 } }
  ]
};

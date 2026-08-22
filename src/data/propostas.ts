export interface Proposta {
  icon: string;
  title: string;
  message: string;
  items: string[];
}

export const propostasData: Proposta[] = [
  {
    icon: "🛐",
    title: "Comunidades Tradicionais de Terreiro",
    message:
      "Terreiro é patrimônio, é território, é política pública. Quem cuida do axé, cuida da cidade.",
    items: [
      "Terreiro Tem Endereço: Regularização fundiária dos barracões e segurança de posse dos territórios tradicionais.",
      "Proteção e segurança dos templos: Linha orçamentária federal para proteção física e protocolo de resposta rápida a ataques.",
      "Chão Sagrado é Meio Ambiente: Preservação ambiental dos territórios e reconhecimento como áreas de relevância socioambiental.",
      "Marco Legal dos Terreiros na Prática: Apoio ao PL 1279/2022, garantindo inviolabilidade dos territórios.",
    ],
  },
  {
    icon: "✊🏾",
    title: "Juventude Negra",
    message:
      "Queremos nossos jovens vivos, na universidade e no trabalho! Não nas estatísticas de violência.",
    items: [
      "Juventude Negra Viva no DF: Territorialização do PJNV com foco em redução da letalidade, saúde mental e primeiro emprego.",
      "Cursinho Popular é Política de Estado: Financiamento estável a cursinhos populares e pré-vestibulares comunitários.",
      "Permanecer para Formar: Ampliação da bolsa-permanência e auxílios para cotistas negros na UnB.",
      "Educação que Emancipa: Apoio à implementação efetiva da Lei 10.639/2003 com formação docente e material didático.",
    ],
  },
  {
    icon: "⚖️",
    title: "Combate ao Racismo",
    message:
      "Racismo estrutural tem endereço: é a fila do SUS, a escola sem a nossa história, a maternidade que falha com a mulher negra.",
    items: [
      "Educação antirracista fiscalizada: Mecanismo federal de monitoramento e fiscalização da Lei 10.639/2003.",
      "Saúde Sem Racismo no DF: Implementação da PNSIPN e enfrentamento à mortalidade materna negra.",
      "Quesito Raça/Cor: Contar para Cuidar: Garantir o preenchimento do quesito raça/cor no SUS.",
      "Observatório das Leis Raciais: Mapeamento legislativo para monitorar PLs da agenda racial.",
      "Acessar Direitos e Superar o Racismo: Emendas para fortalecer serviços públicos nas RAs de maioria negra.",
    ],
  },
  {
    icon: "🏭",
    title: "Direitos Humanos e Trabalho",
    message:
      "Menos exploração, mais vida. Quem trabalha 6x1, quem cuida de um filho atípico, quem é 'PJ' à força, merece proteção do Estado.",
    items: [
      "Vida Além do Trabalho: Fim da Escala 6x1, defendendo redução de jornada sem redução salarial.",
      "Trabalho com Carteira, Não com CNPJ Forçado: Combate à pejotização fraudulenta e regulamentação do trabalho por aplicativos.",
      "Cuidar de Quem Cuida: Apoio a pessoas atípicas e mães atípicas com acompanhamento psicossocial no SUS.",
      "Trabalho Digno no DF: Geração de emprego formal e qualificação profissional nas RAs de maior desemprego.",
    ],
  },
  {
    icon: "🏳️‍🌈",
    title: "População LGBTI+",
    message:
      "Direito de existir, com harmonização técnica com a base de terreiro.",
    items: [
      "SUS que Acolhe: Saúde integral LGBTI+ e ambulatórios trans, defendendo o PAES Pop Trans.",
      "Cidadania também é Trabalho Digno: Programa de empregabilidade trans (bolsa + EJA + intermediação).",
      "Contar Para Proteger: Produção de dados oficiais desagregados e efetivação da criminalização da LGBTfobia.",
      "Existir em Todo Território: Fomento à circulação e produção cultural LGBTI+ em todas as RAs.",
    ],
  },
];

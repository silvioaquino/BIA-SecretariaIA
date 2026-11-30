// Respostas prontas para quem respondeu a abordagem. Base: semana-1/roteiros-de-abordagem.md
// (seções 5 e 6) e semana-1/oferta-piloto.md. Preços e garantia têm que bater com a oferta.
// Sem "server-only": o cartão da fila (client) monta os textos.

type Dados = { nome: string; porte?: string | null };

export type RespostaPronta = { id: string; titulo: string; texto: (p: Dados) => string };

const SITE = "https://biasecretariaia.vercel.app";

const clinica = (nome: string) => nome.split(/ [-–|] /)[0].trim();

/** Preço do piloto da BIA Completa pelo porte estimado; sem porte, fala "a partir de". */
function precoPiloto(porte?: string | null) {
  const mensal =
    porte === "Média"
      ? "R$ 797 por mês (clínicas com 3 a 5 profissionais)"
      : porte === "Grande"
        ? "R$ 997 por mês (clínicas com 6 ou mais profissionais)"
        : "a partir de R$ 397 por mês (clínicas com 1 ou 2 profissionais)";
  return `${mensal}, mais a implantação de R$ 249 (metade do preço, só no piloto)`;
}

const GARANTIA = "E tem garantia: nos primeiros 7 dias, se não gostar por qualquer motivo, eu devolvo o valor inteiro.";
const ANALISE = "Com 30 dias, a gente senta junto e olha os números (atendimentos, consultas marcadas e faltas) para você decidir se continua.";
const COMO_DEMO = "É só responder DEMO aqui que a BIA te atende como se você fosse paciente de uma clínica de demonstração. Para sair, mande SAIR.";

export const RESPOSTAS_PRONTAS: RespostaPronta[] = [
  {
    id: "interesse",
    titulo: "Tem interesse / quer saber mais",
    texto: () =>
      [
        "Que bom! 😊",
        "Funciona assim: a BIA atende o WhatsApp da clínica 24h. Ela agenda, confirma e remarca as consultas direto na agenda de vocês, e tira as dúvidas dos pacientes sobre valores, convênios, endereço e procedimentos.",
        "Quando precisa de uma pessoa, ela passa a conversa para a recepção com um resumo. E quando a recepcionista responde, a BIA sai da conversa.",
        "Não precisa instalar nada: eu configuro tudo com as informações da clínica.",
        `Quer testar agora? ${COMO_DEMO}`,
      ].join("\n\n"),
  },
  {
    id: "custo",
    titulo: "Pergunta se tem custo / quanto custa",
    texto: (p) =>
      [
        "Vou ser bem transparente com você:",
        `o teste de 30 dias da BIA Completa é ${precoPiloto(p.porte)}, pago no início.`,
        GARANTIA,
        ANALISE,
        "Para comparar: uma recepcionista custa mais de R$ 2.500 por mês, e a BIA atende também à noite e no fim de semana.",
        `Antes de qualquer decisão, teste você mesmo. ${COMO_DEMO}`,
      ].join("\n\n"),
  },
  {
    id: "portfolio",
    titulo: "Pediu portfólio ou vídeo de demonstração",
    texto: () =>
      [
        "Ótima pergunta! 😊",
        "Estamos começando aqui na região, por isso estou fazendo o teste de 30 dias com só 3 clínicas: para vocês verem o resultado na própria agenda antes de decidir qualquer coisa.",
        "Mas dá para ver funcionando agora mesmo:",
        `1. ${COMO_DEMO} Pergunte valor, convênio, peça para marcar uma consulta, mande um áudio.`,
        `2. No site tem um exemplo de conversa: ${SITE}`,
        "Se preferir, mostro tudo em 10 minutos por chamada de vídeo ou passo aí na clínica.",
      ].join("\n\n"),
  },
  {
    id: "teste_enviado",
    titulo: "Como usar a demo",
    texto: () =>
      [
        "É bem simples: responda DEMO aqui nesta conversa. 📲",
        "A BIA vai te atender como se você fosse paciente da Clínica Sorriso Litoral, uma clínica de exemplo. Pergunte valor, convênio, endereço, tire dúvidas sobre um procedimento ou peça para marcar uma consulta. Pode mandar áudio também.",
        "Na demonstração ela anota o pedido de horário. Na clínica de vocês, ela marca direto na agenda.",
        "Para sair da demonstração, mande SAIR. Depois me conta o que achou!",
      ].join("\n\n"),
  },
  {
    id: "so_confirmacao",
    titulo: "Quer só a confirmação (mais barata)",
    texto: () =>
      [
        "Dá sim! Para começar, tem a BIA Confirma, a partir de R$ 197 por mês.",
        "Ela confirma as consultas um dia antes pelo WhatsApp da clínica, lembra o paciente no dia e, quando alguém precisa remarcar, avisa a recepção na hora para encaixar outro paciente.",
        "Sem taxa de implantação, com 7 dias de garantia. E se depois quiser a BIA atendendo e agendando 24h, é só passar para a Completa.",
        "Quer que eu te mostre como fica a mensagem de confirmação?",
      ].join("\n\n"),
  },
  {
    id: "sem_convenio",
    titulo: "Não trabalha com convênio",
    texto: () =>
      [
        "Sem problema nenhum! A BIA não depende de convênio: ela funciona igual para atendimento particular.",
        "E no particular cada paciente conta ainda mais: quem manda mensagem à noite e não recebe resposta acaba marcando em outro lugar.",
        "Hoje, quando chega mensagem fora do horário, quem responde aí?",
      ].join("\n\n"),
  },
  {
    id: "sem_convenio_custo",
    titulo: "Sem convênio + só se não tiver custo",
    texto: (p) =>
      [
        "Que bom que gostou! E não ter convênio não é problema: a BIA funciona para atendimento particular, onde cada paciente conta ainda mais no caixa.",
        `Sobre custo, sendo transparente: o teste de 30 dias da BIA Completa é ${precoPiloto(p.porte)}, pago no início. Nos primeiros 7 dias, se não gostar, eu devolvo o valor inteiro. E com 30 dias a gente olha os números juntos para você decidir se continua.`,
        "Se quiser começar só com a confirmação das consultas, tem a BIA Confirma, a partir de R$ 197 por mês.",
        `Antes de qualquer decisão, teste sem compromisso nenhum. ${COMO_DEMO}`,
      ].join("\n\n"),
  },
  {
    id: "descoberta",
    titulo: "Perguntas para entender a clínica",
    texto: () =>
      [
        "Para eu te mostrar como ficaria aí, me tira 4 dúvidas rápidas:",
        "1. Chegam muitas mensagens de pacientes à noite ou no fim de semana? Quem responde?",
        "2. Onde fica a agenda hoje: Google Agenda, algum sistema ou caderno?",
        "3. Mais ou menos quantos pacientes faltam sem avisar por semana?",
        "4. Quantos profissionais atendem na clínica?",
      ].join("\n\n"),
  },
  {
    id: "ja_confirma",
    titulo: "\"A gente já confirma\"",
    texto: () =>
      [
        "Ótimo, então vocês já sabem que confirmar funciona!",
        "A diferença é que a BIA faz isso sozinha, todo dia, sem esquecer ninguém, e libera a recepção para atender quem está na clínica. Quem não pode ir já avisa pelo WhatsApp e a recepção recebe o alerta na hora.",
        "Quanto tempo por dia a recepção gasta confirmando hoje?",
      ].join("\n\n"),
  },
  {
    id: "sistema_confirma",
    titulo: "\"Nosso sistema já manda confirmação\"",
    texto: () =>
      [
        "Que bom! E vocês usam? Mesmo com ela, quantos pacientes ainda faltam por semana?",
        "Pergunto porque na BIA, além de confirmar, quem responde que não pode ir já gera um alerta para a recepção encaixar outro paciente, e toda semana vocês recebem quanto foi recuperado em reais. E eu configuro tudo, sem ninguém precisar mexer no sistema.",
      ].join("\n\n"),
  },
  {
    id: "robo",
    titulo: "\"Paciente não gosta de robô\"",
    texto: () =>
      [
        "Concordo com você.",
        "Por isso a mensagem sai do WhatsApp da própria clínica, com o nome de vocês e um texto escrito do jeito que vocês falam. E qualquer coisa fora do padrão vai direto para a recepção.",
      ].join("\n\n"),
  },
  {
    id: "idosos",
    titulo: "\"Meus pacientes são mais velhos\"",
    texto: () =>
      [
        "Muitos usam WhatsApp, ou um filho usa por eles.",
        "E quem não responder em algumas horas aparece numa lista para a recepção ligar. Ela liga só para quem precisa, não para todo mundo.",
      ].join("\n\n"),
  },
  {
    id: "lgpd",
    titulo: "Dados dos pacientes / LGPD",
    texto: () =>
      [
        "Boa pergunta!",
        "A BIA usa só nome, telefone e horário da consulta. Nada de prontuário, exame ou diagnóstico: a mensagem diz só \"sua consulta\".",
        "Isso fica no contrato, com a clínica como dona dos dados.",
      ].join("\n\n"),
  },
  {
    id: "falar_responsavel",
    titulo: "Vai passar para o(a) doutor(a) / responsável",
    texto: () =>
      [
        "Perfeito, obrigado!",
        "Consegue me dizer o melhor dia e horário para eu falar 10 minutinhos com ele(a)? Pode ser por ligação, vídeo ou passo aí.",
        "A ideia é tirar da recepção essa parte chata de ficar ligando para confirmar.",
      ].join("\n\n"),
  },
  {
    id: "vou_pensar",
    titulo: "\"Vou pensar\"",
    texto: () =>
      [
        "Claro, sem pressa!",
        "Só para eu entender: o que precisaria acontecer para fazer sentido testar?",
        "Estou acompanhando só 3 clínicas por vez, porque acompanho o resultado de uma por uma.",
      ].join("\n\n"),
  },
  {
    id: "marcar",
    titulo: "Marcar a demonstração",
    texto: () =>
      [
        "Combinado!",
        "Tenho horário amanhã às 10h ou às 15h. Algum desses fica bom? Se preferir outro, me diz que eu me ajusto.",
      ].join("\n\n"),
  },
  {
    id: "saudacao",
    titulo: "Responderam com saudação ou mensagem automática",
    texto: (p) =>
      [
        `Oi, pessoal da ${clinica(p.nome)}! 😊`,
        "Quando puderem, me falem: hoje vocês confirmam as consultas um dia antes? E quantos pacientes ainda faltam sem avisar por semana?",
      ].join("\n\n"),
  },
  {
    id: "sem_interesse",
    titulo: "Não tem interesse (encerrar com educação)",
    texto: () =>
      [
        "Tudo bem, obrigado pela atenção! 🙏",
        "Se um dia as faltas virarem um problema, é só me chamar por aqui. Bom trabalho para vocês!",
      ].join("\n\n"),
  },
];

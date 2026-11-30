import type { Especialidade } from "@/generated/prisma/enums";

// Textos de semana-1/roteiros-de-abordagem.md. Se o roteiro mudar, mude aqui também.

type Dados = { nome: string; cidade: string; tipo: Especialidade };

// "Frase extra por tipo" do roteiro (seção 2): o que a BIA Completa faz de especial em cada tipo
const EXTRA: Partial<Record<Especialidade, string>> = {
  ODONTOLOGIA: "Ela explica os procedimentos, como clareamento e implante, e já encaminha para a avaliação.",
  MEDICINA: "Ela informa os convênios aceitos e lembra o paciente de trazer a carteirinha e a guia.",
  OFTALMOLOGIA: "Ela orienta o preparo dos exames, como vir acompanhado quando tem dilatação.",
};

/** O que a BIA Completa faz, numa frase (usada nos textos de venda). */
export const O_QUE_FAZ =
  "Ela agenda, confirma e remarca as consultas direto na agenda da clínica, e tira as dúvidas dos pacientes sobre valores, convênios, endereço e procedimentos.";

/** Saudação pelo horário de Recife. */
export function saudacao(agora = new Date()) {
  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: "America/Recife" }).format(agora));
  return hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
}

/** Nome curto da clínica para usar no texto ("Barros Odontologia", sem " - Paulista"…). */
export function nomeCurto(nome: string) {
  return nome.split(/ [-–|] /)[0].trim();
}

/** 1ª abordagem por WhatsApp (roteiro, seção 2): lidera com a BIA Completa e convida para a demo (DEMO). */
export function primeiraMensagem(p: Dados, remetente: string, agora = new Date()) {
  const extra = EXTRA[p.tipo];
  return [
    `${saudacao(agora)}, tudo bem?
Sou ${remetente}.
Trabalho implantando a BIA-SecretariaIA em clínicas aqui de ${p.cidade}.`,
    "Uma pergunta rápida para quem cuida do WhatsApp da clínica:",
    "Quando um paciente manda mensagem à noite ou no fim de semana, quem responde?",
    "Quantos pedidos de horário chegam fora do expediente?",
    "Pergunto porque montei a BIA, uma secretária virtual que atende o WhatsApp da clínica 24h.",
    O_QUE_FAZ,
    ...(extra ? [extra] : []),
    "Estou buscando 3 clínicas aqui da região para um teste de 30 dias.",
    "Quer ver funcionando agora? Responda DEMO e a BIA te atende como se você fosse um paciente.",
    "Vocês têm interesse?",
  ].join("\n\n");
}

/**
 * Abordagem por e-mail: mesma ideia da 1ª mensagem do WhatsApp, num formato de e-mail.
 * `nome` vazio = e-mail genérico ("Olá, equipe da clínica").
 */
export function emailAbordagem(p: { nome?: string; cidade: string; tipo: Especialidade }, remetente: string, site: string) {
  const clinica = p.nome?.trim() ? nomeCurto(p.nome) : "";
  const extra = EXTRA[p.tipo];
  const assunto = clinica ? `Atendimento 24h no WhatsApp da ${clinica}` : "Sua clínica atendendo no WhatsApp 24h";
  const corpo = [
    `Olá, equipe${clinica ? ` da ${clinica}` : " da clínica"}, tudo bem?`,
    `Meu nome é ${remetente} e trabalho implantando a BIA-SecretariaIA em clínicas aqui de ${p.cidade}.`,
    "Uma pergunta rápida para quem cuida do WhatsApp da clínica: quando um paciente manda mensagem à noite ou no fim de semana, quem responde? E quantos pedidos de horário chegam fora do expediente?",
    `Pergunto porque montei a BIA, uma secretária virtual que atende o WhatsApp da clínica 24h. ${O_QUE_FAZ}`,
    ...(extra ? [extra] : []),
    "Estou buscando 3 clínicas aqui da região para um teste de 30 dias.",
    "Para ver funcionando, é só mandar DEMO no WhatsApp da BIA: ela te atende como se você fosse um paciente. Se preferir, mostro em 10 minutos, por vídeo ou passando aí na clínica.",
    "Vocês têm interesse?",
    `Um abraço,
${remetente}
BIA-SecretariaIA · ${site}`,
  ].join("\n\n");
  return { assunto, corpo };
}

/** Follow-ups (roteiro, seção 7): 3 dias e 7 dias depois. */
export function followUp(n: 1 | 2, p: Dados) {
  if (n === 1) {
    return `Oi, pessoal da ${nomeCurto(p.nome)}! Conseguiram ver minha mensagem sobre o atendimento 24h no WhatsApp? Se não for o momento, sem problema, é só me avisar 🙂`;
  }
  const exemplo: Partial<Record<Especialidade, string>> = {
    ODONTOLOGIA: "pergunte o valor da limpeza ou peça para marcar uma avaliação",
    MEDICINA: "pergunte se aceita o seu convênio ou peça para marcar uma consulta",
    OFTALMOLOGIA: "pergunte como é o exame de vista ou peça para marcar uma consulta",
  };
  return `Oi! Passando só para deixar o convite: responda DEMO aqui e converse com a BIA como se fosse um paciente. Por exemplo, ${exemplo[p.tipo] ?? "peça para marcar uma consulta"}. Leva 2 minutinhos. Se não for o momento, sem problema!`;
}

/** Roteiro da ligação (seção 3). */
export function roteiroLigacao(p: Dados, remetente: string, agora = new Date()) {
  return [
    `${saudacao(agora)}, aqui é ${remetente}. Trabalho com clínicas aqui de ${p.cidade}. É rapidinho: com quem eu falo sobre o atendimento do WhatsApp da clínica?`,
    "(com a pessoa certa) Quando um paciente manda mensagem à noite ou no fim de semana, quem responde? Muita gente pede horário fora do expediente? E paciente faltando sem avisar, acontece muito?",
    "Entendi. Eu tenho a BIA, uma secretária virtual que atende o WhatsApp da clínica 24h: agenda, confirma e remarca as consultas direto na agenda de vocês e tira as dúvidas dos pacientes. Estou fazendo um teste de 30 dias com 3 clínicas da região. Posso passar aí 10 minutos para mostrar no celular?",
  ].join("\n\n");
}

/** Abertura da visita (seção 4). */
export function roteiroVisita(p: Dados, remetente: string, agora = new Date()) {
  return `${saudacao(agora)}! Sou ${remetente}, trabalho com clínicas aqui de ${p.cidade}. Não vim vender plano nem convênio 😄. Vim mostrar uma secretária virtual que atende o WhatsApp da clínica 24h e marca as consultas sozinha. O(a) Dr(a). ou o responsável tem 5 minutinhos hoje, ou prefere que eu volte em outro horário?`;
}

/** Link que abre o WhatsApp com o texto pronto (quem envia é a pessoa, à mão). */
export function linkWhatsapp(telefone: string, texto: string) {
  return `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
}

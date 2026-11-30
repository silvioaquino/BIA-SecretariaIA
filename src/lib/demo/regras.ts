// Regras da demo da BIA Completa no número comercial (sem banco: dá para testar).

/** Quanto tempo a demo fica aberta desde a última mensagem. */
export const DURACAO_DEMO_MS = 2 * 60 * 60 * 1000;

const tirarAcento = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/** "DEMO", "demo!", "Quero testar", "testar a Bia"… (a mensagem inteira, não uma frase com a palavra no meio). */
export function ehPalavraDemo(texto: string) {
  return /^(demo|quero testar|testar a bia|quero ver a demo)\W*$/.test(tirarAcento(texto));
}

/** "SAIR", "sair.", "parar demo"… */
export function ehSair(texto: string) {
  return /^(sair|parar|encerrar|sair da demo|parar demo)\W*$/.test(tirarAcento(texto));
}

export type Rota =
  | "completa" // está na demo: vai para a IA da Completa
  | "abrir_demo" // mandou DEMO: abre a demo (a palavra não vai para a IA)
  | "sair_demo" // mandou SAIR durante a demo
  | "normal"; // prospecção / demo do Confirma, como antes

/**
 * Para onde vai uma mensagem do número comercial.
 * `fromMe` = mensagem enviada pelo próprio número (equipe digitando ou a IA respondendo).
 */
export function decidirRota(c: { ligada: boolean; emSessao: boolean; fromMe: boolean; texto: string }): Rota {
  if (!c.ligada) return "normal";
  if (c.emSessao) {
    if (!c.fromMe && ehSair(c.texto)) return "sair_demo";
    return "completa"; // inclui fromMe: a IA precisa ver a recepção assumindo e os próprios ecos
  }
  if (!c.fromMe && ehPalavraDemo(c.texto)) return "abrir_demo";
  return "normal";
}

export const TEXTO_ENTRADA = [
  "Oi! 😊 Você entrou na *demonstração da BIA Completa*.",
  "A partir de agora, fale comigo como se fosse paciente da *Clínica Sorriso Litoral*, uma clínica odontológica de exemplo. Pergunte valor, convênio, endereço, tire dúvidas sobre clareamento ou implante, peça para marcar uma consulta. Pode mandar áudio também.",
  "Nesta demonstração eu anoto o pedido de horário e aviso a recepção. Na sua clínica, a BIA marca direto no Google Agenda.",
  "Para começar, me manda um *oi*. Para sair da demonstração, é só mandar *SAIR*.",
].join("\n\n");

export const TEXTO_SAIDA = [
  "Pronto, você saiu da demonstração da BIA Completa. 👋",
  "Gostou? Me conta aqui o que achou, que eu te explico como ela fica na sua clínica.",
].join("\n\n");

import { NextResponse, after, type NextRequest } from "next/server";
import { segredoConfere } from "@/lib/segredo";
import { prisma } from "@/lib/prisma";
import { avisarEquipe, enviarTexto, variacoesNumero } from "@/lib/evolution";
import { registrar } from "@/lib/prospeccao/fila";
import { nomeCurto } from "@/lib/prospeccao/mensagens";
import {
  numeroDoContato,
  processarMensagem,
  textoDaMensagem,
  type EventoMensagem,
  type ResultadoMensagem,
} from "@/lib/prospeccao/respostas";
import { abrirSessao, decidirRota, demoLigada, encerrarSessao, sessaoAtiva, TEXTO_ENTRADA, TEXTO_SAIDA } from "@/lib/demo";

// Webhook da instância da Evolution ligada ao WhatsApp COMERCIAL.
// Configure na Evolution (evento MESSAGES_UPSERT):
//   https://SEU_DOMINIO/api/webhooks/whatsapp-comercial?token=<EVOLUTION_WEBHOOK_TOKEN>
// O token vai na URL porque a Evolution não deixa escolher header em todas as versões.
//
// A Evolution só aceita UM webhook por instância, e o mesmo número faz três papéis:
// 1. prospecção: respostas das clínicas da lista ficam aqui (nunca vão para IA);
// 2. demo da BIA Completa: quem manda "DEMO" conversa com a IA (EVOLUTION_REPASSAR_COMPLETA_URL)
//    até mandar "SAIR" ou ficar 2h sem mensagem (liga/desliga em /admin/demo);
// 3. demo do Confirma: o resto vai para EVOLUTION_REPASSAR_URL (o fluxo só responde
//    quem recebeu uma confirmação de teste).
const URL_COMPLETA_PADRAO = "https://wanderingechidna-n8n.cloudfy.live/webhook/bia-completa-entrada";

export async function POST(request: NextRequest) {
  if (!segredoConfere(request.nextUrl.searchParams.get("token"), process.env.EVOLUTION_WEBHOOK_TOKEN)) {
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }

  const bruto = await request.text();
  let corpo: EventoMensagem | EventoMensagem[] | null = null;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });
  }
  if (!corpo) return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });

  // só a instância comercial (se outra instância apontar para cá por engano, ignora)
  const esperada = process.env.EVOLUTION_INSTANCIA_COMERCIAL;
  const eventos = Array.isArray(corpo) ? corpo : [corpo];
  const resultados: (ResultadoMensagem | { demo: string })[] = [];
  const paraConfirma: EventoMensagem[] = [];
  const paraCompleta: EventoMensagem[] = [];
  const envios: { numero: string; texto: string }[] = [];
  const avisos: string[] = [];
  const ligada = await demoLigada();

  for (const ev of eventos) {
    if (esperada && ev.instance && ev.instance !== esperada) {
      resultados.push({ ignorada: "outra instância" });
      continue;
    }

    // ── demo da Completa ──
    const key = ev.data?.key;
    const ehMensagem = !ev.event || ev.event.toLowerCase().replace("_", ".") === "messages.upsert";
    const numero = key?.remoteJid && !key.remoteJid.endsWith("@g.us") && ehMensagem ? numeroDoContato(key) : null;
    if (ligada && numero) {
      const sessao = await sessaoAtiva(numero);
      const texto = textoDaMensagem(ev.data?.message);
      const rota = decidirRota({ ligada, emSessao: Boolean(sessao), fromMe: Boolean(key?.fromMe), texto });

      if (rota === "completa") {
        paraCompleta.push(ev);
        resultados.push({ demo: "repassada para a Completa" });
        continue;
      }
      if (rota === "sair_demo") {
        await encerrarSessao(numero);
        envios.push({ numero, texto: TEXTO_SAIDA });
        resultados.push({ demo: "saiu" });
        continue;
      }
      if (rota === "abrir_demo") {
        resultados.push({ demo: await abrirDemo(ev, numero, envios, avisos) });
        continue;
      }
    }

    // ── prospecção e demo do Confirma (como antes) ──
    const r = await processarMensagem(ev);
    resultados.push(r);
    // Conversa com clínica da prospecção NUNCA vai para outro fluxo:
    // senão a IA de uma demo poderia responder a clínica sozinha.
    if ("ignorada" in r && r.ignorada !== "repetida" && !r.ignorada.startsWith("envio da equipe")) paraConfirma.push(ev);
  }

  const urlConfirma = process.env.EVOLUTION_REPASSAR_URL;
  // sem a variável, usa o fluxo da demo no n8n (sem isso a demo abre e a IA nunca responde)
  const urlCompleta = process.env.EVOLUTION_REPASSAR_COMPLETA_URL || URL_COMPLETA_PADRAO;
  if (paraCompleta.length && !process.env.EVOLUTION_REPASSAR_COMPLETA_URL) {
    console.warn("EVOLUTION_REPASSAR_COMPLETA_URL não configurada: usando", URL_COMPLETA_PADRAO);
  }
  after(async () => {
    for (const { numero, texto } of envios) await enviarTexto(numero, texto);
    for (const texto of avisos) await avisarEquipe(texto);
    if (urlConfirma && paraConfirma.length) {
      await repassar(urlConfirma, Array.isArray(corpo) ? JSON.stringify(paraConfirma) : bruto);
    }
    // a Completa espera um evento por vez
    if (urlCompleta) for (const ev of paraCompleta) await repassar(urlCompleta, JSON.stringify(comNumeroReal(ev)));
  });

  return NextResponse.json({ ok: true, resultados, repassados: paraConfirma.length + paraCompleta.length });
}

/** Mandou DEMO: abre a demo, manda as boas-vindas e avisa a equipe. Clínica da lista conta como resposta. */
async function abrirDemo(ev: EventoMensagem, numero: string, envios: { numero: string; texto: string }[], avisos: string[]) {
  const mensagemId = ev.data?.key?.id;
  // a Evolution às vezes reenvia o mesmo evento
  if (mensagemId && (await prisma.interacaoProspect.findUnique({ where: { mensagemId } }))) return "repetida";

  const p = await prisma.prospect.findFirst({ where: { telefone: { in: variacoesNumero(numero) } } });
  await abrirSessao(numero, "palavra", p?.id);
  envios.push({ numero, texto: TEXTO_ENTRADA });

  const quem = p ? `*${nomeCurto(p.nome)}* (${p.cidade})` : `${ev.data?.pushName ?? "Alguém"} (${numero})`;
  avisos.push(`📲 ${quem} começou a *demo da BIA Completa*.\n\n${process.env.APP_URL ?? ""}/admin/demo`);

  if (p) {
    const detalhe = "DEMO (pediu a demonstração da BIA Completa)";
    if (["novo", "abordado", "sem_resposta"].includes(p.status)) {
      await registrar(p.id, "respondeu", "whatsapp", new Date(), { detalhe, mensagemId });
    } else {
      await prisma.interacaoProspect.create({
        data: { prospectId: p.id, acao: "pediu_demo", statusDe: p.status, statusPara: p.status, por: "whatsapp", detalhe, mensagemId },
      });
    }
  }
  return p ? "aberta para clínica da lista" : "aberta";
}

/**
 * O WhatsApp às vezes manda o contato como "…@lid" (id interno) e o número de verdade em remoteJidAlt.
 * O fluxo da Completa responde para remoteJid: troca pelo número real para a resposta chegar.
 */
function comNumeroReal(ev: EventoMensagem): EventoMensagem {
  const key = ev.data?.key;
  if (!key?.remoteJid?.endsWith("@lid") || !key.remoteJidAlt?.endsWith("@s.whatsapp.net")) return ev;
  return { ...ev, data: { ...ev.data, key: { ...key, remoteJid: key.remoteJidAlt, remoteJidAlt: key.remoteJid } } };
}

async function repassar(url: string, corpo: string) {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo });
    if (!r.ok) console.error("repasse do webhook", url, r.status);
  } catch (e) {
    console.error("repasse do webhook", url, e);
  }
}

import "server-only";
import { prisma } from "@/lib/prisma";
import { variacoesNumero } from "@/lib/evolution";
import { DURACAO_DEMO_MS } from "./regras";

export * from "./regras";

const CHAVE = "demoCompleta";

/** A demo da Completa está ligada? (padrão: desligada) */
export async function demoLigada() {
  const c = await prisma.configuracao.findUnique({ where: { chave: CHAVE } });
  return Boolean((c?.valor as { ligada?: boolean } | null)?.ligada);
}

export async function definirDemoLigada(ligada: boolean) {
  await prisma.configuracao.upsert({
    where: { chave: CHAVE },
    update: { valor: { ligada } },
    create: { chave: CHAVE, valor: { ligada } },
  });
  // desligou: ninguém fica preso na IA
  if (!ligada) await prisma.sessaoDemo.deleteMany({});
}

/** Sessão aberta deste número (com e sem o 9). Se existir, renova o prazo. */
export async function sessaoAtiva(numero: string, agora = new Date()) {
  const s = await prisma.sessaoDemo.findFirst({
    where: { telefone: { in: variacoesNumero(numero) }, expiraEm: { gt: agora } },
  });
  if (!s) return null;
  return prisma.sessaoDemo.update({
    where: { telefone: s.telefone },
    data: { expiraEm: new Date(agora.getTime() + DURACAO_DEMO_MS) },
  });
}

export async function abrirSessao(numero: string, por: string, prospectId?: string | null, agora = new Date()) {
  const telefone = numero.replace(/\D/g, "");
  // limpa sessões vencidas e outra grafia do mesmo número
  await prisma.sessaoDemo.deleteMany({
    where: { OR: [{ expiraEm: { lte: agora } }, { telefone: { in: variacoesNumero(telefone).filter((v) => v !== telefone) } }] },
  });
  const expiraEm = new Date(agora.getTime() + DURACAO_DEMO_MS);
  return prisma.sessaoDemo.upsert({
    where: { telefone },
    update: { expiraEm, por, prospectId: prospectId ?? null },
    create: { telefone, expiraEm, por, prospectId: prospectId ?? null },
  });
}

export async function encerrarSessao(numero: string) {
  await prisma.sessaoDemo.deleteMany({ where: { telefone: { in: variacoesNumero(numero) } } });
}

export async function sessoesAbertas(agora = new Date()) {
  return prisma.sessaoDemo.findMany({ where: { expiraEm: { gt: agora } }, orderBy: { iniciadaEm: "desc" } });
}

"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/sessao";
import { enviarTexto } from "@/lib/evolution";
import { abrirSessao, definirDemoLigada, demoLigada, encerrarSessao, TEXTO_ENTRADA, TEXTO_SAIDA } from "@/lib/demo";
import { telefone } from "@/lib/prospeccao/normalizar";

export async function ligarDemo(ligada: boolean) {
  await exigirAdmin();
  await definirDemoLigada(ligada);
  revalidatePath("/admin/demo");
}

/** Abre a demo para um número sem a pessoa precisar mandar DEMO (demonstração ao vivo). */
export async function liberarNumero(bruto: string): Promise<{ erro?: string; ok?: string }> {
  const admin = await exigirAdmin();
  if (!(await demoLigada())) return { erro: "Ligue a demo da Completa primeiro." };
  const t = telefone(bruto);
  if (!t) return { erro: "Número inválido. Use DDD + número." };
  await abrirSessao(t.numero, admin.email);
  const enviado = await enviarTexto(t.numero, TEXTO_ENTRADA);
  revalidatePath("/admin/demo");
  return enviado ? { ok: "Demo liberada. A pessoa recebeu as boas-vindas." } : { ok: "Demo liberada, mas a mensagem de boas-vindas não saiu." };
}

export async function encerrarDemo(numero: string, avisar: boolean) {
  await exigirAdmin();
  await encerrarSessao(numero);
  if (avisar) await enviarTexto(numero, TEXTO_SAIDA);
  revalidatePath("/admin/demo");
}

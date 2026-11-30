import type { Metadata } from "next";
import { connection } from "next/server";
import { exigirAdmin } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { demoLigada, sessoesAbertas } from "@/lib/demo";
import { Encerrar, Interruptor, LiberarNumero } from "./Controles";

export const metadata: Metadata = { title: "Demo · Bia", robots: { index: false } };
export const instant = false;

const N8N = "https://wanderingechidna-n8n.cloudfy.live/form";
const FORMS = [
  ["🦷 Odonto", `${N8N}/demo-odonto`],
  ["🩺 Médica", `${N8N}/demo-medica`],
  ["👁️ Oftalmo", `${N8N}/demo-oftalmo`],
] as const;

const hora = (d: Date) => d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Recife" });
const fone = (n: string) => {
  const d = n.replace(/^55/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
};

export default async function Demo() {
  await exigirAdmin();
  await connection(); // sessões abertas mudam a cada minuto
  const [ligada, sessoes] = await Promise.all([demoLigada(), sessoesAbertas()]);
  const clinicas = await prisma.prospect.findMany({
    where: { id: { in: sessoes.map((s) => s.prospectId).filter((x): x is string => Boolean(x)) } },
    select: { id: true, nome: true, cidade: true },
  });

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-6 sm:py-10">
      <div>
        <p className="etiqueta text-bia">Número comercial</p>
        <h1 className="text-3xl font-bold">Demonstrações</h1>
      </div>

      <section className="cartao space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Demo da BIA Completa</h2>
            <p className="text-sm text-slate-500">A IA só atende quem pede: quem manda DEMO no WhatsApp comercial.</p>
          </div>
          <Interruptor ligada={ligada} />
        </div>
        <ul className="space-y-1 text-sm text-slate-600">
          <li>• A pessoa manda <strong>DEMO</strong> (ou &quot;quero testar&quot;) e conversa com a BIA como paciente da Clínica Sorriso Litoral.</li>
          <li>• <strong>SAIR</strong> ou 2 horas sem mensagem encerra. Depois disso, o número volta a ser só comercial.</li>
          <li>• Clínica da lista que pede a demo conta como resposta e vocês recebem um aviso.</li>
          <li>• Desligada: a palavra DEMO é ignorada e as demos abertas se encerram.</li>
        </ul>
      </section>

      <section className="cartao space-y-3">
        <h2 className="text-xl font-bold">Liberar para um número</h2>
        <p className="text-sm text-slate-500">Para a demonstração ao vivo: a pessoa recebe as boas-vindas e já pode conversar, sem mandar DEMO.</p>
        <LiberarNumero desabilitado={!ligada} />
      </section>

      <section className="cartao">
        <h2 className="text-xl font-bold">
          Demos abertas <span className="text-base font-normal text-slate-400">({sessoes.length})</span>
        </h2>
        {sessoes.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Ninguém em demonstração agora.</p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {sessoes.map((s) => {
              const c = clinicas.find((x) => x.id === s.prospectId);
              return (
                <li key={s.telefone} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{c ? `${c.nome} · ${c.cidade}` : fone(s.telefone)}</p>
                    <p className="text-slate-500">
                      {c && `${fone(s.telefone)} · `}desde {hora(s.iniciadaEm)} · encerra {hora(s.expiraEm)}
                      {s.por !== "palavra" && " · liberada pela equipe"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <a href={`https://wa.me/${s.telefone}`} target="_blank" rel="noopener noreferrer" className="rounded-xl px-3 py-1.5 text-sm font-semibold text-bia ring-1 ring-slate-200 hover:bg-gelo">
                      Abrir conversa
                    </a>
                    <Encerrar numero={s.telefone} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="cartao space-y-2">
        <h2 className="text-xl font-bold">Demo da BIA Confirma</h2>
        <p className="text-sm text-slate-500">
          Sempre ligada. Preencha o formulário do tipo da clínica com o WhatsApp de quem vai testar: ele recebe a confirmação e responde 1 ou 2.
        </p>
        <div className="flex flex-wrap gap-2">
          {FORMS.map(([nome, url]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="botao-secundario px-4 py-2">
              {nome}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

"use client";

import { useState, useTransition } from "react";
import { encerrarDemo, liberarNumero, ligarDemo } from "./actions";

export function Interruptor({ ligada }: { ligada: boolean }) {
  const [pendente, iniciar] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligada}
      disabled={pendente}
      onClick={() => iniciar(() => ligarDemo(!ligada))}
      className={`flex items-center gap-3 rounded-full px-4 py-2 font-semibold ring-1 transition disabled:opacity-60 ${
        ligada ? "bg-bia text-white ring-bia" : "bg-white text-slate-600 ring-slate-300"
      }`}
    >
      <span className={`relative h-6 w-11 rounded-full ${ligada ? "bg-menta" : "bg-slate-200"}`} aria-hidden>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${ligada ? "left-[22px]" : "left-0.5"}`} />
      </span>
      {pendente ? "Salvando…" : ligada ? "Ligada" : "Desligada"}
    </button>
  );
}

export function LiberarNumero({ desabilitado }: { desabilitado: boolean }) {
  const [numero, setNumero] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, iniciar] = useTransition();
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        setAviso(null);
        iniciar(async () => {
          const r = await liberarNumero(numero);
          setAviso(r.erro ? { ok: false, texto: r.erro } : { ok: true, texto: r.ok ?? "" });
          if (!r.erro) setNumero("");
        });
      }}
    >
      <input
        className="campo flex-1"
        value={numero}
        onChange={(e) => setNumero(e.target.value)}
        placeholder="WhatsApp com DDD, ex.: 81 99999-0000"
        aria-label="Número para liberar a demo"
        disabled={desabilitado}
      />
      <button className="botao px-5" disabled={desabilitado || pendente || !numero.trim()}>
        {pendente ? "Liberando…" : "Liberar demo"}
      </button>
      {aviso && <p className={`text-sm font-semibold sm:basis-full ${aviso.ok ? "text-bia" : "text-coral"}`}>{aviso.texto}</p>}
    </form>
  );
}

export function Encerrar({ numero }: { numero: string }) {
  const [pendente, iniciar] = useTransition();
  return (
    <button
      type="button"
      disabled={pendente}
      onClick={() => iniciar(() => encerrarDemo(numero, true))}
      className="rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-gelo disabled:opacity-50"
    >
      {pendente ? "Encerrando…" : "Encerrar"}
    </button>
  );
}

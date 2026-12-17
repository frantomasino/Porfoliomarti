"use client";

import { useState } from "react";
import { contactWhatsAppText, mailtoUrl, whatsappUrl } from "@/lib/utils";

export function ContactForm({
  studioPhone,
  studioEmail = "",
}: {
  studioPhone: string;
  studioEmail?: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const mail = mailtoUrl(studioEmail);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      message: String(data.get("message") || "").trim(),
    };
    const chat = whatsappUrl(studioPhone, contactWhatsAppText(payload));

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(json.error || "No se pudo enviar la consulta.");
      }
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "No se pudo enviar la consulta.");
      return;
    }

    if (chat) {
      window.location.assign(chat);
      return;
    }

    form.reset();
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div>
        <p className="font-serif text-3xl font-light text-ink">Gracias.</p>
        <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-stone">
          Recibimos tu consulta. Queda guardada en el estudio.
        </p>
        {mail ? (
          <a
            className="mt-6 inline-flex min-h-11 items-center text-[11px] uppercase tracking-[0.18em] text-bronze"
            href={mail}
          >
            Escribir por mail
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <h2 className="font-serif text-[1.65rem] font-light leading-snug text-ink sm:text-[1.85rem]">
        Contanos un poco más
      </h2>

      <label className="grid gap-2 text-[10px] uppercase tracking-[0.2em] text-stone">
        <span>Nombre</span>
        <input
          required
          name="name"
          autoComplete="name"
          placeholder="Tu nombre"
          className="w-full border border-ink/15 bg-paper/75 px-3.5 py-2.5 font-sans text-sm text-ink placeholder:text-stone/50 outline-none transition-colors focus:border-ink"
        />
      </label>

      <label className="grid gap-2 text-[10px] uppercase tracking-[0.2em] text-stone">
        <span>Email</span>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          placeholder="tu@email.com"
          className="w-full border border-ink/15 bg-paper/75 px-3.5 py-2.5 font-sans text-sm text-ink placeholder:text-stone/50 outline-none transition-colors focus:border-ink"
        />
      </label>

      <label className="grid gap-2 text-[10px] uppercase tracking-[0.2em] text-stone">
        <span>Teléfono (opcional)</span>
        <input
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          placeholder="Tu teléfono"
          className="w-full border border-ink/15 bg-paper/75 px-3.5 py-2.5 font-sans text-sm tabular-nums text-ink placeholder:text-stone/50 outline-none transition-colors focus:border-ink"
        />
      </label>

      <label className="grid gap-2 text-[10px] uppercase tracking-[0.2em] text-stone">
        <span>Mensaje</span>
        <textarea
          required
          name="message"
          rows={4}
          placeholder="¿Qué espacio querés transformar?"
          className="w-full resize-y border border-ink/15 bg-paper/75 px-3.5 py-2.5 font-sans text-sm text-ink placeholder:text-stone/50 outline-none transition-colors focus:border-ink"
        />
      </label>

      {error ? <p className="text-sm text-bronze">{error}</p> : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 w-full bg-ink px-6 py-3.5 text-[11px] uppercase tracking-[0.22em] text-ivory transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {status === "sending" ? "Enviando…" : "Enviar consulta"}
      </button>
    </form>
  );
}
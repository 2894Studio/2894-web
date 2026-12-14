"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { getLenis } from "@/lib/lenis";
import { track } from "@/lib/track";
import { studio } from "@/content/site";
import { TOPICS, TOPIC_KEYS } from "@/lib/contact";

// Formulario de contacto en un cuadro (<dialog> nativo: atrapa el foco, se cierra con Esc y devuelve el foco al botón).
// Envía a /api/contact (Resend). Si el envío no está disponible o falla, siempre queda el enlace de correo y WhatsApp.
type State = "idle" | "sending" | "sent" | "error" | "unavailable";
const field =
  "mt-1.5 w-full rounded-xl border border-ink/20 bg-cloud px-4 py-3 text-base text-ink outline-none placeholder:text-ink/45 focus:border-cobalt focus:ring-2 focus:ring-cobalt/30";

export function ContactForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const openedAt = useRef(0);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const d = dlg.current;
    if (!d || !open) return;
    openedAt.current = Date.now();
    setState("idle");
    setError("");
    d.showModal();
    getLenis()?.stop();
    return () => {
      getLenis()?.start();
      if (d.open) d.close();
    };
  }, [open]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          email: f.get("email"),
          topic: f.get("topic"),
          message: f.get("message"),
          consent: f.get("consent") === "on",
          website: f.get("website"), // campo trampa para bots
          t: openedAt.current,
        }),
      });
      if (r.status === 503) return setState("unavailable");
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(typeof data.error === "string" ? data.error : "No hemos podido enviar el mensaje.");
        return setState("error");
      }
      track("contacto", { canal: "formulario" });
      setState("sent");
    } catch {
      setError("No hemos podido conectar. Revisa tu conexión e inténtalo de nuevo.");
      setState("error");
    }
  };

  return (
    <dialog
      ref={dlg}
      aria-labelledby="contact-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-cloud p-0 text-ink shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="p-6 pb-8 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id="contact-title" className="text-2xl font-bold tracking-tight">
              {state === "sent" ? "Mensaje enviado" : "Cuéntanos tu proyecto"}
            </h2>
            <button type="button" onClick={onClose} className="-m-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-2xl leading-none hover:bg-ink/10" aria-label="Cerrar">
              ×
            </button>
          </div>

          {state === "sent" ? (
            <div className="mt-4 space-y-4" role="status">
              <p>Gracias. Te hemos enviado una confirmación por correo y te respondemos en 1-2 días laborables.</p>
              <button type="button" onClick={onClose} className="spring inline-flex min-h-12 items-center rounded-full bg-cobalt px-6 font-medium text-cloud hover:bg-ink">
                Cerrar
              </button>
            </div>
          ) : state === "unavailable" ? (
            <div className="mt-4 space-y-4" role="alert">
              <p>El formulario no está disponible ahora mismo. Escríbenos directamente:</p>
              <a href={`mailto:${studio.email}`} className="font-medium text-cobalt underline underline-offset-4">
                {studio.email}
              </a>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 grid gap-4" noValidate={false}>
              <label className="block text-sm font-medium">
                Nombre
                <input id="contact-name" name="name" type="text" required maxLength={100} autoComplete="name" className={field} />
              </label>
              <label className="block text-sm font-medium">
                Correo
                <input id="contact-email" name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" className={field} />
              </label>
              <label className="block text-sm font-medium">
                ¿Sobre qué quieres hablar?
                <select id="contact-topic" name="topic" defaultValue="otro" className={field}>
                  {TOPIC_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {TOPICS[k].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Mensaje
                <textarea id="contact-message" name="message" required minLength={10} maxLength={4000} rows={4} className={`${field} resize-y`} placeholder="¿Qué quieres construir o resolver?" />
              </label>
              {/* Campo trampa: invisible para personas y lectores de pantalla; los bots lo rellenan. */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  No rellenar
                  <input name="website" type="text" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input id="contact-consent" name="consent" type="checkbox" required className="mt-1 size-5 shrink-0 accent-[var(--color-cobalt,#0a46ff)]" />
                <span>
                  He leído la{" "}
                  <a href="/privacidad" target="_blank" className="underline underline-offset-2">
                    política de privacidad
                  </a>{" "}
                  y acepto que usen mis datos para responderme.
                </span>
              </label>
              {state === "error" && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="spring inline-flex min-h-12 items-center rounded-full bg-cobalt px-7 font-medium text-cloud hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt disabled:opacity-60"
                >
                  {state === "sending" ? "Enviando…" : "Enviar mensaje"}
                </button>
                <a href={`mailto:${studio.email}`} className="text-sm underline underline-offset-4">
                  o escribe a {studio.email}
                </a>
              </div>
            </form>
          )}
        </div>
      )}
    </dialog>
  );
}

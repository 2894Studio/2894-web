"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { track } from "@/lib/track";
import { BUST_ASPECT, HalftoneBust, type HalftoneHandle } from "@/components/HalftoneBust";
import { ContactForm } from "@/components/ContactForm";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { legal, partners, studio } from "@/content/site";

// Letras con máscara para revelarlas; el guion del logo parpadea (.blink).
const Chars = ({ text }: { text: string }) => (
  <>
    {text.split("").map((ch, i) => (
      <span key={i} className="-mx-[0.02em] -mb-[0.12em] -mt-[0.06em] inline-block overflow-hidden px-[0.02em] pb-[0.12em] pt-[0.06em] align-bottom">
        <span data-char className={`inline-block ${ch === "_" ? "blink" : ""}`}>
          {ch === " " ? " " : ch}
        </span>
      </span>
    ))}
  </>
);

const WhatsAppIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-3-.2-.3a8.2 8.2 0 1 1 6.9 3.9Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.56V9h3.56v11.45Z" />
  </svg>
);

const MailIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
  </svg>
);

const linkedinHref = studio.linkedin;
const whatsappHref = `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(studio.whatsappText)}`;

// Cierre: el fondo pasa de blanco a azul de forma gradual (igual al bajar que al subir) y después aparece el contacto.
// Primero el contacto (teléfono, LinkedIn y correo, con acción directa); la navegación queda al final.
export function Footer() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const burst = useRef<HalftoneHandle | null>(null);
  const router = useRouter();
  const [form, setForm] = useState(false);
  const fadeOut = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  // Tooltip del busto: una etiqueta que sigue al cursor (solo con ratón) mientras se pasa por encima.
  const tip = useRef<HTMLDivElement>(null);
  const tipTo = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const [tipOn, setTipOn] = useState(false);
  useEffect(() => {
    if (!tip.current) return;
    tipTo.current = {
      x: gsap.quickTo(tip.current, "x", { duration: 0.45, ease: "power3.out" }),
      y: gsap.quickTo(tip.current, "y", { duration: 0.45, ease: "power3.out" }),
    };
  }, []);
  // Junto al cursor; si no cabe a la derecha (el busto está pegado al borde), pasa a la izquierda.
  const tipPos = (e: ReactPointerEvent) => {
    const w = tip.current?.offsetWidth ?? 0;
    const x = e.clientX + 18 + w > window.innerWidth - 8 ? e.clientX - 18 - w : e.clientX + 18;
    return { x, y: e.clientY + 18 };
  };
  // Clic en el busto: los puntos salen despedidos, la pantalla se funde a blanco y se abre la página del busto.
  const openBust = () => {
    setTipOn(false);
    if (leaving.current) return;
    try {
      sessionStorage.setItem("bust-from", "home"); // para que "Volver" regrese aquí mismo
      sessionStorage.setItem("bust-return-y", String(window.scrollY));
    } catch {}
    if (reduced) return router.push("/busto");
    leaving.current = true;
    track("easter_egg_busto");
    fadeOut.current?.classList.remove("hidden");
    burst.current?.burst();
    window.setTimeout(() => router.push("/busto"), 750);
  };

  // Al volver de la página del busto, la web se coloca de nuevo en el cierre (donde se hizo clic).
  // La web puede volver con su estado anterior conservado: se quita la capa blanca de la transición.
  useEffect(() => {
    leaving.current = false;
    fadeOut.current?.classList.add("hidden");
    let y: number | null = null;
    try {
      const v = sessionStorage.getItem("bust-return-y");
      sessionStorage.removeItem("bust-return-y");
      if (v) y = Number(v);
    } catch {}
    if (y === null || !Number.isFinite(y)) return;
    // Varios intentos: la navegación y el recálculo de las escenas pueden mover el scroll justo después de cargar.
    const go = () => {
      if (Math.abs(window.scrollY - y!) < 4) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y!, { immediate: true, force: true });
      window.scrollTo(0, y!);
    };
    const ts = [60, 300, 700, 1200].map((ms) => window.setTimeout(go, ms));
    return () => ts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (reduced || !root.current || !stage.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        // Scrub más largo y suave: el color acompaña al scroll sin saltos en ningún sentido.
        scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom bottom", scrub: 1.4 },
      });
      // Blanco → azul cielo muy claro → azul cielo → cobalto: la transición pasa por tonos intermedios.
      tl.to(stage.current, { keyframes: { backgroundColor: ["#ffffff", "#e9f1fd", "#9ec5ff", "#0a46ff"], easeEach: "sine.inOut" }, duration: 1.4 }, 0)
        .to(stage.current, { color: "#ffffff", duration: 0.5, ease: "sine.inOut" }, 0.7)
        .from("[data-head] [data-char]", { yPercent: 110, stagger: 0.03, duration: 0.5, ease: "power2.out" }, 1.0)
        .from("[data-reveal]", { y: 24, opacity: 0, stagger: 0.1, duration: 0.4, ease: "power2.out" }, 1.25)
        .from("[data-mark] [data-char]", { yPercent: 110, stagger: 0.05, duration: 0.6, ease: "power3.out" }, 1.35)
        .to({}, { duration: 0.3 });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <footer id="contacto">
      <div ref={root} className={reduced ? "" : "h-[240svh]"}>
      <div ref={stage} className={`flex flex-col px-[var(--gutter)] pt-[clamp(4rem,10vh,8rem)] ${reduced ? "bg-cobalt text-cloud" : "sticky top-0 h-svh bg-cloud text-ink"}`}>
        {/* Easter egg: el busto en trama de puntos blanca, sutil, en el hueco del contacto; sigue al ratón. */}
        {/* Al pasar el ratón los puntos se apartan; con un clic se abre la página del busto. */}
        <button
          type="button"
          data-bust
          onClick={openBust}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            const p = tipPos(e);
            gsap.set(tip.current, p); // aparece ya junto al cursor, sin cruzar la pantalla
            setTipOn(true);
          }}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const p = tipPos(e);
            tipTo.current?.x(p.x);
            tipTo.current?.y(p.y);
          }}
          onPointerLeave={() => setTipOn(false)}
          aria-label="Abrir el busto de 2894_"
          className="absolute inset-y-0 right-0 block max-w-full cursor-pointer opacity-[0.16] transition-opacity duration-500 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cloud md:right-[var(--gutter)] md:max-w-[48vw] md:opacity-[0.34] md:hover:opacity-80"
          style={{ aspectRatio: BUST_ASPECT }}
        >
          <HalftoneBust className="h-full w-full" burstRef={burst} />
        </button>
        <div ref={fadeOut} aria-hidden className="fade-to-cloud fixed inset-0 z-[60] hidden bg-cloud" />
        <div
          ref={tip}
          aria-hidden
          className={`pointer-events-none fixed left-0 top-0 z-[55] hidden transition-opacity duration-300 [@media(hover:hover)_and_(pointer:fine)]:block ${tipOn ? "opacity-100" : "opacity-0"}`}
        >
          <span className="block whitespace-nowrap rounded-full bg-cloud px-4 py-2 text-sm font-medium text-cobalt">¿Quieres saber qué hay al otro lado?</span>
        </div>

        <h2 data-head className="pointer-events-none relative z-10 text-[clamp(2.6rem,9vw,8rem)] font-light uppercase leading-none tracking-[-0.04em]">
          <span className="sr-only">Contacto</span>
          <span aria-hidden>
            <Chars text="Contacto" />
          </span>
        </h2>

        {/* Lo importante primero: teléfono, LinkedIn y correo, cada uno con su acción directa */}
        <ul className="pointer-events-none relative z-10 mt-8 grid max-w-3xl gap-3 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <li data-reveal className="flex flex-col items-start gap-y-3 border-t border-current/25 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
            <div>
              <p className="text-sm opacity-90">Teléfono</p>
              <p className="text-[clamp(1.25rem,2.6vw,1.75rem)] font-medium">
                <a href={`tel:${studio.phone.replace(/\s/g, "")}`} onClick={() => track("contacto", { canal: "telefono" })} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-[6px] hover:text-sky">
                  {studio.phone}
                </a>
              </p>
            </div>
            <a href={whatsappHref} target="_blank" rel="noreferrer" onClick={() => track("contacto", { canal: "whatsapp" })} className="spring inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cloud px-6 text-base font-medium text-cobalt hover:bg-ink hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cloud">
              <WhatsAppIcon />
              WhatsApp
            </a>
          </li>
          <li data-reveal className="flex flex-col items-start gap-y-3 border-t border-current/25 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
            <div>
              <p className="text-sm opacity-90">LinkedIn</p>
              <p className="text-[clamp(1.25rem,2.6vw,1.75rem)] font-medium">
                <a href={linkedinHref} target="_blank" rel="noreferrer" aria-label="2894_ Studio en LinkedIn (se abre en una pestaña nueva)" onClick={() => track("contacto", { canal: "linkedin" })} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-[6px] hover:text-sky">
                  {studio.linkedinLabel}
                </a>
              </p>
            </div>
            <a href={linkedinHref} target="_blank" rel="noreferrer" aria-label="Ver 2894_ Studio en LinkedIn (se abre en una pestaña nueva)" onClick={() => track("contacto", { canal: "linkedin" })} className="spring inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cloud px-6 text-base font-medium text-cobalt hover:bg-ink hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cloud">
              <LinkedInIcon />
              Ver en LinkedIn
            </a>
          </li>
          <li data-reveal className="flex flex-col items-start gap-y-3 border-t border-current/25 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
            <div>
              <p className="text-sm opacity-90">Correo</p>
              <p className="text-[clamp(1.25rem,2.6vw,1.75rem)] font-medium">{studio.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                track("contacto", { canal: "formulario_abrir" });
                setForm(true);
              }}
              className="spring inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cloud px-6 text-base font-medium text-cobalt hover:bg-ink hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cloud"
            >
              <MailIcon />
              Escríbenos
            </button>
          </li>
        </ul>

        <div data-mark aria-hidden className="pointer-events-none relative z-10 mt-auto select-none whitespace-nowrap pb-6 text-[clamp(4.5rem,25vw,24rem)] font-bold leading-none tracking-tighter">
          <Chars text="2894_" />
        </div>

      </div>
      </div>

      {/* Pie legal: colaboraciones, dirección y políticas. */}
      <div data-legal className="bg-cobalt px-[var(--gutter)] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-10 text-cloud">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-cloud/25 pt-8">
          <p className="text-sm uppercase tracking-wide opacity-80">Colaboramos con</p>
          <ul className="flex flex-wrap items-center gap-x-10 gap-y-4">
            {partners.map((pt) => (
              <li key={pt.name}>
                <a href={pt.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center opacity-90 hover:opacity-100">
                  {pt.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- logos SVG locales en blanco
                    <img src={pt.logo} alt={pt.name} className={`${pt.h} w-auto brightness-0 invert`} />
                  ) : (
                    <span className="text-2xl font-bold tracking-tight">{pt.name}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-4 text-sm">
          <address className="not-italic opacity-90">
            {legal.owner || "2894_ Studio"}
            <br />
            {[legal.street, [legal.postalCode, legal.city].filter(Boolean).join(" ")].filter(Boolean).join(", ")}
          </address>
          <ul className="flex flex-wrap gap-x-6">
            {[
              ["Aviso legal", "/aviso-legal"],
              ["Privacidad", "/privacidad"],
              ["Cookies", "/cookies"],
            ].map(([label, href]) => (
              <li key={href}>
                <a href={href} className="inline-block min-h-11 py-3 underline-offset-4 hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="py-3 opacity-80">© 2026 2894_ Studio</p>
        </div>
      </div>
      <ContactForm open={form} onClose={() => setForm(false)} />
    </footer>
  );
}

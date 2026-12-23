"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CloudSky, SKY_DEFAULTS, type SkyControls } from "@/components/CloudSky";
import { getLenis } from "@/lib/lenis";
import GridScan from "@/components/GridScan";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ServiceWriters } from "@/components/ServiceWriters";
import { Lamp3D } from "@/components/Lamp3D";
import { lamp3d, services } from "@/content/site";

const LAST = services.length - 1;
// Fondo de cada palabra: Consultoría = escáner sobre claro; Producción = cielo claro con fotos; Formación = cielo azul con nubes.
const BG = [
  [247, 248, 250],
  [219, 232, 251],
  [58, 109, 189],
];
const DARK = [false, false, true];

// Posición de las imágenes alrededor de "Producción" (en % del panel) y su parallax propio. Ordenadas para que,
// con pocos proyectos, las primeras queden repartidas (esquinas opuestas primero).
const SLOTS = [
  { l: "6%", t: "12%", w: "clamp(7rem,15vw,15rem)", d: 1.4 },
  { l: "80%", t: "62%", w: "clamp(7rem,15vw,15rem)", d: 1.6 },
  { l: "74%", t: "10%", w: "clamp(6rem,13vw,13rem)", d: 1.2 },
  { l: "10%", t: "66%", w: "clamp(6rem,12vw,12rem)", d: 1.1 },
  { l: "30%", t: "11%", w: "clamp(5rem,10vw,10rem)", d: 0.8 },
  { l: "52%", t: "74%", w: "clamp(5rem,10vw,10rem)", d: 0.9 },
];
// La lámpara 3D se pinta más grande que las fotos (crece desde su centro).
const LAMP_SCALE = 1.5;
export type ApplyImage = { src: string; alt: string };

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Cielos para el panel de Formación (degradado de arriba abajo; el blanco del texto mantiene contraste en los tres).
const SKIES = [
  { key: "magritte", label: "Magritte", css: "linear-gradient(180deg,#2a5aa8 0%,#3a6dbd 60%,#5a8cd0 100%)" },
  { key: "atardecer", label: "Atardecer", css: "linear-gradient(180deg,#24305e 0%,#7a4f8a 55%,#c9736a 100%)" },
  { key: "noche", label: "Noche", css: "linear-gradient(180deg,#05081a 0%,#101d4a 60%,#1f3270 100%)" },
];

// Consultoría. Producción. Formación. como recorrido horizontal: el scroll vertical pasa de una palabra a otra y cambia el mundo de fondo.
export function Services({ images }: { images: ApplyImage[] }) {
  const applyImages = images.slice(0, SLOTS.length); // una foto de cada proyecto real (portada)
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const scanLayer = useRef<HTMLDivElement>(null);
  const skyLayer = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const cloudLayer = useRef<HTMLDivElement>(null);
  const shots = useRef<(HTMLDivElement | null)[]>([]);
  const [sky, setSky] = useState(false);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const skyControls = useRef<SkyControls>({ ...SKY_DEFAULTS });
  const [ctrl, setCtrl] = useState<SkyControls>({ ...SKY_DEFAULTS });
  const [skyKey, setSkyKey] = useState(SKIES[0].key);
  // Abierto por defecto al llegar a Formación en escritorio; en móvil (menos de 640 px) plegado, para dejar el espacio al cielo.
  // El panel solo se pinta al llegar a Formación (nunca en el HTML inicial), así que leer la pantalla aquí no desajusta la hidratación.
  const [panelOpen, setPanelOpen] = useState(() => typeof window === "undefined" || !window.matchMedia("(max-width: 639px)").matches);
  const pinST = useRef<ScrollTrigger | null>(null);
  const setControl = (k: keyof SkyControls, v: number) => {
    skyControls.current = { ...skyControls.current, [k]: v };
    setCtrl(skyControls.current);
  };
  // Las etiquetas de la barra de progreso llevan a cada palabra.
  const goTo = (i: number) => {
    const st = pinST.current;
    if (!st) return;
    // El recorrido ocupa el principio del tramo fijado (el final es la parada en Formación): se mide igual que en el efecto.
    const mv = Math.max(1, (track.current ? track.current.scrollWidth - window.innerWidth : 0) * 1.3);
    const y = st.start + (mv * i) / LAST;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo(0, y);
  };

  // El escáner (WebGL) solo se monta cuando la sección se acerca.
  useEffect(() => {
    if (reduced || !section.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(section.current);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (reduced || !section.current || !track.current) return;
    const dist = () => (track.current ? track.current.scrollWidth - window.innerWidth : 0);
    // Recorrido horizontal (Consultoría → Formación) y parada corta con Formación ya fijo antes de pasar al cierre.
    const move = () => Math.max(1, dist() * 1.3);
    const hold = () => window.innerHeight * 0.6;
    const stretch = () => (move() + hold()) / move(); // el recorrido ocupa el principio del tramo fijado; el resto es la parada
    const paint = (p: number) => {
      const x = p * LAST;
      const i = Math.min(LAST - 1, Math.floor(x));
      const c = mix(BG[i], BG[i + 1], smooth(0.35, 0.65, x - i));
      if (bg.current) bg.current.style.backgroundColor = `rgb(${c.join(",")})`;
      if (scanLayer.current) scanLayer.current.style.opacity = String(0.9 * (1 - smooth(0.2, 0.5, x)));
      const skyOn = String(smooth(1.3, 1.7, x));
      if (skyLayer.current) skyLayer.current.style.opacity = skyOn;
      if (cloudLayer.current) cloudLayer.current.style.opacity = skyOn;
      setSky(x > 1.2);
      // Producción: cada imagen entra creciendo desde su centro (con un leve rebote) y sale encogiéndose al pasar a Formación.
      shots.current.forEach((el, k) => {
        if (!el) return;
        const t = smooth(0.45 + k * 0.08, 0.7 + k * 0.08, x) * (1 - smooth(1.3, 1.55, x));
        const sc = t * (1 + 0.12 * Math.sin(Math.PI * t));
        el.style.transform = `translate3d(${(1 - x) * SLOTS[k].d * 120}px, 0, 0) scale(${sc})`;
        el.style.visibility = t > 0.001 ? "" : "hidden";
      });
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      setActive(Math.min(LAST, Math.round(x)));
    };
    const ctx = gsap.context(() => {
      const tween = gsap.to(track.current, {
        x: () => -dist(),
        ease: (t: number) => Math.min(1, t * stretch()),
        // Las nubes viven dentro del recorrido (grupo aislado sin el cielo): así el texto de Formación, en modo
        // diferencia, solo se invierte donde hay nube. Se contrarrestan para que parezcan fijas.
        onUpdate() {
          if (cloudLayer.current) cloudLayer.current.style.transform = `translate3d(${-Number(gsap.getProperty(track.current, "x"))}px,0,0)`;
          paint(Math.min(1, this.progress() * stretch()));
        },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${move() + hold()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          // La barra de progreso solo aparece con la sección ya fijada en pantalla.
          onToggle: (self) => {
            if (!ruler.current) return;
            ruler.current.style.opacity = self.isActive ? "1" : "0";
            ruler.current.style.pointerEvents = self.isActive ? "auto" : "none";
          },
        },
      });
      pinST.current = tween.scrollTrigger ?? null;
    }, section);
    paint(0);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced]);

  const dark = DARK[active];
  const brand = active === LAST; // sobre el cielo azul el acento es blanco

  return (
    <section ref={section} id="servicios" aria-labelledby="servicios-h" className="relative overflow-hidden">
      <h2 id="servicios-h" className="sr-only">
        Consultoría. Producción. Formación.
      </h2>

      {!reduced && (
        <div ref={bg} aria-hidden className="absolute inset-0" style={{ backgroundColor: "rgb(11,11,13)" }}>
          <div ref={scanLayer} className="absolute inset-0" style={{ opacity: 0.9 }}>
            {near && (
              <GridScan lightMode linesColor="#86a9ec" scanColor="#0a46ff" cells={8} depth={3} scanDuration={2.4} scanDelay={1.6} clickEffect="ping" dpr={1.5} />
            )}
          </div>
          {/* Cielo de Formación (Magritte): azul profundo arriba, más claro abajo, sin llegar al blanco. */}
          <div ref={skyLayer} className="absolute inset-0 transition-[background] duration-700" style={{ opacity: 0, background: SKIES.find((k) => k.key === skyKey)?.css }} />
        </div>
      )}

      {!reduced && (
        <nav ref={ruler} aria-label="Consultoría, Producción, Formación" className={`absolute inset-x-[var(--gutter)] top-8 z-30 transition-[color,opacity] duration-700 ${dark ? "text-cloud" : "text-ink"}`} style={{ opacity: 0, pointerEvents: "none" }}>
          <div className={`relative h-0.5 ${dark ? "bg-cloud/25" : "bg-ink/20"}`}>
            <div ref={fill} style={{ transform: "scaleX(0)" }} className={`absolute inset-0 origin-left ${brand ? "bg-cloud" : dark ? "bg-sky" : "bg-cobalt"}`} />
          </div>
          <div className="mt-3 flex justify-between text-sm font-medium uppercase tracking-wide">
            {services.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === active ? "step" : undefined}
                className={`-mx-2 min-h-11 px-2 uppercase hover:underline hover:underline-offset-4 ${i === active ? (brand ? "underline underline-offset-4" : dark ? "text-sky" : "text-cobalt") : brand ? "" : "opacity-70"}`}
              >
                {s.key}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Formación: panel para jugar con el cielo, como en un laboratorio. */}
      {!reduced && active === LAST && (
        <div className="absolute bottom-[calc(88px+env(safe-area-inset-bottom,0px))] left-[var(--gutter)] right-[var(--gutter)] z-20 text-ink sm:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] sm:left-auto sm:w-[300px]">
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="sky-panel"
            onClick={() => setPanelOpen((o) => !o)}
            className="spring ml-auto flex min-h-11 items-center gap-2 rounded-full border border-white/50 bg-white/70 px-4 text-sm font-medium backdrop-blur-lg"
          >
            {panelOpen ? "Ocultar controles" : "Ajustar el cielo"}
          </button>
          <div id="sky-panel" hidden={!panelOpen} className="mt-2 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-4 gap-y-1 rounded-3xl border border-white/50 bg-white/75 p-3 text-sm backdrop-blur-lg sm:block sm:space-y-3 sm:p-4">
            {([
              ["count", "Nubes", 1, 7, 1],
              ["size", "Tamaño", 0.6, 1.6, 0.05],
              ["wind", "Viento", 0, 4, 0.1],
              ["softness", "Bordes", 0.3, 1.8, 0.05],
            ] as const).map(([k, label, min, max, step]) => (
              <label key={k} className="grid min-w-0 grid-cols-[3.4rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[5.5rem_1fr_2.5rem]">
                <span>{label}</span>
                <input type="range" min={min} max={max} step={step} value={ctrl[k]} onChange={(e) => setControl(k, Number(e.target.value))} className="w-full min-w-0 accent-cobalt" />
                <span className="hidden text-right tabular-nums sm:inline">{k === "count" ? ctrl[k] : ctrl[k].toFixed(1)}</span>
              </label>
            ))}
            <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:block sm:space-y-3">
            <div role="group" aria-label="Color del cielo" className="flex flex-wrap gap-1">
              {SKIES.map((k) => (
                <button key={k.key} type="button" aria-pressed={skyKey === k.key} onClick={() => setSkyKey(k.key)} className={`min-h-11 rounded-full px-3 ${skyKey === k.key ? "bg-ink text-cloud" : "bg-ink/5"}`}>
                  {k.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                skyControls.current = { ...SKY_DEFAULTS };
                setCtrl(skyControls.current);
                setSkyKey(SKIES[0].key);
              }}
              className="min-h-11 font-medium underline underline-offset-4"
            >
              Restablecer
            </button>
            </div>
          </div>
        </div>
      )}

      <div ref={track} className={`relative ${reduced ? "flex flex-col" : "flex h-svh w-max"}`}>
        {!reduced && (
          <div ref={cloudLayer} aria-hidden className="absolute left-0 top-0 h-svh w-screen" style={{ opacity: 0 }}>
            {near && <CloudSky active={sky} controls={skyControls} />}
          </div>
        )}
        {services.map((s, i) => {
          const on = reduced || i === active;
          const isDark = DARK[i];
          // Formación: texto blanco en modo diferencia dentro del grupo de las nubes → blanco sobre el cielo, invertido donde pasa una nube.
          const blend = i === LAST && !reduced ? "text-cloud mix-blend-difference" : "";
          return (
            <div
              key={s.key}
              className={`relative flex shrink-0 flex-col items-center justify-center px-6 text-center ${reduced ? "min-h-[70svh] w-full" : "h-svh w-screen"} ${isDark ? "text-cloud" : "text-ink"}`}
              style={reduced ? { backgroundColor: `rgb(${BG[i].join(",")})` } : undefined}
            >
              {i === 1 && !reduced &&
                applyImages.map((img, k) => (
                  <div
                    key={img.src}
                    ref={(el) => {
                      shots.current[k] = el;
                    }}
                    aria-hidden={img.src === lamp3d.poster ? undefined : true}
                    className={`absolute aspect-[4/5] overflow-hidden will-change-transform ${img.src === lamp3d.poster ? "z-10" : ""}`}
                    style={
                      img.src === lamp3d.poster
                        ? {
                            left: `calc(${SLOTS[k].l} - ${(LAMP_SCALE - 1) / 2} * ${SLOTS[k].w})`,
                            top: `calc(${SLOTS[k].t} - ${((LAMP_SCALE - 1) * 1.25) / 2} * ${SLOTS[k].w})`,
                            width: `calc(${LAMP_SCALE} * ${SLOTS[k].w})`,
                            transform: "scale(0)",
                            visibility: "hidden",
                          }
                        : { left: SLOTS[k].l, top: SLOTS[k].t, width: SLOTS[k].w, transform: "scale(0)", visibility: "hidden" }
                    }
                  >
                    {img.src === lamp3d.poster ? <Lamp3D sizes="23vw" /> : <Image src={img.src} alt="" fill sizes="15vw" className="object-cover" />}
                  </div>
                ))}
              {/* El tamaño se ajusta a la longitud de la palabra para que quepa siempre en el ancho (Consultoría es más larga que Producción o Formación). */}
              {/* Margen interno en la máscara para que ninguna letra quede cortada (p. ej. las tildes de Í y Ó, que sobresalen por arriba). */}
              <h3 aria-label={s.key} style={{ fontSize: `clamp(2.6rem, ${Math.min(18, 84 / (s.key.length * 0.6)).toFixed(2)}vw, 20rem)` }} className={`pointer-events-none relative flex overflow-hidden ${blend} px-[0.04em] pb-[0.14em] pt-[0.08em] font-light uppercase leading-none tracking-[-0.05em]`}>
                {s.key.split("").map((ch, j) => (
                  <span
                    key={j}
                    aria-hidden
                    className="inline-block transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ transform: on ? "translateY(0)" : "translateY(105%)", opacity: on ? 1 : 0, transitionDelay: on ? `${j * 40}ms` : "0ms" }}
                  >
                    {ch}
                  </span>
                ))}
              </h3>
              <p
                className={`relative mt-2 max-w-xl text-lg font-medium sm:text-xl transition-[transform,opacity] duration-700 ease-out ${blend}`}
                style={{ transform: on ? "translateY(0)" : "translateY(16px)", opacity: on ? 1 : 0, transitionDelay: on ? "250ms" : "0ms" }}
              >
                {s.text}
              </p>
              {/* Servicios de esta fase: lista de texto; cuatro cursores con nombre la escriben al entrar. */}
              <ServiceWriters items={s.items} label={s.key} active={on} reduced={reduced} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

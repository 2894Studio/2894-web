"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { FINE_POINTER, gsap, REDUCED } from "@/lib/gsap";
import type { SphereItem } from "@/lib/projects";
import { Logo } from "@/components/Logo";
import { VideoLightbox } from "@/components/VideoLightbox";
import { track } from "@/lib/track";

type Project = SphereItem;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
// Puntos de la esfera (espiral de Fibonacci): altura fija y ángulo alrededor del eje vertical.
const pointsFor = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = n > 1 ? 0.82 - (i / (n - 1)) * 1.64 : 0;
    return { y, r: Math.sqrt(1 - y * y), th: i * GOLDEN };
  });
// Texto por defecto de la sección Proyectos mientras no se señala ningún proyecto.
// El título "2894_" es el logo (con el guion parpadeando, igual que en la barra de navegación).
const INTRO = {
  text: "Estudio creativo multidisciplinar.\nAyudamos a empresas y equipos de diseño a descubrir, construir y crecer con IA mediante research, prototipado, formación, consultoría y creación de contenido.",
};
const BASE_SPEED = 0.0024; // rad por frame
const HOVER_ZOOM = 0.6; // la tarjeta bajo el cursor crece un 60 %
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothE = (t: number) => t * t * (3 - 2 * t);

// Contenido de una tarjeta: la portada y, con la esfera a la vista, el pase de todas las fotos del proyecto
// (~0,4 s cada una, como un GIF); en proyectos de vídeo, el vídeo sin sonido.
const FRAME_MS = 420; // cada foto ~0,4 s
const SIZES = "(max-width: 640px) 82vw, 34vw"; // portada (también al abrir la tarjeta en grande)
const FRAME_SIZES = "320px"; // fotos del pase: ligeras, se precargan al aparecer la esfera
// Los vídeos empiezan un poco después del inicio (muchos arrancan en blanco o en negro) y vuelven ahí al terminar.
export const VIDEO_START = 4;
export const VIDEO_RATE = 2; // los vídeos de proyectos se reproducen a doble velocidad
export function CardMedia({ item, active, index = 0 }: { item: Project; active: boolean; index?: number }) {
  const [tick, setTick] = useState(index); // cada ficha empieza en una foto distinta: no cambian todas a la vez
  const video = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(Boolean(item.video)); // el vídeo aún no tiene datos para reproducirse
  const reduced = typeof window !== "undefined" && window.matchMedia(REDUCED).matches;
  const animate = active && !reduced;
  const frames = item.frames.length > 1 ? item.frames : [];

  useEffect(() => {
    if (!animate || item.video || frames.length < 2) return;
    // Desfase por ficha para que los cambios no coincidan.
    let t = 0;
    const start = window.setTimeout(() => {
      setTick((n) => n + 1);
      t = window.setInterval(() => setTick((n) => n + 1), FRAME_MS);
    }, (index * 137) % FRAME_MS);
    return () => {
      clearTimeout(start);
      clearInterval(t);
    };
  }, [animate, item.video, frames.length, index]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (animate) {
      v.playbackRate = VIDEO_RATE;
      v.play().catch(() => {});
    }
    else v.pause();
  }, [animate]);

  const shown = animate && frames.length ? frames[tick % frames.length] : null;
  return (
    <>
      {/* La imagen queda siempre debajo: en los proyectos de vídeo, la tarjeta nunca se ve vacía mientras el vídeo carga. */}
      {item.image && <Image src={item.image} alt="" fill sizes={SIZES} draggable={false} className="object-cover" />}
      {!item.video &&
        frames.map((src) => (
          <Image key={src} src={src} alt="" fill sizes={FRAME_SIZES} draggable={false} className={`object-cover ${shown === src ? "opacity-100" : "opacity-0"}`} />
        ))}
      {item.video && (
        // Sin póster: el propio vídeo muestra el fotograma de VIDEO_START (el de Drive suele ser el primero, en blanco).
        <video
          ref={video}
          src={`${item.video}#t=${VIDEO_START}`}
          muted
          playsInline
          // Sin descargar nada hasta que la esfera está a la vista: la página no pide vídeos que nadie ve (cada descarga
          // pasa por la función de Vercel y cuenta como Fast Origin Transfer).
          preload={active ? "auto" : "none"}
          aria-hidden
          onLoadStart={() => setLoading(true)}
          onWaiting={() => setLoading(true)}
          onCanPlay={() => setLoading(false)}
          onPlaying={() => setLoading(false)}
          onEnded={(e) => {
            e.currentTarget.currentTime = VIDEO_START;
            e.currentTarget.playbackRate = VIDEO_RATE;
            e.currentTarget.play().catch(() => {});
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {item.video && loading && <span role="status" aria-label="Cargando vídeo" className="loadbar" />}
    </>
  );
}

// Esfera de proyectos: gira solo sobre el eje vertical y cada imagen mira siempre al frente.
// `controlled`: la aparición la hace otra pieza (la apertura, con las piezas del busto), así que las tarjetas
// están colocadas desde el principio; `cardsRef` expone sus elementos para que esa pieza vuele hasta ellas.
export function ProjectSphere({
  items: projects,
  controlled = false,
  cardsRef,
  sizeClass = "w-[min(94vw,80svh)]",
}: {
  items: SphereItem[];
  controlled?: boolean;
  cardsRef?: MutableRefObject<(HTMLDivElement | null)[]>;
  sizeClass?: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const ownCards = useRef<(HTMLDivElement | null)[]>([]);
  const cards = cardsRef ?? ownCards;
  const label = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<Project | null>(null);
  const [pinned, setPinned] = useState<Project | null>(null);
  const [playing, setPlaying] = useState<Project | null>(null); // proyecto de vídeo abierto a pantalla completa
  const [inside, setInside] = useState(false);
  const [onScreen, setOnScreen] = useState(false); // con la esfera a la vista, todas las fichas se mueven (como GIFs)
  const [front, setFront] = useState(projects[0].title);
  const moved = useRef(false);
  // Hover calculado en cada fotograma (ver render): índice de la tarjeta bajo el cursor, o -1.
  const hoverRef = useRef(-1);
  const shown = pinned ?? hovered;
  // Proyecto abierto con un clic: crece y se coloca en el centro de la pantalla; los demás siguen girando muy tenues.
  const pinRef = useRef(-1);
  useEffect(() => {
    pinRef.current = pinned ? projects.findIndex((p) => p.id === pinned.id) : -1;
  }, [pinned, projects]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia(REDUCED).matches;
    const fine = window.matchMedia(FINE_POINTER).matches;
    const s = { a: 0, v: reduced ? 0 : BASE_SPEED, R: 280, drag: false, lx: 0, frontIdx: 0 };
    const POINTS = pointsFor(projects.length);
    const ks = projects.map(() => ({ k: reduced || controlled ? 1 : 0 }));
    const em = projects.map(() => 0); // 0 en la esfera, 1 abierto en el centro
    const hl = projects.map(() => 0); // 0..1: realce de la tarjeta bajo el cursor
    const ptr = { x: 0, y: 0, in: false }; // posición del puntero (ratón) sobre la esfera
    let dim = 0;
    const PERSP = 1600; // igual que [perspective:1600px] del contenedor
    const zs = projects.map(() => 0); // profundidad actual de cada tarjeta (-1 detrás … 1 delante)

    const resize = () => {
      s.R = Math.min(el.clientWidth * 0.4, 600);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const render = () => {
      if (!s.drag) {
        s.a += s.v;
        // Con el cursor sobre una tarjeta la esfera casi se detiene (se puede leer y pulsar); luego vuelve al giro base.
        const target = reduced ? 0 : hoverRef.current >= 0 ? BASE_SPEED * 0.06 : BASE_SPEED;
        s.v += (target - s.v) * (hoverRef.current >= 0 ? 0.08 : 0.02);
      }
      let best = -2;
      const pin = pinRef.current;
      dim += ((pin >= 0 ? 1 : 0) - dim) * 0.12;
      // Centro de la pantalla respecto al centro de la esfera (las tarjetas se colocan desde ahí).
      const er = el.getBoundingClientRect();
      const offX = window.innerWidth / 2 - (er.left + er.width / 2);
      const offY = window.innerHeight * (window.innerWidth < 640 ? 0.3 : 0.55) - (er.top + er.height / 2);
      POINTS.forEach((p, i) => {
        const c = cards.current[i];
        if (!c) return;
        const k = ks[i].k;
        const th = p.th + s.a;
        const x = Math.sin(th) * p.r;
        const z = Math.cos(th) * p.r;
        if (z > best) {
          best = z;
          s.frontIdx = i;
        }
        const depth = (z + 1) / 2; // 0 detrás, 1 delante
        // Tarjetas pequeñas (referencia: gionatannese.com): dejan aire al título y a la reseña.
        // Fotos en vertical (4:5); proyectos de vídeo en horizontal (16:9), con una superficie parecida.
        const landscape = Boolean(projects[i].video);
        const w = s.R * (landscape ? 0.98 : 0.64); // fichas grandes: el trabajo tiene que impactar
        const h = landscape ? (w * 9) / 16 : w * 1.25;
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
        c.style.marginLeft = `${-w / 2}px`;
        c.style.marginTop = `${-h / 2}px`;
        em[i] += ((i === pin ? 1 : 0) - em[i]) * 0.12;
        const e = smoothE(em[i]);
        // Posición en la esfera y, abierto, en el centro de la pantalla por delante de todo.
        const zO = s.R * 1.3; // delante de las demás
        const f = PERSP / (PERSP - zO); // aumento por perspectiva a esa profundidad, se compensa
        // Abierta: alto máximo según la pantalla, sin pasar del 70 % del ancho (los vídeos horizontales mandan por ancho).
        const bigH = window.innerHeight * (window.innerWidth < 640 ? 0.3 : 0.56);
        const bigS = Math.min(bigH / h, (window.innerWidth * (window.innerWidth < 640 ? 0.86 : 0.46)) / w) / f;
        const tx = lerpN(x * s.R * k, offX / f, e), ty = lerpN(-p.y * s.R * k, offY / f, e), tz = lerpN(z * s.R * k, zO, e);
        hl[i] += ((i === hoverRef.current && pin < 0 ? 1 : 0) - hl[i]) * 0.15;
        // Zoom al pasar el cursor: la tarjeta señalada crece en su sitio (el abierto con clic va al centro, más grande).
        const sc = lerpN(Math.min(1, k * 1.15) * (0.62 + depth * 0.38), bigS, e) * (1 + HOVER_ZOOM * smoothE(Math.max(0, Math.min(1, hl[i]))));
        c.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) scale(${sc})`;
        const base = lerpN(Math.max(0, Math.min(1, k)) * (0.25 + depth * 0.75), 1, hl[i]);
        c.style.opacity = String(i === pin ? lerpN(base, 1, e) : lerpN(base, base * 0.12, dim));
        c.style.zIndex = String(e > 0.02 ? 500 : Math.round(depth * 100) + (hl[i] > 0.02 ? 200 : 0)); // la señalada, por delante de las demás
        // Todas las tarjetas se pueden señalar, estén delante o detrás (salvo con un proyecto abierto o al aparecer).
        c.style.pointerEvents = i === pin || (k > 0.8 && pin < 0) ? "auto" : "none";
        zs[i] = z;
      });

      // Hover propio: la tarjeta bajo el cursor se busca en cada fotograma (la esfera gira aunque el ratón esté quieto).
      // Si varias se superponen, gana la de más delante. Sin tarjeta debajo, no hay hover.
      if (fine) {
        let hit = -1, hz = -Infinity;
        if (ptr.in && pin < 0)
          cards.current.forEach((c, i) => {
            if (!c || ks[i].k < 0.8) return;
            const r = c.getBoundingClientRect();
            if (ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom && zs[i] > hz) {
              hz = zs[i];
              hit = i;
            }
          });
        // Con la tarjeta ya ampliada bajo el cursor, se mantiene aunque se solape con otra (evita parpadeos en el borde).
        const cur = hoverRef.current;
        if (ptr.in && pin < 0 && cur >= 0 && cur !== hit && cards.current[cur]) {
          const r = cards.current[cur]!.getBoundingClientRect();
          if (ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom) hit = cur;
        }
        if (hit !== hoverRef.current) {
          hoverRef.current = hit;
          setHovered(hit >= 0 ? projects[hit] : null);
        }
      }
    };

    let raf = 0;
    const loop = () => {
      render();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Aparición: las imágenes salen del centro con rebote.
    let appeared = reduced || controlled;
    const io = new IntersectionObserver(
      ([e]) => {
        setOnScreen(e.isIntersecting);
        if (e.isIntersecting && !appeared) {
          appeared = true;
          gsap.to(ks, { k: 1, duration: 1.9, ease: "elastic.out(1, 0.62)", stagger: { each: 0.09, from: "center" } });
          s.v = 0.03;
        }
      },
      { threshold: [0, 0.35] },
    );
    io.observe(el);

    // El scroll empuja el giro con suavidad.
    let lastY = window.scrollY;
    const onScroll = () => {
      const d = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!reduced) s.v = Math.max(-0.02, Math.min(0.02, s.v + d * 0.00014));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Arrastre horizontal con inercia.
    const down = (e: PointerEvent) => {
      s.drag = true;
      moved.current = false;
      s.lx = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const dx = e.clientX - s.lx;
      if (Math.abs(dx) > 3) moved.current = true;
      s.lx = e.clientX;
      s.a += dx * 0.006;
      s.v = dx * 0.006;
    };
    const up = () => {
      s.drag = false;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    const lx = label.current ? gsap.quickTo(label.current, "x", { duration: 0.45, ease: "power3.out" }) : null;
    const ly = label.current ? gsap.quickTo(label.current, "y", { duration: 0.45, ease: "power3.out" }) : null;
    const follow = (e: PointerEvent) => {
      lx?.(e.clientX + 18);
      ly?.(e.clientY + 18);
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.in = true;
    };
    const leave = () => {
      ptr.in = false;
    };
    if (fine) {
      el.addEventListener("pointermove", follow);
      el.addEventListener("pointerleave", leave);
    }

    const t = window.setInterval(() => setFront(projects[s.frontIdx].title), 250);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("pointermove", follow);
      el.removeEventListener("pointerleave", leave);
      window.clearInterval(t);
      gsap.killTweensOf(ks);
    };
  }, [controlled, cards, projects]);

  // Esc o clic fuera sueltan la reseña fijada.
  useEffect(() => {
    if (!pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(null);
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest("[data-sphere-card]") && !t.closest("[data-review]") && !t.closest("dialog")) setPinned(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [pinned]);

  // Acción de una tarjeta: web, vídeo o reseña. Con ratón actúa sobre la tarjeta que indica la etiqueta.
  const activate = (target: Project, byPointer = true) => {
    let p = target;
    if (moved.current) return;
    // Con ratón, el clic actúa sobre la tarjeta que indica la etiqueta (la de más delante bajo el cursor);
    // con teclado (Intro/Espacio), sobre la tarjeta enfocada.
    if (byPointer && window.matchMedia(FINE_POINTER).matches && hoverRef.current >= 0) p = projects[hoverRef.current];
    // En táctil no hay etiqueta de cursor: se abre la reseña con el botón "Ir a la web".
    if (p.links[0] && window.matchMedia(FINE_POINTER).matches) {
      // Proyectos con web: el clic lleva directamente a la web (lo anuncia la etiqueta del cursor).
      track("proyecto_web", { proyecto: p.id });
      window.open(p.links[0].href, "_blank", "noopener,noreferrer");
      return;
    }
    if (p.clickVideo) {
      // Proyectos de vídeo: se abren directamente a pantalla completa (y quedan fijados al cerrar).
      track("proyecto_video", { proyecto: p.id });
      setPinned(p);
      setPlaying(p);
    } else setPinned((cur) => (cur?.id === p.id ? null : p));
  };

  return (
    <div className="relative">
      <div
        ref={stage}
        onPointerEnter={() => setInside(true)}
        onClick={(e) => {
          // Las tarjetas de detrás quedan tras el plano del escenario en 3D: el clic llega aquí y no a su botón.
          if (!(e.target as HTMLElement).closest("button") && hoverRef.current >= 0) activate(projects[hoverRef.current]);
        }}
        onPointerLeave={() => {
          setInside(false);
          setHovered(null);
        }}
        className={`relative mx-auto aspect-square ${sizeClass} touch-pan-y select-none [perspective:1600px] [transform-style:preserve-3d]`}
        aria-label="Esfera de proyectos"
      >
        {projects.map((p, i) => (
          <div key={p.id} ref={(n) => { cards.current[i] = n; }} data-sphere-card className="absolute left-1/2 top-1/2 opacity-0">
            <button
              type="button"
              aria-label={`${p.title}, ${p.category}. ${p.links[0] ? `${p.links[0].label} (se abre en otra pestaña)` : p.clickVideo ? "Ver vídeo" : "Ver reseña"}`}
              aria-pressed={pinned?.id === p.id}
              onFocus={() => setHovered(p)}
              onBlur={() => setHovered((h) => (h?.id === p.id ? null : h))}
              onClick={(e) => activate(p, e.detail > 0)}
              className={`group relative block h-full w-full overflow-hidden transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt`}
            >
              <CardMedia item={p} index={i} active={onScreen || hovered?.id === p.id || pinned?.id === p.id} />
            </button>
          </div>
        ))}
      </div>

      {/* Reseña del proyecto: abajo a la izquierda en escritorio (no se pierde con la navegación), bajo la esfera en móvil */}
      <aside
        data-review
        aria-live="polite"
        className={`mx-[var(--gutter)] mt-6 max-w-sm transition-[opacity,translate] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] lg:absolute lg:bottom-0 lg:left-[var(--gutter)] lg:mx-0 lg:mt-0 lg:w-[calc((100%-min(94vw,80svh))/2-2rem)] translate-y-0 opacity-100`}
      >
        {/* Sin proyecto señalado: texto por defecto, en el mismo sitio y formato que la reseña. */}
        {!shown && (
          <div key="intro" className="label-in">
            <h3 className="text-[28px] font-bold uppercase tracking-tight">
              <Logo />
            </h3>
            <p className="mt-3 whitespace-pre-line text-base">{INTRO.text}</p>
          </div>
        )}
        {shown && (
          <div key={shown.id} className="label-in">
            <p className="text-sm uppercase tracking-wide">{shown.category}</p>
            <h3 className="mt-2 text-3xl font-light uppercase tracking-tight">{shown.title}</h3>
            {shown.review && <p className="mt-3 text-base">{shown.review}</p>}
            {/* "Ver caso" retirado por ahora: las páginas /proyectos/<slug> siguen existiendo. */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {pinned && shown.clickVideo && (
                <button type="button" onClick={() => setPlaying(shown)} className="spring min-h-11 rounded-full bg-cobalt px-5 text-sm font-medium uppercase text-cloud hover:bg-ink">
                  Ver vídeo
                </button>
              )}
              {pinned &&
                shown.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="spring inline-flex min-h-11 items-center gap-2 rounded-full bg-cobalt px-5 text-sm font-medium uppercase text-cloud hover:bg-ink">
                    {l.label} <span aria-hidden>↗</span>
                  </a>
                ))}
              {pinned && (
                <button type="button" onClick={() => setPinned(null)} className="spring min-h-11 rounded-full border border-ink px-4 text-sm font-medium uppercase hover:bg-ink hover:text-cloud">
                  Cerrar
                </button>
              )}
            </div>
          </div>
        )}
      </aside>

      <div
        ref={label}
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden transition-opacity duration-300 [@media(hover:hover)_and_(pointer:fine)]:block ${inside && hovered ? "opacity-100" : "opacity-0"}`}
      >
        <span className="block overflow-hidden rounded-full bg-cobalt px-4 py-2 text-sm font-medium uppercase tracking-wide text-cloud">
          <span key={hovered?.id ?? ""} className="label-in block whitespace-nowrap">
            {hovered?.title ?? " "}
          </span>
        </span>
      </div>

      <VideoLightbox video={playing?.clickVideo ?? null} title={playing?.title ?? ""} onClose={() => setPlaying(null)} />

      <p aria-hidden className={`mt-4 text-center text-lg font-light uppercase tracking-tight [@media(hover:hover)_and_(pointer:fine)]:hidden ${shown ? "hidden" : ""}`}>
        {front}
      </p>

    </div>
  );
}

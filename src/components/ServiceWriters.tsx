"use client";

import { useEffect, useRef, useState } from "react";

// Servicios de una fase como lista de texto plano (sin cajas ni forma de botón). Cuando la fase se activa por primera
// vez, cuatro cursores con nombre (como en la felicitación de Navidad) "escriben" cada línea letra a letra y se van.
// Sin movimiento reducido o sin JS, la lista aparece completa desde el principio.
const AGENTS = [
  { name: "Ale", bg: "#7DB7FF", fg: "#0B0B0D" },
  { name: "Juan", bg: "#0A46FF", fg: "#FFFFFF" },
  { name: "Julio", bg: "#F7F8FA", fg: "#0B0B0D" },
  { name: "Sam", bg: "#E6E8EC", fg: "#0A46FF" },
];
const START = 0.5; // s desde que la fase se activa (tras entrar el título)
const STAGGER = 0.6; // s entre el arranque de una línea y la siguiente
const FLY = 0.4; // s que tarda un cursor en llegar a su línea
const CPS = 38; // letras por segundo
const LEAVE = 0.7; // s tras terminar hasta que el cursor se va

const ease = (k: number) => 1 - Math.pow(1 - k, 3);

export function ServiceWriters({ items, label, active, reduced }: { items: string[]; label: string; active: boolean; reduced: boolean }) {
  const wrap = useRef<HTMLUListElement>(null);
  const typed = useRef<(HTMLSpanElement | null)[]>([]);
  const cursors = useRef<(HTMLDivElement | null)[]>([]);
  const played = useRef(false);
  const [seen, setSeen] = useState(false);

  // Empieza cuando la lista se ve de verdad (no al cargar la página, con la fase aún fuera de pantalla).
  useEffect(() => {
    const root = wrap.current;
    if (!root || seen || reduced) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(root);
    return () => io.disconnect();
  }, [seen, reduced]);

  useEffect(() => {
    if (!active || !seen || reduced || played.current) return;
    const root = wrap.current;
    if (!root) return;
    played.current = true;

    const spans = typed.current.slice(0, items.length);
    spans.forEach((s) => s && (s.textContent = ""));
    const small = window.matchMedia("(max-width: 640px)").matches;
    const side = (k: number) => (k % 2 ? 1 : -1) * (small ? 40 : 120); // por qué lado entra y sale cada cursor

    type Plan = { agent: number; start: number; typeFrom: number; end: number };
    const plan: Plan[] = items.map((t, k) => {
      const start = START + k * STAGGER;
      const typeFrom = start + FLY;
      return { agent: k % AGENTS.length, start, typeFrom, end: typeFrom + t.length / CPS };
    });
    const total = Math.max(...plan.map((p) => p.end)) + LEAVE + 0.5;

    const pos = new Map<number, { x: number; y: number }>();
    const t0 = performance.now();
    let raf = 0;
    let stopped = false;

    const frame = (now: number) => {
      if (stopped) return;
      const t = (now - t0) / 1000;
      const base = root.getBoundingClientRect();
      plan.forEach((p, k) => {
        const span = spans[k];
        const cur = cursors.current[p.agent];
        if (!span || !cur) return;
        const full = items[k];
        const n = Math.max(0, Math.min(full.length, Math.floor((t - p.typeFrom) * CPS)));
        if (span.textContent !== full.slice(0, n)) span.textContent = full.slice(0, n);
      });
      // Un cursor por agente: se coloca según la línea que le toca ahora (o la última que tocó).
      AGENTS.forEach((_, a) => {
        const cur = cursors.current[a];
        if (!cur) return;
        const mine = plan.map((p, k) => ({ p, k })).filter(({ p }) => p.agent === a);
        const live = mine.filter(({ p }) => t >= p.start).pop();
        if (!live) {
          cur.style.opacity = "0";
          return;
        }
        const { p, k } = live;
        const span = spans[k];
        if (!span) return;
        const r = span.getBoundingClientRect();
        const tx = r.right - base.left + 4;
        const ty = r.top - base.top + r.height * 0.55;
        const from = { x: tx + side(a), y: ty + 18 };
        const fly = ease(Math.min(1, Math.max(0, (t - p.start) / FLY)));
        const after = Math.max(0, t - p.end - LEAVE);
        const gone = Math.min(1, after / 0.35);
        const x = from.x + (tx - from.x) * fly + side(a) * gone;
        const y = from.y + (ty - from.y) * fly + 14 * gone;
        pos.set(a, { x, y });
        cur.style.transform = `translate(${x}px,${y}px)`;
        cur.style.opacity = String(Math.min(1, (t - p.start) / 0.15) * (1 - gone));
        const typing = t >= p.typeFrom && t < p.end;
        const label = cur.querySelector("b");
        const text = typing ? `${AGENTS[a].name} · escribe` : AGENTS[a].name;
        if (label && label.textContent !== text) label.textContent = text;
      });
      if (t < total) raf = requestAnimationFrame(frame);
      else finish();
    };
    const finish = () => {
      stopped = true;
      spans.forEach((s, k) => s && (s.textContent = items[k]));
      cursors.current.forEach((c) => c && (c.style.opacity = "0"));
    };
    raf = requestAnimationFrame(frame);
    return () => {
      // Si la fase se desmonta o cambia de lista a mitad, deja el texto completo.
      cancelAnimationFrame(raf);
      finish();
    };
  }, [active, seen, reduced, items]);

  return (
    <ul ref={wrap} aria-label={`Servicios de ${label}`} className="relative mt-8 w-full max-w-md text-left">
      {items.map((it, k) => (
        <li key={it} className="flex items-baseline gap-4 border-b border-current/15 py-3 text-lg font-medium sm:text-xl">
          <span aria-hidden className="w-6 shrink-0 text-xs tabular-nums opacity-50">
            {String(k + 1).padStart(2, "0")}
          </span>
          <span className="sr-only">{it}</span>
          <span aria-hidden ref={(el) => { typed.current[k] = el; }}>
            {it}
          </span>
        </li>
      ))}
      {AGENTS.map((a, i) => (
        <div
          key={a.name}
          aria-hidden
          ref={(el) => { cursors.current[i] = el; }}
          className="pointer-events-none absolute left-0 top-0 z-10 flex items-start opacity-0 will-change-transform"
         
        >
          <svg width="17" height="19" viewBox="0 0 20 22" className="drop-shadow">
            <path d="M2 2l15 8-7 1.6L6.5 19z" fill={a.bg} stroke="#0B0B0D" strokeWidth="1" strokeLinejoin="round" />
          </svg>
          <b className="-ml-0.5 mt-3.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ring-1 ring-black/10 shadow-[0_2px_8px_rgba(0,0,0,.18)]" style={{ background: a.bg, color: a.fg }}>
            {a.name}
          </b>
        </div>
      ))}
    </ul>
  );
}

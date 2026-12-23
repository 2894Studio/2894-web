"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { lamp3d } from "@/content/site";

// Lámpara 3D en el hueco que ocupaba su foto en Producción. Se arrastra para girarla y un toque la enciende
// (apagada → baja → media → alta). El visor (<model-viewer>, de Google) está en /public y solo se descarga al acercarse
// a la sección; mientras tanto, y si no hay WebGL o falla la descarga, se ve la foto de siempre.
const LEVELS = ["apagada", "baja", "media", "alta"] as const;
const GLOW = [0, 0.4, 0.7, 1];

type Material = {
  name: string;
  setEmissiveFactor(rgb: number[]): void;
  setEmissiveStrength(v: number): void;
  pbrMetallicRoughness: { setBaseColorFactor(rgba: number[]): void };
};
type Viewer = HTMLElement & { model?: { materials: Material[] }; exposure: number };

let viewerLoad: Promise<void> | null = null;
function loadViewer() {
  if (!viewerLoad) {
    viewerLoad = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.type = "module";
      s.src = lamp3d.viewer;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("model-viewer"));
      document.head.append(s);
    }).then(() => customElements.whenDefined("model-viewer").then(() => undefined));
    viewerLoad.catch(() => (viewerLoad = null));
  }
  return viewerLoad;
}

export function Lamp3D({ sizes }: { sizes: string }) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [ready, setReady] = useState(false);
  const [level, setLevel] = useState(0);
  const levelRef = useRef(0);

  useEffect(() => {
    const el = host.current;
    const section = el?.closest("section");
    if (!el || !section) return;
    let dead = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        loadViewer()
          .then(() => {
            if (dead) return;
            const mv = document.createElement("model-viewer") as Viewer;
            const attrs: Record<string, string> = {
              src: lamp3d.model,
              "environment-image": lamp3d.env,
              alt: "Lámpara de mesa verde con pantalla de cúpula, en 3D",
              "camera-controls": "",
              "disable-zoom": "",
              "interaction-prompt": "none",
              "touch-action": "pan-y",
              "tone-mapping": "neutral",
              exposure: "1",
              "shadow-intensity": "0.9",
              "shadow-softness": "0.9",
              "camera-orbit": "0deg 83deg 105%",
              "field-of-view": "28deg",
              "min-camera-orbit": "auto 15deg auto",
              "max-camera-orbit": "auto 150deg auto",
            };
            for (const k in attrs) mv.setAttribute(k, attrs[k]);
            mv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;--poster-color:transparent;background:transparent;outline:none";
            let down: [number, number] | null = null;
            mv.addEventListener("pointerdown", (ev) => (down = [ev.clientX, ev.clientY]));
            mv.addEventListener("pointerup", (ev) => {
              if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 6) cycle();
              down = null;
            });
            mv.addEventListener("load", () => {
              viewer.current = mv;
              paint(mv, 0);
              setReady(true);
            });
            el.append(mv);
          })
          .catch(() => {});
      },
      { rootMargin: "400px" },
    );
    io.observe(section);
    return () => {
      dead = true;
      io.disconnect();
      el.querySelector("model-viewer")?.remove();
      viewer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function paint(mv: Viewer, n: number) {
    if (!mv.model) return;
    const on = n > 0;
    const m = (name: string) => mv.model!.materials.find((x) => x.name === name);
    const inner = m("interior");
    if (inner) {
      inner.setEmissiveFactor(on ? [1, 0.62, 0.28] : [0.3, 0.3, 0.29]); // apagada: la pantalla se lee blanca
      inner.setEmissiveStrength(on ? 1.1 * GLOW[n] : 1);
    }
    m("halo")?.pbrMetallicRoughness.setBaseColorFactor([1, 0.46, 0.12, 0.55 * GLOW[n]]);
    mv.exposure = on ? 0.65 : 1;
  }

  function cycle() {
    const mv = viewer.current;
    if (!mv?.model) return;
    const n = (levelRef.current + 1) % LEVELS.length;
    levelRef.current = n;
    paint(mv, n);
    setLevel(n);
  }

  return (
    <div ref={host} className="absolute inset-0">
      <Image src={lamp3d.poster} alt="" fill sizes={sizes} className={`object-cover transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`} />
      {ready && (
        <button type="button" onClick={cycle} aria-pressed={level > 0} className="sr-only">
          Lámpara en 3D: luz {LEVELS[level]}. Cambiar la intensidad
        </button>
      )}
    </div>
  );
}

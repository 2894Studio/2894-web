"use client";

import { SectionTitle } from "@/components/SectionTitle";
import { clients } from "@/content/site";

// Clientes en lista (referencia: Dash). Cada fila responde con rebote al pasar el ratón (el logo se desliza y toma color).
// Si tiene logo ("logo.*" en su carpeta), se muestra el logo en vez del nombre: en tinta, y en su color al pasar por encima.
export function Clients({ logos = {} }: { logos?: Record<string, string> }) {
  return (
    <section id="clients" className="py-[var(--section-y)]" aria-labelledby="clients-h">
      <SectionTitle id="clients-h" text="Clientes" />

      <ul className="mx-[var(--gutter)] mt-[clamp(3rem,7vw,6rem)] border-b border-ink">
        {clients.map((c) => (
          <li key={c.name} className="group border-t border-ink">
            <div className="grid w-full grid-cols-1 items-center gap-x-6 gap-y-2 py-6 sm:grid-cols-[2fr_3fr] sm:py-8">
              {logos[c.name.toLowerCase()] ? (
                <span className="flex h-[clamp(2rem,5vw,3.75rem)] items-center transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-x-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- logo subido a Drive (proporción libre) */}
                  <img
                    src={logos[c.name.toLowerCase()]}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-auto max-w-[min(60vw,22rem)] object-contain object-left brightness-0 transition-[filter] duration-500 group-hover:filter-none group-focus-visible:filter-none"
                  />
                </span>
              ) : c.logo ? (
                // Logo oficial recortado como máscara: en tinta y, al pasar por encima, en cobalto.
                <span
                  role="img"
                  aria-label={c.name}
                  className="block max-w-[min(60vw,22rem)] bg-ink transition-[translate,background-color] duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] [mask-position:left_center] [mask-repeat:no-repeat] [mask-size:contain] group-hover:translate-x-4 group-hover:bg-cobalt"
                  style={{ height: `calc(clamp(1.75rem,4.2vw,3.25rem) * ${("scale" in c.logo && c.logo.scale) || 1})`, aspectRatio: c.logo.ratio, maskImage: `url(${c.logo.src})`, WebkitMaskImage: `url(${c.logo.src})` }}
                />
              ) : (
                <span className="text-[clamp(1.75rem,4.5vw,3.5rem)] font-light leading-none tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-x-4 group-hover:text-cobalt">
                  {c.name}
                </span>
              )}
              <span className="text-base sm:text-lg">{c.disciplines.join(" · ")}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

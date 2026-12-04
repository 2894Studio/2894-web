"use client";

import type { PointerEvent, ReactNode } from "react";

// Botón con forma de tecla de cristal (inspirado en "Single Glass Keyboard" de Originkit; código propio, sin WebGL:
// no pesa nada y funciona sin JavaScript). Con el puntero, la tecla se inclina hacia él y el arcoíris de los bordes
// gira; al pulsar, se hunde. Es un enlace normal: teclado, lectores de pantalla y "abrir en pestaña nueva" intactos.
export function GlassKey({
  href,
  icon,
  children,
  external,
  onClick,
}: {
  href: string;
  icon?: ReactNode;
  children: ReactNode;
  external?: boolean;
  onClick?: () => void;
}) {
  const tilt = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 16).toFixed(1)}deg`);
    el.style.setProperty("--rx", `${(-y * 14).toFixed(1)}deg`);
    el.style.setProperty("--lx", `${((x + 0.5) * 100).toFixed(0)}%`);
  };
  const rest = (e: PointerEvent<HTMLAnchorElement>) => {
    const s = e.currentTarget.style;
    s.removeProperty("--ry");
    s.removeProperty("--rx");
    s.removeProperty("--lx");
  };
  return (
    <a
      href={href}
      onClick={onClick}
      onPointerMove={tilt}
      onPointerLeave={rest}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="gkey"
    >
      <span aria-hidden className="gkey-base" />
      <span className="gkey-top">
        {icon}
        {children}
      </span>
    </a>
  );
}

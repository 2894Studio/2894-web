// Validación y plantillas del formulario de contacto (sin dependencias). Lo usa /api/contact.

export type ContactInput = { name: string; email: string; message: string };

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

// Quita saltos de línea y caracteres de control: lo que va en cabeceras (asunto, nombre) no puede inyectar otras.
export const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();

export function parseContact(body: unknown): { ok: true; data: ContactInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Solicitud no válida." };
  const b = body as Record<string, unknown>;
  const name = typeof b.name === "string" ? oneLine(b.name) : "";
  const email = typeof b.email === "string" ? oneLine(b.email).toLowerCase() : "";
  const message = typeof b.message === "string" ? b.message.replace(/\r\n/g, "\n").trim() : "";
  if (name.length < 1 || name.length > 100) return { ok: false, error: "Escribe tu nombre." };
  if (email.length > 200 || !EMAIL.test(email)) return { ok: false, error: "Revisa tu correo: no parece válido." };
  if (message.length < 10) return { ok: false, error: "Cuéntanos un poco más (mínimo 10 caracteres)." };
  if (message.length > 4000) return { ok: false, error: "El mensaje es demasiado largo (máximo 4000 caracteres)." };
  if (b.consent !== true) return { ok: false, error: "Acepta la política de privacidad para enviar el mensaje." };
  return { ok: true, data: { name, email, message } };
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Aviso interno: llega a la bandeja del estudio; "Responder" contesta directamente a la persona (reply_to).
export function studioMail(d: ContactInput) {
  return {
    subject: `Nuevo contacto web: ${d.name}`,
    text: `Nombre: ${d.name}\nCorreo: ${d.email}\n\n${d.message}\n\n— Enviado desde el formulario de 2894.studio`,
    html: `<p><strong>Nombre:</strong> ${esc(d.name)}<br><strong>Correo:</strong> <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p><p style="white-space:pre-wrap">${esc(d.message)}</p><p style="color:#666;font-size:12px">Enviado desde el formulario de 2894.studio</p>`,
  };
}

// Respuesta automática a quien escribe: confirma la recepción y le recuerda qué dijo.
export function autoReply(d: ContactInput) {
  const first = d.name.split(" ")[0];
  return {
    subject: "Hemos recibido tu mensaje · 2894_ Studio",
    text: `Hola ${first},\n\nGracias por escribirnos. Hemos recibido tu mensaje y te respondemos en 1-2 días laborables.\n\nTu mensaje:\n${d.message}\n\n2894_ Studio\nSi no has sido tú, ignora este correo.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;color:#0b0b0f"><p>Hola ${esc(first)},</p><p>Gracias por escribirnos. Hemos recibido tu mensaje y te respondemos en 1-2 días laborables.</p><p style="margin:16px 0;padding:12px 14px;background:#f2f5ff;border-radius:10px;white-space:pre-wrap;color:#333">${esc(d.message)}</p><p><strong>2894_ Studio</strong></p><p style="color:#666;font-size:12px">Si no has sido tú, ignora este correo.</p></div>`,
  };
}

// Validación y plantillas del formulario de contacto (sin dependencias). Lo usa /api/contact.

export const TOPIC_KEYS = ["consultoria", "contenido", "formacion", "otro"] as const;
export type Topic = (typeof TOPIC_KEYS)[number];
export type ContactInput = { name: string; email: string; message: string; topic: Topic };

// Por tipo de consulta: etiqueta, qué le contamos a la persona y borrador de respuesta para el estudio.
export const TOPICS: Record<Topic, { label: string; next: string; draft: string }> = {
  consultoria: {
    label: "Consultoría",
    next: "Para entender el reto nos ayuda saber: qué quieres resolver, qué equipos intervienen y qué has probado hasta ahora. Si ya lo tienes a mano, respóndenos a este correo.",
    draft: "Gracias por escribirnos. Para entender bien el reto, ¿me cuentas qué quieres resolver, qué equipos intervienen y qué habéis probado hasta ahora? Si prefieres, lo vemos en una llamada de 20 minutos.",
  },
  contenido: {
    label: "Contenido",
    next: "Para valorarlo nos ayuda saber: qué quieres crear (diseño, prototipo, imágenes o vídeo), para qué uso y en qué plazo, y si ya tienes referencias o materiales. Si ya lo tienes a mano, respóndenos a este correo.",
    draft: "Gracias por contarnos lo que quieres crear. Para valorarlo, ¿me indicas qué tipo de contenido necesitas (diseño, prototipo, imágenes o vídeo), el uso que tendrá y el plazo? Si tienes referencias o materiales, mejor. Si prefieres, lo vemos en una llamada de 20 minutos.",
  },
  formacion: {
    label: "Formación",
    next: "Para preparar una propuesta nos ayuda saber: cuántas personas serían, su nivel actual con IA y diseño, y las fechas que barajáis. Si ya lo tienes a mano, respóndenos a este correo.",
    draft: "Gracias por tu interés en la formación. Para preparar una propuesta, ¿me cuentas cuántas personas serían, qué nivel tienen ahora y qué fechas barajáis? Si prefieres, lo vemos en una llamada de 20 minutos.",
  },
  otro: {
    label: "Otra consulta",
    next: "Lo leemos con calma y te contestamos con lo que necesites saber.",
    draft: "Gracias por escribirnos. Hemos leído tu mensaje y queremos ayudarte. ¿Puedes darnos un poco más de contexto sobre lo que buscas? Si prefieres, lo vemos en una llamada de 20 minutos.",
  },
};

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
  const topic = TOPIC_KEYS.find((k) => k === (b.topic === "proyecto" ? "contenido" : b.topic)) ?? "otro"; // "proyecto" = valor antiguo de páginas en caché // un valor desconocido o ausente cae en "otro"
  if (b.consent !== true) return { ok: false, error: "Acepta la política de privacidad para enviar el mensaje." };
  return { ok: true, data: { name, email, message, topic } };
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Borrador de respuesta: enlace mailto con saludo y texto del tipo ya escritos. Todo codificado para URL.
function replyHref(d: ContactInput) {
  const first = d.name.split(" ")[0];
  const body = `Hola ${first},\n\n${TOPICS[d.topic].draft}\n\nUn abrazo,\n2894_ Studio`;
  return `mailto:${d.email}?subject=${encodeURIComponent("Re: tu mensaje a 2894_ Studio")}&body=${encodeURIComponent(body)}`;
}

// Aviso interno: llega a la bandeja del estudio; "Responder" contesta directamente a la persona (reply_to).
export function studioMail(d: ContactInput) {
  const t = TOPICS[d.topic];
  const href = replyHref(d);
  return {
    subject: `[${t.label}] Nuevo contacto web: ${d.name}`,
    text: `Tipo: ${t.label}\nNombre: ${d.name}\nCorreo: ${d.email}\n\n${d.message}\n\nResponder con plantilla: ${href}\n\n— Enviado desde el formulario de 2894.studio`,
    html: `<p><strong>Tipo:</strong> ${esc(t.label)}<br><strong>Nombre:</strong> ${esc(d.name)}<br><strong>Correo:</strong> <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p><p style="white-space:pre-wrap">${esc(d.message)}</p><p><a href="${esc(href)}" style="display:inline-block;padding:10px 18px;background:#0a46ff;color:#fff;border-radius:999px;text-decoration:none;font-weight:600">Responder con plantilla</a></p><p style="color:#666;font-size:12px">Enviado desde el formulario de 2894.studio</p>`,
  };
}

// Respuesta automática a quien escribe: confirma la recepción y le recuerda qué dijo.
export function autoReply(d: ContactInput) {
  const first = d.name.split(" ")[0];
  return {
    subject: "Hemos recibido tu mensaje · 2894_ Studio",
    text: `Hola ${first},\n\nGracias por escribirnos. Hemos recibido tu mensaje y te respondemos en 1-2 días laborables.\n\n${TOPICS[d.topic].next}\n\nTu mensaje:\n${d.message}\n\n2894_ Studio\nSi no has sido tú, ignora este correo.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;color:#0b0b0f"><p>Hola ${esc(first)},</p><p>Gracias por escribirnos. Hemos recibido tu mensaje y te respondemos en 1-2 días laborables.</p><p>${esc(TOPICS[d.topic].next)}</p><p style="margin:16px 0;padding:12px 14px;background:#f2f5ff;border-radius:10px;white-space:pre-wrap;color:#333">${esc(d.message)}</p><p><strong>2894_ Studio</strong></p><p style="color:#666;font-size:12px">Si no has sido tú, ignora este correo.</p></div>`,
  };
}

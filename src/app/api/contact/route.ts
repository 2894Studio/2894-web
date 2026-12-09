import { autoReply, parseContact, studioMail } from "@/lib/contact";
import { studio } from "@/content/site";

// Formulario de contacto: valida, filtra spam y envía por Resend (https://resend.com/docs/api-reference/emails/send-email):
//  1) aviso a la bandeja del estudio (con "Responder" directo a la persona) y 2) respuesta automática a quien escribe.
// Variables de entorno en Vercel: RESEND_API_KEY (obligatoria), CONTACT_TO y CONTACT_FROM (opcionales).
// CONTACT_FROM debe ser una dirección del dominio verificado en Resend, p. ej. "2894_ Studio <hey@2894studio.com>".
export const maxDuration = 20;

const json = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

// Límite por IP (5 mensajes por hora). En memoria: vale por instancia, frena abusos sencillos sin base de datos.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (!v.some((t) => now - t < 3_600_000)) hits.delete(k);
  return recent.length > 5;
}

async function send(key: string, payload: object, idempotency: string) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "idempotency-key": idempotency },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
}

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return json({ error: "unavailable" }, 503); // el formulario se oculta y queda el enlace de correo

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Solicitud no válida." }, 400);
  }
  const b = (body ?? {}) as Record<string, unknown>;

  // Antispam silencioso: el campo oculto "website" lo rellenan los bots, y nadie envía el formulario en menos de 3 s.
  const tooFast = typeof b.t === "number" && Date.now() - b.t < 3000;
  if ((typeof b.website === "string" && b.website) || tooFast) return json({ ok: true }); // se responde "bien" para no dar pistas

  const parsed = parseContact(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  if (limited(ip)) return json({ error: "Has enviado varios mensajes seguidos. Inténtalo de nuevo más tarde o escríbenos por WhatsApp." }, 429);

  const d = parsed.data;
  const from = process.env.CONTACT_FROM || `2894_ Studio <${studio.email}>`;
  const to = process.env.CONTACT_TO || studio.email;
  const id = crypto.randomUUID();

  try {
    const m = studioMail(d);
    const r = await send(key, { from, to: [to], reply_to: d.email, ...m }, `contacto-${id}`);
    if (!r.ok) {
      console.error("contact: Resend rechazó el aviso", r.status, await r.text().catch(() => ""));
      return json({ error: "No hemos podido enviar el mensaje. Inténtalo de nuevo o escríbenos por WhatsApp." }, 502);
    }
  } catch (e) {
    console.error("contact: fallo al llamar a Resend", e);
    return json({ error: "No hemos podido enviar el mensaje. Inténtalo de nuevo o escríbenos por WhatsApp." }, 502);
  }

  // La respuesta automática es un extra: si falla, el mensaje ya ha llegado al estudio.
  try {
    const r = await send(key, { from, to: [d.email], reply_to: to, ...autoReply(d) }, `auto-${id}`);
    if (!r.ok) console.error("contact: Resend rechazó la respuesta automática", r.status);
  } catch (e) {
    console.error("contact: fallo en la respuesta automática", e);
  }
  return json({ ok: true });
}

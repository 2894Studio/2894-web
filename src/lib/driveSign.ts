import { createHmac, timingSafeEqual } from "node:crypto";

// Firma de las direcciones de vídeo (/api/drive/<id>/<versión>?s=<firma>). La web las firma al generar la página,
// con una clave que solo conoce el servidor. Así la ruta que sirve el vídeo comprueba la firma en microsegundos en vez
// de consultar el catálogo completo de Drive (el script tarda 10-20 s y cada vídeo esperaba esa consulta).
// Un archivo sin firma válida sigue comprobándose contra el catálogo, como antes.
const secret = () => process.env.DRIVE_SCRIPT_KEY ?? "";

export function signDriveId(id: string): string {
  const key = secret();
  return key ? createHmac("sha256", key).update(`drive:${id}`).digest("hex").slice(0, 24) : "";
}

export function verifyDriveId(id: string, sig: string | null): boolean {
  const expected = signDriveId(id);
  if (!expected || !sig || sig.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

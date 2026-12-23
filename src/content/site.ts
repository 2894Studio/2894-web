// Contenido de la web. Todo lo marcado TODO es placeholder (stock / datos de ejemplo)
// y se sustituye aquí sin tocar los componentes.

import { stock } from "./stock";

export const studio = {
  name: "2894_",
  tagline: "Intelligent tools. Human imagination.",
  // TODO: validar con el cliente
  headline: "Estudio de IA y diseño",
  twoBeat: ["Pensado para crear.", "Hecho para conectar."],
  facts: { location: "Madrid", founded: "2025", sector: "Consultoría y servicios a empresas" },
  phone: "+34 622 016 300",
  whatsapp: "34622016300", // número en formato internacional para wa.me
  whatsappText: "Hola 2894_, me gustaría hablar sobre un proyecto.",
  email: "hey@2894studio.com",
  linkedin: "https://es.linkedin.com/company/2894-studio",
  linkedinLabel: "2894-studio",
};

// Datos legales (aviso legal, privacidad, cookies). TODO: los aporta el estudio; mientras, se ve "[pendiente]".
export const legal = {
  owner: "2894 Studio SL",
  taxId: "", // NIF / CIF
  street: "Calle Luarca 4, 4.º B",
  postalCode: "", // TODO: código postal de Calle Luarca 4 (Fuenlabrada)
  city: "Fuenlabrada (Madrid)",
  registry: "", // datos del Registro Mercantil (solo sociedades)
  updated: "noviembre de 2026",
};

// Colaboraciones (logos oficiales de sus webs, en /public/brand/partners).
export const partners = [
  { name: "IE University", href: "https://www.ie.edu/university/", logo: "/brand/partners/ie.svg", h: "h-12" },
  { name: "UDIT", href: "https://www.udit.es/", logo: "/brand/partners/udit.png", h: "h-8" },
];

export const nav = [
  { label: "Proyectos", href: "#proyectos" },
  { label: "Clientes", href: "#clients" },
  { label: "Servicios", href: "#servicios" },
  { label: "Contacto", href: "#contacto" },
];

// Áreas de servicio (borrador de textos pendiente de validar con el estudio). Cada una tiene su pantalla en el recorrido:
// Consultoría = entender, conceptualizar y decidir qué construir (escáner) · Producción = producir con IA campañas, vídeo, imagen y 3D (fotos de proyectos) · Formación = que el equipo lo sostenga (cielo con nubes).
export const services = [
  {
    key: "Consultoría",
    text: "Del análisis de tendencias al concepto y al prototipo: diseño estratégico y desarrollo de producto digital para que tu equipo decida qué construir y cómo.",
    items: ["IA Maturity Assessment", "Trend analysis", "Diseño estratégico", "Conceptualización", "Product discovery", "Prototipado", "Estrategia de producto digital"],
  },
  {
    key: "Producción",
    text: "Campañas, vídeo, imagen y 3D con IA que suenan a tu marca: conceptualizamos y producimos las piezas, y dejamos a tu equipo las reglas para seguir creando con coherencia.",
    items: ["Campañas con IA", "Comunicación en vídeo con IA", "Vídeo de marca", "Imágenes y vídeo de producto", "Creatividades para redes y anuncios", "3D y arte digital", "Guías de marca para IA"],
  },
  {
    key: "Formación",
    text: "Equipos que crecen con la IA: formación a medida, workshops y acompañamiento para que lo aprendido se quede en el día a día.",
    items: ["Formación en IA", "Workshops", "Acompañamiento"],
  },
];

// Clientes: lista con logo (de la carpeta _Clientes de Drive o el logo oficial) y disciplinas. `image` y `project` se
// conservan por si se recupera la imagen al pasar el ratón; ahora mismo no se usan.
export const clients = [
  // Orden pedido por el estudio: Inditex, DPROMA, ING, Nateevo, General Software, MOA.
  { name: "INDITEX", project: "storyboard-en-video-para-zara-home", logo: { src: "/brand/clients/inditex.svg", ratio: 320 / 65 }, disciplines: ["Creative AI Training"], image: stock[13].src, alt: stock[13].title },
  { name: "DPROMA", project: "dproma", logo: { src: "/brand/clients/dproma.svg", ratio: 2546.8 / 1354.7, scale: 1.6 }, disciplines: ["AI Augmented Product Design + AI Consulting & Training"], image: stock[14].src, alt: stock[14].title },
  { name: "ING", project: "formaciones", logo: { src: "/brand/clients/ing.svg", ratio: 264.6 / 89.4 }, disciplines: ["Creative AI / UX Training & Consulting"], image: stock[10].src, alt: stock[10].title },
  { name: "NATEEVO", project: "formaciones", logo: { src: "/brand/clients/nateevo.svg", ratio: 811 / 181 }, disciplines: ["Creative AI / UX Training & Consulting"], image: stock[12].src, alt: stock[12].title },
  { name: "GENERAL SOFTWARE", project: "formaciones", logo: undefined as { src: string; ratio: number; scale?: number } | undefined, disciplines: ["Creative AI / UX Training & Consulting"], image: stock[12].src, alt: stock[12].title },
  { name: "MOA", project: "taller-personajes-consistentes" as string | undefined, logo: { src: "/brand/clients/moa.png", ratio: 437 / 129 } as { src: string; ratio: number; scale?: number } | undefined, disciplines: ["Creative AI Training"], image: stock[11].src, alt: stock[11].title },
];

// Showreel en alta calidad, servido desde la web (public/showreel, generado desde el original de Drive "_Showreel").
export const reel = {
  hls: "/showreel/master.m3u8",
  poster: "/showreel/poster.jpg",
};


// Producción: foto de cada proyecto en la sección "Producción" cuando se quiere una distinta a la portada de Drive.
// Clave = nombre del proyecto en minúsculas o su slug. No afecta a la esfera ni al resto de usos.
export const contentImageOverrides: Record<string, string> = {
  dproma: "/contenido/lampara.jpg",
};

// La foto de la lámpara de DPROMA en Producción se sustituye por el modelo 3D (la foto queda de póster y de respaldo).
export const lamp3d = {
  poster: contentImageOverrides.dproma,
  model: "/contenido/lampara.glb",
  env: "/contenido/lampara-env.jpg",
  viewer: "/contenido/model-viewer.min.js",
};

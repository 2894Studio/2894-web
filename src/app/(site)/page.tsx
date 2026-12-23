import { Navbar } from "@/components/Navbar";
import { Scene, SceneStack } from "@/components/Scenes";
import { Clients } from "@/components/sections/Clients";
import { Footer } from "@/components/sections/Footer";
import { Opening } from "@/components/sections/Opening";
import { Services } from "@/components/sections/Services";
import { getClientMedia, getProjects, toSphere } from "@/lib/projects";
import { contentImageOverrides } from "@/content/site";

// Cada sección es una escena propia: se suceden como un vídeo guiado por el scroll.
// Orden: showreel y proyectos (una escena) → clientes → Consultoría/Producción/Formación → cierre (con el busto en trama de puntos como easter egg).
export default async function Home() {
  const [items, media] = await Promise.all([getProjects().then((l) => l.map(toSphere)), getClientMedia()]);
  return (
    <>
      <Navbar />
      <SceneStack>
        {/* `contents`: todas las escenas (también el cierre) son hermanas para poder apilarse. */}
        <main className="contents">
          {/* Showreel con el cielo por debajo → Proyectos */}
          <Scene><Opening items={items} /></Scene>
          <Scene><Clients logos={media.logos} /></Scene>
          {/* Producción: una foto real de cada proyecto (no el fotograma de un vídeo, que puede salir en blanco) */}
          <Scene><Services images={items.map((i) => ({ src: contentImageOverrides[i.id.toLowerCase()] ?? contentImageOverrides[i.title.toLowerCase()] ?? i.still, alt: i.title })).filter((i): i is { src: string; alt: string } => !!i.src)} /></Scene>
        </main>
        <Scene><Footer /></Scene>
      </SceneStack>
    </>
  );
}

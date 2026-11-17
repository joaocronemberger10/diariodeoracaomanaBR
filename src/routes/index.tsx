import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Diário de Oração Maná — Sua Jornada Diária com Deus" },
      { name: "description", content: "Diário de Oração Maná — Sua jornada diária com Deus de forma estruturada, profunda e transformadora." },
      { property: "og:title", content: "Diário de Oração Maná — Minha Jornada com Deus" },
      { property: "og:description", content: "Transforme sua vida de oração em apenas 15 minutos por dia." },
    ],
    links: [
      { rel: "canonical", href: "/" },
    ],
  }),
  component: Index,
});

function Index() {
  if (typeof window !== "undefined") {
    window.location.replace(`/mana.html${window.location.search}${window.location.hash}`);
  }
  return (
    <div style={{ position: "fixed", inset: 0, background: "#0f0a05" }}>
      <meta httpEquiv="refresh" content="0; url=/mana.html" />
      <noscript>
        <a href="/mana.html">Abrir página</a>
      </noscript>
    </div>
  );
}

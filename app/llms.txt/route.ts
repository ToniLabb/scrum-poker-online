import { siteUrl } from "@/lib/site";

/** Public discovery doc: always expose the production origin, never localhost. */
const publicSiteUrl = siteUrl.includes("localhost") ? "https://scrumpokerapp.online" : siteUrl;

export function GET() {
  const content = `# ScrumPoker

> Aplicación web gratuita de ScrumPoker o Planning Poker para estimar historias de usuario en equipo, en tiempo real y sin registro visible.

ScrumPoker permite crear una sala, compartir un enlace, votar en secreto y revelar todas las estimaciones simultáneamente. Funciona en el navegador y está orientada a equipos Scrum remotos, híbridos o presenciales.

## Versiones públicas

- [ScrumPoker online gratis y sin registro](${publicSiteUrl}/es): herramienta y guía en español.
- [Free online ScrumPoker with no sign-up](${publicSiteUrl}): English tool and guide.
- [ScrumPoker online grátis e sem registo](${publicSiteUrl}/pt): ferramenta e guia em português.
- [ScrumPoker online kostenlos ohne Anmeldung](${publicSiteUrl}/de): Tool und Leitfaden auf Deutsch.
- [ScrumPoker online gratis senza registrazione](${publicSiteUrl}/it): strumento e guida in italiano.
- [ScrumPoker en ligne gratuit sans inscription](${publicSiteUrl}/fr): outil et guide en français.
- [Agile estimation scales](${publicSiteUrl}/estimation-scales): comparison of Fibonacci, Modified Fibonacci, T-Shirt Sizes, Powers of 2 and Linear 1–10 decks.

## Funciones principales

- Salas compartibles sin cuenta obligatoria.
- Votación libre o asociada a un ticket opcional.
- Votos ocultos hasta el revelado.
- Roles de facilitador, votante y observador.
- Actualización en tiempo real y diseño adaptable a móvil.
- Cinco escalas de estimación compartidas por toda la sala.

## Privacidad e indexación

- Las salas de equipo son temporales y no se indexan.
- La página pública principal es la fuente canónica de información del producto.
`;

  return new Response(content, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

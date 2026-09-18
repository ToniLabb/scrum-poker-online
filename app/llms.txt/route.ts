import { siteUrl } from "@/lib/site";

export function GET() {
  const content = `# ScrumPoker

> Aplicación web gratuita de ScrumPoker o Planning Poker para estimar historias de usuario en equipo, en tiempo real y sin registro visible.

ScrumPoker permite crear una sala, compartir un enlace, votar en secreto y revelar todas las estimaciones simultáneamente. Funciona en el navegador y está orientada a equipos Scrum remotos, híbridos o presenciales.

## Versiones públicas

- [ScrumPoker online gratis y sin registro](${siteUrl}/es): herramienta y guía en español.
- [Free online ScrumPoker with no sign-up](${siteUrl}): English tool and guide.
- [ScrumPoker online grátis e sem registo](${siteUrl}/pt): ferramenta e guia em português.
- [ScrumPoker online kostenlos ohne Anmeldung](${siteUrl}/de): Tool und Leitfaden auf Deutsch.
- [ScrumPoker online gratis senza registrazione](${siteUrl}/it): strumento e guida in italiano.
- [ScrumPoker en ligne gratuit sans inscription](${siteUrl}/fr): outil et guide en français.

## Funciones principales

- Salas compartibles sin cuenta obligatoria.
- Votación libre o asociada a un ticket opcional.
- Votos ocultos hasta el revelado.
- Roles de facilitador, votante y observador.
- Actualización en tiempo real y diseño adaptable a móvil.

## Privacidad e indexación

- Las salas de equipo son temporales y no se indexan.
- La página pública principal es la fuente canónica de información del producto.
`;

  return new Response(content, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

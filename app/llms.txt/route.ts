import { siteUrl } from "@/lib/site";

export function GET() {
  const content = `# PokerScrum

> Aplicación web gratuita de Poker Scrum o Planning Poker para estimar historias de usuario en equipo, en tiempo real y sin registro visible.

PokerScrum permite crear una sala, compartir un enlace, votar en secreto y revelar todas las estimaciones simultáneamente. Funciona en el navegador y está orientada a equipos Scrum remotos, híbridos o presenciales.

## Versiones públicas

- [Poker Scrum online gratis y sin registro](${siteUrl}/es): herramienta y guía en español.
- [Free online Scrum Poker with no sign-up](${siteUrl}/en): English tool and guide.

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

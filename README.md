# ScrumPoker

![ScrumPoker — Planning Poker made simple](./public/brand/readme-hero.png)

Planning Poker online para equipos Scrum. Permite crear salas sin registro visible, votar en secreto y revelar las estimaciones en tiempo real.

## Stack

- Next.js, React y TypeScript
- Tailwind CSS y componentes estilo shadcn/ui
- Supabase: PostgreSQL, Anonymous Auth, RLS y Realtime

## Desarrollo local

```bash
npm install
cp .env.example .env
npm run dev
```

Configura estas variables en `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Activa **Anonymous Sign-Ins** en Supabase y ejecuta, en orden, los archivos de `supabase/migrations/` desde el SQL Editor.

La migración `202609180005_ephemeral_rooms.sql` activa la presencia y limpieza de salas: una sala sin
usuarios conectados conserva una hora de gracia y se elimina después junto con todos sus datos. Como
protección adicional, cualquier sala sin actividad durante 24 horas también caduca.

## Comprobaciones

```bash
npm run check
npm run build
```

Incluye votación libre, tickets opcionales, roles, revelado simultáneo, estadísticas, temas claro/oscuro y una interfaz inspirada en una mesa de póker.

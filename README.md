# ScrumPoker

![ScrumPoker — Planning Poker made simple](./public/brand/readme-hero.png)

Planning Poker online para que equipos Scrum estimen historias de usuario en tiempo real. Crea una sala, comparte el enlace y empieza a votar sin registros ni cuentas tradicionales.

[Abrir ScrumPoker](https://scrumpokerapp.online)

## Funcionalidades

- Salas colaborativas en tiempo real mediante Supabase Realtime.
- Acceso anónimo, sin correo electrónico ni contraseña.
- Votaciones secretas y revelado simultáneo.
- Roles de facilitador, participante y observador.
- Escalas Fibonacci, T-Shirt, potencias de dos y baraja personalizable.
- Temporizador sincronizado y revelado automático opcional.
- Historial de rondas, estadísticas y tickets opcionales.
- Temas claro y oscuro e interfaz adaptable a móvil y escritorio.
- Interfaz disponible en varios idiomas.
- Salas efímeras con eliminación automática de sus datos.

## Tecnologías

- [Next.js](https://nextjs.org/), React y TypeScript.
- Tailwind CSS y componentes basados en shadcn/ui.
- Supabase: PostgreSQL, Anonymous Auth, Row Level Security y Realtime.
- next-intl para internacionalización.

## Requisitos

- Node.js 20 o posterior.
- npm.
- Un proyecto de [Supabase](https://supabase.com/).

## Desarrollo local

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/ToniLabb/pokerScrum.git
   cd pokerScrum
   npm ci
   ```

2. Crea el archivo de configuración local:

   ```bash
   cp .env.example .env
   ```

3. Completa las variables de `.env` con los datos de tu proyecto Supabase.

4. En Supabase, activa **Anonymous Sign-Ins** desde la configuración de autenticación.

5. Ejecuta en orden los archivos de [`supabase/migrations`](./supabase/migrations) desde el SQL Editor de Supabase.

6. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

## Variables de entorno

| Variable                               | Obligatoria | Descripción                                      |
| -------------------------------------- | ----------- | ------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`             | Sí          | URL pública del proyecto Supabase.               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí          | Clave pública o `publishable key` de Supabase.   |
| `NEXT_PUBLIC_SITE_URL`                 | Sí          | URL canónica de la aplicación.                   |
| `NEXT_PUBLIC_PAYPAL_ME_URL`            | No          | Enlace utilizado por el botón de apoyo/donación. |
| `NEXT_PUBLIC_VERCEL_URL`               | No          | URL alternativa proporcionada por Vercel.        |

Todas las variables usan el prefijo `NEXT_PUBLIC_` porque se utilizan en el navegador. No añadas aquí una clave `service_role`, una clave secreta de Supabase ni ninguna otra credencial privada.

## Comandos

| Comando                | Descripción                                       |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Inicia el entorno de desarrollo.                  |
| `npm run build`        | Genera la compilación de producción.              |
| `npm start`            | Ejecuta la compilación de producción.             |
| `npm run lint`         | Analiza el código con ESLint.                     |
| `npm run typecheck`    | Comprueba los tipos de TypeScript.                |
| `npm run format`       | Formatea los archivos con Prettier.               |
| `npm run format:check` | Comprueba el formato sin modificar archivos.      |
| `npm run check`        | Ejecuta lint, comprobación de tipos y de formato. |

## Estructura del proyecto

```text
app/                  Rutas, páginas y endpoints de Next.js
components/           Componentes visuales y lógica de las salas
hooks/                Hooks de sesión, entrada y estado en tiempo real
i18n/                 Configuración de internacionalización
lib/                  Supabase, autenticación, tipos y utilidades
messages/             Traducciones de la interfaz
public/               Recursos estáticos y elementos de marca
supabase/migrations/  Esquema, seguridad y evolución de la base de datos
supabase/tests/       Pruebas de permisos y límites de uso
```

## Privacidad y ciclo de vida de las salas

ScrumPoker utiliza sesiones anónimas y no solicita correo electrónico. Los permisos de acceso se aplican en PostgreSQL mediante Row Level Security.

Cuando una sala queda vacía conserva un periodo de gracia antes de eliminarse junto con sus datos. Además, las salas sin actividad caducan automáticamente como medida adicional de limpieza.

## Licencia

Este proyecto se distribuye bajo la [licencia MIT](./LICENSE).

import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "es", "pt", "de", "it", "fr"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/privacy": {
      en: "/privacy",
      es: "/privacidad",
      pt: "/privacidade",
      de: "/datenschutz",
      it: "/privacy",
      fr: "/confidentialite",
    },
    "/cookies": {
      en: "/cookies",
      es: "/cookies",
      pt: "/cookies",
      de: "/cookies",
      it: "/cookie",
      fr: "/cookies",
    },
    "/planning-poker": {
      en: "/planning-poker",
      es: "/planning-poker",
      pt: "/planning-poker",
      de: "/planning-poker",
      it: "/planning-poker",
      fr: "/planning-poker",
    },
    "/story-points": {
      en: "/story-points",
      es: "/puntos-de-historia",
      pt: "/pontos-de-historia",
      de: "/story-points",
      it: "/story-points",
      fr: "/story-points",
    },
    "/agile-estimation": {
      en: "/agile-estimation",
      es: "/estimacion-agil",
      pt: "/estimativa-agil",
      de: "/agile-schaetzung",
      it: "/stima-agile",
      fr: "/estimation-agile",
    },
    "/estimation-scales": {
      en: "/estimation-scales",
      es: "/escalas-de-estimacion",
      pt: "/escalas-de-estimativa",
      de: "/schaetzskalen",
      it: "/scale-di-stima",
      fr: "/echelles-estimation",
    },
    "/room/[code]": {
      en: "/room/[code]",
      es: "/sala/[code]",
      pt: "/sala/[code]",
      de: "/raum/[code]",
      it: "/stanza/[code]",
      fr: "/salle/[code]",
    },
  },
});

export type Locale = (typeof routing.locales)[number];

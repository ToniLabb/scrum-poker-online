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

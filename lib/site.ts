function normalizeSiteUrl(value?: string | null) {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/$/, "");
}

/**
 * Canonical site origin used by robots, sitemap, metadata and absolute links.
 * Prefer NEXT_PUBLIC_SITE_URL in every environment.
 * Fallbacks cover common Vercel env names when SITE_URL was not configured.
 */
export const siteUrl =
  normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ||
  normalizeSiteUrl(process.env.NEXT_PUBLIC_VERCEL_URL) ||
  normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  normalizeSiteUrl(process.env.VERCEL_URL) ||
  "http://localhost:3000";

export const siteName = "ScrumPoker";

/**
 * The site's public origin, for absolute URLs (share image, canonical, sitemap).
 *
 * 1. NEXT_PUBLIC_SITE_URL, once the real domain is set in Vercel.
 * 2. Vercel's production domain (e.g. butiiicom.vercel.app), set automatically on Vercel,
 *    also in preview builds: previews sit behind Vercel's login, which chat apps cannot pass.
 * 3. This deployment's own URL.
 * 4. butiii.com.
 *
 * Chat apps (WhatsApp, WeChat, LINE, Telegram) fetch og:image from exactly this origin,
 * so it must be a domain that actually serves the site.
 */
function origin() {
  const env = process.env;
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL}`;
  return "https://butiii.com";
}

export const SITE = origin().replace(/\/+$/, "");

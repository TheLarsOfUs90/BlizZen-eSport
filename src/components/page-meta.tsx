import { usePrefs } from "@/lib/prefs";

const BRAND = "BlizZen eSport";

export function documentTitle(label: string) {
  const clean = label.replace(/\.+$/u, "").trim();
  if (!clean || clean.toLowerCase() === "blizzen" || clean.toLowerCase() === "blizzen esport") return BRAND;
  return `${clean} · ${BRAND}`;
}

export function siteOrigin() {
  const fromEnv = import.meta.env.VITE_SITE_ORIGIN;
  if (typeof fromEnv === "string" && fromEnv.startsWith("https://")) return fromEnv.replace(/\/$/, "");
  return import.meta.env.VITE_PREVIEW === "1"
    ? "https://thelarsofus90.github.io"
    : "https://blizzen-esport.de";
}

export function absoluteUrl(path: string) {
  const origin = siteOrigin();
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  if (path === "/" || path === "") return `${origin}${base}/`;
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${base}${suffix}`;
}

export function PageMeta({ title, path }: { title: string; path?: string }) {
  const { locale } = usePrefs();
  const full = documentTitle(title);
  const href = path ? absoluteUrl(path) : undefined;
  return (
    <>
      <title>{full}</title>
      <meta property="og:title" content={full} />
      <meta property="og:locale" content={locale === "de" ? "de_DE" : "en_US"} />
      <meta name="twitter:title" content={full} />
      {href ? <link rel="canonical" href={href} /> : null}
    </>
  );
}

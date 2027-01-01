import raw from "../../content/studio.json";
import { clip, httpsUrl, mediaPath } from "@/lib/safe";
import type { L10n } from "@/lib/prefs";

export type StudioProject = {
  id: string;
  href: "/studio/manga" | "/studio/waffenskins";
  cover?: string;
  title: L10n;
  blurb: L10n;
  status: L10n;
};

export type MangaEpisode = {
  id: string;
  number: number;
  title: string;
  releaseAt: string;
  xUrl: string;
  pages: string[];
};

export type StudioManga = {
  title: string;
  cover?: string;
  xUrl: string;
  episodes: MangaEpisode[];
};

function l10n(value: unknown, max: number): L10n {
  const rec = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return { de: clip(rec.de, max), en: clip(rec.en, max) };
}

function episodeId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const id = value.trim().toLowerCase();
  if (!/^ep0[1-9]$/.test(id)) return undefined;
  return id;
}

function releaseAt(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const rawValue = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(rawValue)) return undefined;
  const time = Date.parse(rawValue);
  if (Number.isNaN(time)) return undefined;
  return rawValue;
}

const profile = httpsUrl(raw.xProfile) ?? "https://x.com/TheLarsOfUs";

export const studioXProfile = profile;

export const studioProjects: StudioProject[] = (raw.projects ?? []).flatMap((item) => {
  if (!item || typeof item !== "object") return [];
  const rec = item as Record<string, unknown>;
  const id = typeof rec.id === "string" ? rec.id.trim().toLowerCase() : "";
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(id)) return [];
  if (rec.href !== "/studio/manga" && rec.href !== "/studio/waffenskins") return [];
  const title = l10n(rec.title, 80);
  if (!title.de || !title.en) return [];
  return [
    {
      id,
      href: rec.href,
      cover: mediaPath(rec.cover),
      title,
      blurb: l10n(rec.blurb, 180),
      status: l10n(rec.status, 40),
    },
  ];
});

const mangaRaw = (raw.manga && typeof raw.manga === "object" ? raw.manga : {}) as Record<string, unknown>;
const mangaEpisodes = Array.isArray(mangaRaw.episodes) ? mangaRaw.episodes : [];

export const studioManga: StudioManga = {
  title: clip(mangaRaw.title, 80) || "Manga",
  cover: mediaPath(mangaRaw.cover),
  xUrl: httpsUrl(mangaRaw.xUrl) ?? profile,
  episodes: mangaEpisodes.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const rec = item as Record<string, unknown>;
    const id = episodeId(rec.id);
    const when = releaseAt(rec.releaseAt);
    const number = typeof rec.number === "number" ? rec.number : Number(rec.number);
    if (!id || !when || !Number.isInteger(number) || number < 1 || number > 99) return [];
    const pages = Array.isArray(rec.pages)
      ? rec.pages.flatMap((page) => {
          const path = mediaPath(page);
          return path ? [path] : [];
        })
      : [];
    return [
      {
        id,
        number,
        title: clip(rec.title, 80) || id,
        releaseAt: when,
        xUrl: httpsUrl(rec.xUrl) ?? profile,
        pages,
      },
    ];
  }),
};

export function getEpisode(id: string) {
  return studioManga.episodes.find((episode) => episode.id === id);
}

export function episodeIsLive(episode: MangaEpisode, now: Date) {
  return now.getTime() >= Date.parse(episode.releaseAt);
}

export function formatRelease(releaseAtValue: string, locale: "de" | "en") {
  const date = new Date(releaseAtValue);
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Berlin",
    timeZoneName: "short",
  }).format(date);
}

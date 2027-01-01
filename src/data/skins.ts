import raw from "../../content/skins.json";
import { clip, httpsUrl, mediaPath } from "@/lib/safe";

export type SkinPoll = {
  id: string;
  date: string;
  winner: string;
  opponent: string;
  percent?: number;
  votes?: number;
  pollUrl: string;
  resultUrl?: string;
  image?: string;
};

function isoDate(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const date = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  const time = Date.parse(`${date}T12:00:00Z`);
  if (Number.isNaN(time)) return undefined;
  return date;
}

function whole(value: unknown, max: number): number | undefined {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 0 || number > max) return undefined;
  return number;
}

export const skinPolls: SkinPoll[] = (raw.polls ?? []).flatMap((item) => {
  if (!item || typeof item !== "object") return [];
  const rec = item as Record<string, unknown>;
  const id = typeof rec.id === "string" ? rec.id.trim().toLowerCase() : "";
  const date = isoDate(rec.date);
  const pollUrl = httpsUrl(rec.pollUrl);
  const winner = clip(rec.winner, 60);
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(id) || !date || !pollUrl || !winner) return [];
  return [
    {
      id,
      date,
      winner,
      opponent: clip(rec.opponent, 60),
      percent: whole(rec.percent, 100),
      votes: whole(rec.votes, 100000),
      pollUrl,
      resultUrl: httpsUrl(rec.resultUrl),
      image: mediaPath(rec.image),
    },
  ];
});

export function formatSkinDate(date: string, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

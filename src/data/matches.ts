import matchesJson from "../../content/matches.json";
import type { L10n } from "@/lib/prefs";
import { clip, httpsUrl, mediaPath, playerId } from "@/lib/safe";
import { titles } from "@/data/roster";

export type MatchStatus = "live" | "upcoming" | "past";

export type MatchKind = "match" | "event";

export type ClubMatch = {
  id: string;
  gameId: string;
  status: MatchStatus;
  kind: MatchKind;
  when: L10n;
  opponent: L10n;
  event: L10n;
  image?: string;
  note?: L10n;
  info?: L10n;
  more?: L10n;
  moreHref?: string;
  opponentHref?: string;
  casters?: { name: L10n; href: string }[];
  score?: { us: number; them: number };
  repeat?: "weekly";
  weekday?: number;
  time?: string;
  /** First Berlin calendar day (`YYYY-MM-DD`) on which the series is no longer upcoming. */
  until?: string;
};

function asL10n(value: unknown, max = 120): L10n | undefined {
  if (!value || typeof value !== "object") return undefined;
  const rec = value as { de?: unknown; en?: unknown };
  if (typeof rec.de !== "string" || typeof rec.en !== "string") return undefined;
  const de = clip(rec.de, max);
  const en = clip(rec.en, max);
  if (!de || !en) return undefined;
  return { de, en };
}

function asCasters(value: unknown): { name: L10n; href: string }[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const list: { name: L10n; href: string }[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object") continue;
    const rec = row as { name?: unknown; href?: unknown };
    const name = asL10n(rec.name);
    const href = httpsUrl(rec.href);
    if (!name || !href || seen.has(href)) continue;
    seen.add(href);
    list.push({ name, href });
    if (list.length >= 6) break;
  }
  return list;
}

function asDay(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const day = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return undefined;
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  const date = Number(day.slice(8, 10));
  const utc = new Date(Date.UTC(year, month - 1, date));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== date) return undefined;
  return day;
}

function asWhen(value: unknown): L10n | undefined {
  if (typeof value === "string") {
    const text = clip(value, 40);
    return text ? { de: text, en: text } : undefined;
  }
  const loc = asL10n(value);
  if (!loc) return undefined;
  return { de: clip(loc.de, 40), en: clip(loc.en, 40) };
}

function asMatch(raw: unknown): ClubMatch | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const rec = raw as Record<string, unknown>;
  const id = playerId(rec.id);
  const gameId = playerId(rec.game);
  const status = rec.status;
  if (!id || !gameId) return undefined;
  if (status !== "live" && status !== "upcoming" && status !== "past") return undefined;
  if (!titles.some((game) => game.id === gameId)) return undefined;
  const opponent = asL10n(rec.opponent);
  const event = asL10n(rec.event);
  const when = asWhen(rec.when);
  if (!opponent || !event || !when) return undefined;
  const kind: MatchKind = rec.kind === "event" ? "event" : "match";
  const image = mediaPath(rec.image);
  const note = asL10n(rec.note, 240);
  const info = asL10n(rec.info, 280);
  const more = asL10n(rec.more);
  const moreHref = httpsUrl(rec.moreHref);
  const opponentHref = httpsUrl(rec.opponentHref);
  const casters = asCasters(rec.casters);
  let repeat: ClubMatch["repeat"];
  let weekday: number | undefined;
  let time: string | undefined;
  if (rec.repeat === "weekly") {
    const day = typeof rec.weekday === "number" ? rec.weekday : Number(rec.weekday);
    const clock = typeof rec.time === "string" ? rec.time.trim() : "";
    if (Number.isInteger(day) && day >= 1 && day <= 7 && /^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) {
      repeat = "weekly";
      weekday = day;
      time = clock;
    }
  }
  const scoreRaw = rec.score;
  let score: ClubMatch["score"];
  if (scoreRaw && typeof scoreRaw === "object") {
    const pair = scoreRaw as { us?: unknown; them?: unknown };
    if (typeof pair.us === "number" && typeof pair.them === "number") {
      score = { us: pair.us, them: pair.them };
    }
  }
  const until = asDay(rec.until);
  return {
    id,
    gameId,
    status,
    kind,
    when,
    opponent,
    event,
    image,
    note,
    info,
    more,
    moreHref,
    opponentHref,
    casters: casters.length > 0 ? casters : undefined,
    score,
    repeat,
    weekday,
    time,
    until,
  };
}

export const matches: ClubMatch[] = Array.isArray(matchesJson)
  ? matchesJson.flatMap((row) => {
      const match = asMatch(row);
      return match ? [match] : [];
    })
  : [];

export function matchesByStatus(status: MatchStatus) {
  return matches.filter((match) => match.status === status);
}

export function matchesByGame(status: MatchStatus) {
  const rows = matchesByStatus(status);
  const byGame = new Map<string, ClubMatch[]>();
  for (const row of rows) {
    const list = byGame.get(row.gameId);
    if (list) list.push(row);
    else byGame.set(row.gameId, [row]);
  }
  const groups: { gameId: string; rows: ClubMatch[] }[] = [];
  const seen = new Set<string>();
  for (const game of titles) {
    const list = byGame.get(game.id);
    if (!list) continue;
    seen.add(game.id);
    groups.push({ gameId: game.id, rows: list });
  }
  for (const [gameId, list] of byGame) {
    if (seen.has(gameId)) continue;
    groups.push({ gameId, rows: list });
  }
  return groups;
}

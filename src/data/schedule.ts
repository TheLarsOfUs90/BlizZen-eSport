import { matches, type ClubMatch, type MatchStatus } from "@/data/matches";
import { titles } from "@/data/roster";
import type { Locale } from "@/lib/copy";

const TZ = "Europe/Berlin";

export type Slot = {
  match: ClubMatch;
  at?: Date;
  weekly: boolean;
};

const WEEKDAY: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

function parts(date: Date) {
  const bag: Record<string, string> = {};
  for (const part of new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  return bag;
}

function civilNow(now: Date) {
  const bag = parts(now);
  return {
    y: Number(bag.year),
    m: Number(bag.month),
    d: Number(bag.day),
    hh: Number(bag.hour),
    mm: Number(bag.minute),
    weekday: WEEKDAY[bag.weekday] ?? 1,
  };
}

function addDays(y: number, m: number, d: number, days: number) {
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return { y: utc.getUTCFullYear(), m: utc.getUTCMonth() + 1, d: utc.getUTCDate() };
}

function zonedToDate(y: number, m: number, d: number, hh: number, mm: number) {
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm);
  const bag = parts(new Date(utcGuess));
  const asUtc = Date.UTC(
    Number(bag.year),
    Number(bag.month) - 1,
    Number(bag.day),
    Number(bag.hour),
    Number(bag.minute),
    Number(bag.second),
  );
  return new Date(utcGuess - (asUtc - utcGuess));
}

export function occurrence(weekday: number, time: string, phase: "upcoming" | "past", now = new Date()) {
  const matched = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!matched || !Number.isInteger(weekday) || weekday < 1 || weekday > 7) return undefined;
  const hh = Number(matched[1]);
  const mm = Number(matched[2]);
  const today = civilNow(now);
  let ahead = (weekday - today.weekday + 7) % 7;
  const started = today.hh > hh || (today.hh === hh && today.mm >= mm);
  if (ahead === 0 && started) ahead = 7;
  if (phase === "past") ahead -= 7;
  const day = addDays(today.y, today.m, today.d, ahead);
  return zonedToDate(day.y, day.m, day.d, hh, mm);
}

export function formatSlot(at: Date, locale: Locale, time: string) {
  const date = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(at);
  return `${date} · ${time} CET`;
}

function slotFor(match: ClubMatch, phase: "upcoming" | "past", now: Date): Slot | undefined {
  if (match.repeat === "weekly" && match.weekday && match.time) {
    const at = occurrence(match.weekday, match.time, phase, now);
    return at ? { match, at, weekly: true } : undefined;
  }
  if (match.status === "live" && phase === "upcoming") return { match, at: now, weekly: false };
  if (match.status === phase) return { match, weekly: false };
  return undefined;
}

export function slotsFor(phase: Extract<MatchStatus, "upcoming" | "past">, now = new Date()) {
  const rows = matches.flatMap((match) => {
    const slot = slotFor(match, phase, now);
    return slot ? [slot] : [];
  });
  rows.sort((a, b) => {
    if (!a.at || !b.at) return 0;
    return phase === "past" ? b.at.getTime() - a.at.getTime() : a.at.getTime() - b.at.getTime();
  });
  return rows;
}

export function nextSlot(now = new Date()) {
  return slotsFor("upcoming", now)[0];
}

export function slotsByGame(phase: Extract<MatchStatus, "upcoming" | "past">, now = new Date()) {
  const byGame = new Map<string, Slot[]>();
  for (const row of slotsFor(phase, now)) {
    const list = byGame.get(row.match.gameId);
    if (list) list.push(row);
    else byGame.set(row.match.gameId, [row]);
  }
  const groups: { gameId: string; rows: Slot[] }[] = [];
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

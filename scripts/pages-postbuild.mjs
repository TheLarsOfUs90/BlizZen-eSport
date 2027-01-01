import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const dir = "dist/client";
const shellPath = join(dir, "_shell.html");
if (!existsSync(shellPath)) {
  console.error("pages-postbuild: missing", shellPath);
  process.exit(1);
}

const shell = readFileSync(shellPath, "utf8");
const copy = JSON.parse(readFileSync("content/copy.json", "utf8")).de;
const site = JSON.parse(readFileSync("content/site.json", "utf8"));
const team = JSON.parse(readFileSync("content/team.json", "utf8"));
const studio = JSON.parse(readFileSync("content/studio.json", "utf8"));

const origin = (process.env.VITE_SITE_ORIGIN || "https://blizzen-esport.de").replace(/\/$/, "");
const base = (process.env.GITHUB_PAGES_BASE || "/").replace(/\/$/, "");

function pageUrl(path) {
  if (path === "/") return `${origin}${base}/`;
  return `${origin}${base}${path}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

function titled(label) {
  const clean = String(label).replace(/\.+$/u, "").trim();
  if (!clean || clean.toLowerCase() === "blizzen" || clean.toLowerCase() === "blizzen esport") return "BlizZen eSport";
  return `${clean} · BlizZen eSport`;
}

function upsertMeta(html, attr, key, content) {
  const tag = `<meta ${attr}="${key}" content="${content}">`;
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*">`);
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `${tag}</head>`);
}

function stamp(html, label, path) {
  const full = escapeHtml(titled(label));
  const href = escapeHtml(pageUrl(path));
  let out = /<title>[\s\S]*?<\/title>/.test(html)
    ? html.replace(/<title>[\s\S]*?<\/title>/, `<title>${full}</title>`)
    : html.replace("</head>", `<title>${full}</title></head>`);
  out = upsertMeta(out, "property", "og:title", full);
  out = upsertMeta(out, "name", "twitter:title", full);
  const canonical = `<link rel="canonical" href="${href}">`;
  if (/<link rel="canonical" href="[^"]*">/.test(out)) {
    out = out.replace(/<link rel="canonical" href="[^"]*">/, canonical);
  } else {
    out = out.replace("</head>", `${canonical}</head>`);
  }
  return out;
}

function writePage(relHtml, label, path) {
  const target = join(dir, relHtml);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, stamp(shell, label, path));
}

const pages = [
  ["index.html", copy.home.h1, "/"],
  ["roster.html", copy.roster.title, "/roster"],
  ["roster/index.html", copy.roster.title, "/roster"],
  ["games.html", copy.games.title, "/games"],
  ["games/index.html", copy.games.title, "/games"],
  ["matches.html", copy.matches.title, "/matches"],
  ["achievements.html", copy.achievementsPage.title, "/achievements"],
  ["about.html", copy.about.title, "/about"],
  ["about/index.html", copy.about.title, "/about"],
  ["about/brand/index.html", copy.brand.title, "/about/brand"],
  ["about/partners/index.html", copy.partners.title, "/about/partners"],
  ["about/media/index.html", copy.media.title, "/about/media"],
  ["about/contact/index.html", copy.contact.title, "/about/contact"],
  ["legal.html", copy.legal.title, "/legal"],
  ["settings.html", copy.settings.title, "/settings"],
  ["studio.html", copy.studio.title, "/studio"],
  ["studio/index.html", copy.studio.title, "/studio"],
  ["studio/manga/index.html", copy.studio.mangaTitle, "/studio/manga"],
  ["studio/waffenskins/index.html", copy.studio.skinsTitle, "/studio/waffenskins"],
  ["404.html", copy.notFound.title, "/"],
];

for (const game of site.games ?? []) {
  if (!game?.id) continue;
  pages.push([`games/${game.id}/index.html`, game.name?.de || game.id, `/games/${game.id}`]);
}

for (const player of team) {
  if (!player?.id || !player?.ign) continue;
  pages.push([`roster/${player.id}/index.html`, player.ign, `/roster/${player.id}`]);
}

for (const episode of studio.manga?.episodes ?? []) {
  if (!episode?.id || !episode?.title) continue;
  const label = `${copy.studio.episode} ${episode.number}: ${episode.title}`;
  pages.push([`studio/manga/${episode.id}/index.html`, label, `/studio/manga/${episode.id}`]);
}

for (const [relHtml, label, path] of pages) writePage(relHtml, label, path);

const locs = [...new Set(pages.filter((page) => page[0] !== "404.html").map((page) => page[2]))];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...locs.map((path) => `  <url><loc>${escapeHtml(pageUrl(path))}</loc></url>`),
  "</urlset>",
  "",
].join("\n");
writeFileSync(join(dir, "sitemap.xml"), sitemap);

const robotsPath = join(dir, "robots.txt");
const robots = existsSync(robotsPath) ? readFileSync(robotsPath, "utf8") : "User-agent: *\nAllow: /\n";
const sitemapLine = `Sitemap: ${pageUrl("/sitemap.xml")}`;
const nextRobots = /^Sitemap:.*$/m.test(robots)
  ? robots.replace(/^Sitemap:.*$/m, sitemapLine)
  : `${robots.trimEnd()}\n\n${sitemapLine}\n`;
writeFileSync(robotsPath, nextRobots.endsWith("\n") ? nextRobots : `${nextRobots}\n`);

console.log(`pages-postbuild: wrote ${pages.length} route shells and sitemap.xml`);

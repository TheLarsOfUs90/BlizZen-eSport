import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageMeta } from "@/components/page-meta";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/external-link";
import { episodeIsLive, formatRelease, studioManga } from "@/data/studio";
import { asset } from "@/lib/asset";
import { useNow } from "@/lib/use-now";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/studio/manga/")({ component: MangaHubPage });

function MangaHubPage() {
  const { t, locale } = usePrefs();
  const now = useNow();

  return (
    <>
      <PageMeta title={t.studio.mangaTitle} path="/studio/manga" />
      <SiteShell>
        <section className="border-b border-edge">
          <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(280px,420px)] lg:px-10">
            <div>
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-mist uppercase hover:text-fog"
              >
                <ArrowLeft className="size-3.5" /> {t.studio.backStudio}
              </Link>
              <p className="kicker mt-6">{t.studio.mangaKicker}</p>
              <h1 className="display mt-3 text-5xl sm:text-7xl">{t.studio.mangaTitle}</h1>
              <p className="mt-4 max-w-xl text-mist">{t.studio.mangaDek}</p>
              <p className="mt-3 max-w-xl text-sm text-mist">{t.studio.disclaimer}</p>
              <div className="mt-6">
                <Button asChild>
                  <ExternalLink href={studioManga.xUrl}>{t.studio.onX}</ExternalLink>
                </Button>
              </div>
            </div>
            {studioManga.cover ? (
              <img
                src={asset(studioManga.cover)}
                alt={studioManga.title}
                className="aspect-square w-full bg-panel object-cover object-top"
              />
            ) : null}
          </div>
        </section>

        <section className="border-t border-edge">
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-16 lg:px-10">
            <p className="kicker">{t.studio.episodes}</p>
            <p className="mt-3 max-w-xl text-sm text-mist">{t.studio.releaseNote}</p>
            <ol className="mt-8 divide-y divide-edge border-y border-edge">
              {studioManga.episodes.map((episode) => {
                const live = now ? episodeIsLive(episode, now) : false;
                const readable = live && episode.pages.length > 0;
                return (
                  <li key={episode.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.18em] text-dim uppercase">
                        {t.studio.episode} {String(episode.number).padStart(2, "0")}
                      </p>
                      <h2 className="display mt-1 text-3xl sm:text-4xl">{episode.title}</h2>
                      <p className="mt-2 text-sm text-mist">
                        {live ? t.studio.available : `${t.studio.coming} ${formatRelease(episode.releaseAt, locale)}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {readable ? (
                        <Button asChild size="sm">
                          <Link to="/studio/manga/$episode" params={{ episode: episode.id }}>
                            {t.studio.read}
                          </Link>
                        </Button>
                      ) : (
                        <Button asChild size="sm" variant="quiet">
                          <Link to="/studio/manga/$episode" params={{ episode: episode.id }}>
                            {live ? t.studio.open : t.studio.locked}
                          </Link>
                        </Button>
                      )}
                      <Button asChild size="sm" variant="ghost">
                        <ExternalLink href={episode.xUrl}>{t.studio.onX}</ExternalLink>
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </SiteShell>
    </>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { MangaReader } from "@/components/manga-reader";
import { PageMeta } from "@/components/page-meta";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/external-link";
import { AppNotFound } from "@/lib/not-found";
import { episodeIsLive, formatRelease, getEpisode } from "@/data/studio";
import { useNow } from "@/lib/use-now";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/studio/manga/$episode")({
  component: EpisodePage,
  notFoundComponent: AppNotFound,
  beforeLoad: ({ params }) => {
    if (!getEpisode(params.episode)) throw notFound();
  },
});

function EpisodePage() {
  const { episode: episodeId } = Route.useParams();
  const { t, locale } = usePrefs();
  const now = useNow();
  const episode = getEpisode(episodeId);
  if (!episode) throw notFound();

  const live = now ? episodeIsLive(episode, now) : false;
  const readable = live && episode.pages.length > 0;
  const title = `${t.studio.episode} ${episode.number}: ${episode.title}`;

  return (
    <>
      <PageMeta title={title} path={`/studio/manga/${episode.id}`} />
      <SiteShell>
        <section className="border-b border-edge">
          <div className={readable ? "mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-10" : "mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-10"}>
            <div>
              <Link
                to="/studio/manga"
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-mist uppercase hover:text-fog"
              >
                <ArrowLeft className="size-3.5" /> {t.studio.backManga}
              </Link>
              <p className="kicker mt-5">
                {t.studio.episode} {String(episode.number).padStart(2, "0")}
              </p>
              <h1 className={readable ? "display mt-2 text-4xl sm:text-5xl" : "display mt-2 text-5xl sm:text-7xl"}>{episode.title}</h1>
              <p className="mt-3 text-sm text-mist">
                {live
                  ? t.studio.available
                  : `${t.studio.coming} ${formatRelease(episode.releaseAt, locale)}`}
              </p>
            </div>
            <Button asChild>
              <ExternalLink href={episode.xUrl}>{t.studio.onX}</ExternalLink>
            </Button>
          </div>
        </section>

        {readable ? (
          <MangaReader title={episode.title} pages={episode.pages} />
        ) : (
          <section className="mx-auto grid min-h-72 max-w-[1440px] place-items-center px-4 py-16 text-center sm:px-6 lg:px-10">
            <div>
              <p className="display text-4xl sm:text-5xl">{live ? t.studio.available : t.studio.locked}</p>
              <p className="mx-auto mt-4 max-w-md text-sm text-mist">
                {live ? t.studio.pagesPending : `${t.studio.coming} ${formatRelease(episode.releaseAt, locale)}. ${t.studio.releaseNote}`}
              </p>
            </div>
          </section>
        )}
      </SiteShell>
    </>
  );
}

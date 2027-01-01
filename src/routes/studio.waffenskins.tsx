import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { PageMeta } from "@/components/page-meta";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/external-link";
import { formatSkinDate, skinPolls } from "@/data/skins";
import { asset } from "@/lib/asset";
import { fillCols, fillSpan } from "@/lib/fill-grid";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/studio/waffenskins")({ component: SkinsPage });

function SkinsPage() {
  const { t, locale } = usePrefs();

  return (
    <>
      <PageMeta title={t.studio.skinsTitle} path="/studio/waffenskins" />
      <SiteShell>
        <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-mist uppercase hover:text-fog"
          >
            <ArrowLeft className="size-3.5" /> {t.studio.backStudio}
          </Link>
        </div>
        <PageHero kicker={t.studio.skinsKicker} title={t.studio.skinsTitle} dek={t.studio.skinsDek} />
        <p className="mx-auto max-w-[1440px] px-4 pb-8 text-sm text-mist sm:px-6 lg:px-10">{t.studio.skinsDisclaimer}</p>

        <section className="border-t border-edge">
          {skinPolls.length === 0 ? (
            <div className="mx-auto grid min-h-64 max-w-[1440px] place-items-center px-4 py-16 text-center">
              <p className="display text-4xl">{t.studio.skinsEmpty}</p>
            </div>
          ) : (
            <ul className={cn("grid gap-px bg-edge", fillCols(skinPolls.length))}>
              {skinPolls.map((poll, index) => (
                <li key={poll.id} className={cn("bg-void", fillSpan(index, skinPolls.length))}>
                  <article className="flex h-full flex-col">
                    <div className="relative aspect-[16/9] overflow-hidden bg-panel">
                      {poll.image ? (
                        <img
                          src={asset(poll.image)}
                          alt={poll.winner}
                          className="absolute inset-0 h-full w-full object-cover object-center"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center bg-panel-2 px-6 text-center">
                          <p className="kicker">{t.studio.skinsFriday}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <p className="kicker">
                        {t.studio.skinsFriday} · {formatSkinDate(poll.date, locale)}
                      </p>
                      <h2 className="display mt-2 text-3xl sm:text-4xl">{poll.winner}</h2>
                      <p className="mt-2 text-sm text-mist">
                        {poll.opponent ? `${t.studio.skinsVs} ${poll.opponent}` : t.studio.skinsWinner}
                        {poll.percent != null ? ` · ${poll.percent} %` : ""}
                        {poll.votes != null ? ` · ${poll.votes} ${t.studio.skinsVotes}` : ""}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Button asChild>
                          <ExternalLink href={poll.pollUrl}>{t.studio.skinsPoll}</ExternalLink>
                        </Button>
                        {poll.resultUrl ? (
                          <Button asChild variant="ghost">
                            <ExternalLink href={poll.resultUrl}>{t.studio.skinsResult}</ExternalLink>
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>
      </SiteShell>
    </>
  );
}

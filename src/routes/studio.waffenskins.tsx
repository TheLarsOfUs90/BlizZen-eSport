import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { PageMeta } from "@/components/page-meta";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/external-link";
import { studioXProfile } from "@/data/studio";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/studio/waffenskins")({ component: SkinsPage });

function SkinsPage() {
  const { t } = usePrefs();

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
        <section className="border-t border-edge">
          <div className="mx-auto grid min-h-64 max-w-[1440px] place-items-center px-4 py-16 text-center sm:px-6 lg:px-10">
            <div>
              <p className="display text-4xl sm:text-5xl">{t.studio.skinsEmpty}</p>
              <p className="mx-auto mt-4 max-w-md text-sm text-mist">{t.studio.skinsEmptyP}</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-dim">{t.studio.skinsDisclaimer}</p>
              <Button asChild className="mt-8">
                <ExternalLink href={studioXProfile}>{t.studio.onX}</ExternalLink>
              </Button>
            </div>
          </div>
        </section>
      </SiteShell>
    </>
  );
}

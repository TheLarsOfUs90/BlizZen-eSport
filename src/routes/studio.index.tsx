import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { PageMeta } from "@/components/page-meta";
import { SiteShell } from "@/components/site-shell";
import { studioProjects } from "@/data/studio";
import { asset } from "@/lib/asset";
import { usePrefs, tx } from "@/lib/prefs";

export const Route = createFileRoute("/studio/")({ component: StudioPage });

function StudioPage() {
  const { t, locale } = usePrefs();

  return (
    <>
      <PageMeta title={t.studio.title} path="/studio" />
      <SiteShell>
        <PageHero kicker={t.studio.kicker} title={t.studio.title} dek={t.studio.dek} />
        <section className="border-t border-edge">
          <ul className="mx-auto grid max-w-[1440px] gap-px bg-edge sm:grid-cols-2">
            {studioProjects.map((project) => (
              <li key={project.id} className="bg-void">
                <Link to={project.href} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-panel">
                    {project.cover ? (
                      <img
                        src={asset(project.cover)}
                        alt={tx(project.title, locale)}
                        className="absolute inset-0 h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-void via-void/35 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
                      <p className="kicker text-mist">{tx(project.status, locale)}</p>
                      <h2 className="display mt-1 text-3xl leading-none sm:text-5xl">{tx(project.title, locale)}</h2>
                      <p className="mt-3 max-w-md text-sm text-fog">{tx(project.blurb, locale)}</p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
            <li className="grid min-h-64 place-items-center bg-void p-8 text-center sm:min-h-0">
              <div>
                <p className="kicker">{t.studio.soon}</p>
                <h2 className="display mt-3 text-4xl sm:text-5xl">{t.studio.soonTitle}</h2>
                <p className="mx-auto mt-4 max-w-sm text-sm text-mist">{t.studio.soonP}</p>
              </div>
            </li>
          </ul>
        </section>
      </SiteShell>
    </>
  );
}

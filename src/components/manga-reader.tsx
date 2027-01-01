import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { asset } from "@/lib/asset";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

export function MangaReader({
  title,
  pages,
}: {
  title: string;
  pages: string[];
}) {
  const { t } = usePrefs();
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const last = pages.length - 1;
  const page = pages[index];

  useEffect(() => {
    setIndex(0);
    setZoomed(false);
  }, [pages]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        setIndex((value) => Math.min(last, value + 1));
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        setIndex((value) => Math.max(0, value - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  if (!page) return null;

  return (
    <div>
      <div className="md:hidden">
        <ol className="mx-auto flex max-w-3xl flex-col gap-4 px-3 py-6">
          {pages.map((src, pageIndex) => (
            <li key={src}>
              <img
                src={asset(src)}
                alt={`${title} — ${t.studio.page} ${pageIndex + 1}`}
                className="h-auto w-full bg-panel"
              />
            </li>
          ))}
        </ol>
      </div>

      <div className="hidden md:block">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center px-6 py-4">
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="quiet"
              disabled={index === 0}
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
            >
              <ChevronLeft className="size-4" />
              {t.studio.prev}
            </Button>
            <p className="font-mono text-[11px] tracking-[0.18em] text-mist uppercase">
              {t.studio.page} {index + 1} / {pages.length}
            </p>
            <div className="flex items-center gap-2">
              <p className="hidden font-mono text-[11px] tracking-[0.16em] text-dim uppercase lg:block">{t.studio.keys}</p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setZoomed((value) => !value)}
                aria-pressed={zoomed}
              >
                {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
                {zoomed ? t.studio.zoomOut : t.studio.zoomIn}
              </Button>
              <Button
                type="button"
                variant="quiet"
                disabled={index === last}
                onClick={() => setIndex((value) => Math.min(last, value + 1))}
              >
                {t.studio.next}
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
          <div
            className={cn(
              "mt-4 w-full overflow-auto bg-panel",
              zoomed ? "max-h-[calc(100dvh-22rem)]" : "",
            )}
          >
            <img
              src={asset(page)}
              alt={`${title} — ${t.studio.page} ${index + 1}`}
              className={cn(
                "mx-auto block h-auto shrink-0 bg-panel",
                zoomed ? "w-[160%] max-w-none" : "max-h-[calc(100dvh-24rem)] w-auto max-w-full object-contain",
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

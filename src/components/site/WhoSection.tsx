import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { siteLabels } from "@/lib/appearance";
import type { SiteProfile } from "@/lib/types";

export function WhoSection({
  site,
  compact = false,
}: {
  site: SiteProfile;
  compact?: boolean;
}) {
  const labels = siteLabels(site);
  const hasPortrait = Boolean(site.portrait_url);

  return (
    <section
      className={`mx-auto grid max-w-6xl items-center px-6 md:gap-20 md:px-12 lg:px-16 ${
        compact ? "gap-8 py-10 md:py-16" : "gap-12 py-16 md:py-28"
      } ${
        hasPortrait ? "md:grid-cols-[0.88fr_1.12fr]" : ""
      }`}
    >
      {hasPortrait ? (
        <figure className="mx-auto w-full max-w-[26rem]">
          <div
            className={`group relative aspect-[4/5] overflow-hidden bg-line ${
              compact ? "max-h-[42svh] md:max-h-[28rem]" : "max-h-[56svh] md:max-h-none"
            }`}
          >
            <Photo
              src={site.portrait_url}
              alt={site.full_name}
              className="slide-zoom absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
          <figcaption className="mt-3 text-[10px] uppercase tracking-[0.22em] text-stone">
            {labels.studio_detail}
          </figcaption>
        </figure>
      ) : null}

      <div className="max-w-lg">
        <p className="text-[11px] uppercase tracking-[0.22em] text-stone">{labels.who}</p>

        <h2 className="mt-4 font-serif text-[clamp(2.8rem,5vw,4.2rem)] font-light leading-[1.02] tracking-tight text-ink">
          {site.full_name}
        </h2>

        <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-stone">
          {[site.profession, site.studio_name].filter(Boolean).join(" · ")}
        </p>

        {site.bio ? (
          <p className="mt-7 text-sm font-light leading-[1.85] text-stone">{site.bio}</p>
        ) : null}

        {!compact && site.philosophy ? (
          <p className="mt-5 text-sm font-light leading-[1.85] text-stone">{site.philosophy}</p>
        ) : null}

        <div className={`flex flex-wrap items-center gap-3 ${site.bio ? "mt-9" : "mt-6"}`}>
          {compact ? (
            <Link
              href="/estudio"
              className="inline-flex min-h-11 items-center gap-3 border border-ink/70 px-6 py-3 text-[10px] uppercase tracking-[0.22em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
            >
              <span>{labels.know_more}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          ) : (
            <Link
              href="/proyectos"
              className="inline-flex min-h-11 items-center gap-3 border border-ink/70 px-6 py-3 text-[10px] uppercase tracking-[0.22em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
            >
              <span>{labels.see_works}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
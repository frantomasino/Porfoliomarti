"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { contactIntro, siteLabels } from "@/lib/appearance";
import type { SiteProfile } from "@/lib/types";
import { formatPhoneDisplay, instagramLabel, mailtoUrl, whatsappUrl } from "@/lib/utils";
import type { CSSProperties } from "react";

export function Footer({
  site,
  palette,
  hideCta = false,
}: {
  site: SiteProfile;
  palette?: CSSProperties;
  hideCta?: boolean;
}) {
  const pathname = usePathname();
  const isContactRoute = pathname === "/contacto" || pathname?.startsWith("/contacto/");
  const isProjectDetailRoute = Boolean(pathname?.startsWith("/proyectos/") && pathname !== "/proyectos");
  const shouldHideCta = hideCta || Boolean(isContactRoute) || isProjectDetailRoute;

  const labels = siteLabels(site);
  const intro = contactIntro(labels);
  const waHref = site.phone ? whatsappUrl(site.phone) : "";

  return (
    <footer
      className="border-t border-line bg-paper pb-[max(5.5rem,env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]"
      style={{ viewTransitionName: "site-footer", ...palette }}
    >
      <div className="mx-auto max-w-7xl px-6 md:px-12 lg:px-16">
        {!shouldHideCta ? (
          <div className="flex flex-col items-start justify-between gap-6 border-b border-line py-12 md:flex-row md:items-center md:py-14">
            <p className="max-w-xl text-sm leading-relaxed text-stone">{intro}</p>
            <Link
              href="/contacto"
              className="inline-flex min-h-11 shrink-0 items-center gap-2.5 border border-ink/25 bg-ivory px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink hover:bg-paper"
            >
              <span>{labels.conversemos || "Conversemos"}</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        ) : null}

        <div className="flex flex-col items-center py-14 text-center md:py-20">
          {site.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.logo_url}
              alt={site.studio_name || site.full_name}
              className="h-11 w-auto max-w-[14rem] object-contain"
            />
          ) : (
            <p className="font-serif text-[2.4rem] font-light leading-none tracking-tight text-ink md:text-[3.4rem]">
              {site.studio_name || site.full_name}
            </p>
          )}

          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-stone">
            {[site.full_name, site.profession].filter(Boolean).join(" · ")}
          </p>

          {!shouldHideCta ? (
            <p className="mt-6 text-xs text-stone">
              ¿Tenés un proyecto en mente?{" "}
              <Link
                href="/contacto"
                className="border-b border-ink/30 pb-0.5 text-ink transition-colors hover:border-ink"
              >
                {labels.conversemos || "Hablemos"} ↗
              </Link>
            </p>
          ) : null}

          <nav
            aria-label="Navegación del pie"
            className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[11px] uppercase tracking-[0.22em] text-stone"
          >
            <Link href="/proyectos" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
              {labels.nav_projects}
            </Link>
            <Link href="/estudio" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
              {labels.nav_about}
            </Link>
            <Link href="/contacto" className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
              {labels.nav_contact}
            </Link>
          </nav>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs text-stone">
            {site.location ? (
              <span className="inline-flex min-h-11 items-center">{site.location}</span>
            ) : null}
            {site.email ? (
              <a
                className="inline-flex min-h-11 items-center border-b border-ink/20 pb-0.5 transition-colors hover:border-ink hover:text-ink"
                href={mailtoUrl(site.email)}
              >
                {site.email.trim()} ↗
              </a>
            ) : null}
            {site.phone ? (
              <a
                className="inline-flex min-h-11 items-center border-b border-ink/20 pb-0.5 tabular-nums transition-colors hover:border-ink hover:text-ink"
                href={waHref || undefined}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp · {formatPhoneDisplay(site.phone)} ↗
              </a>
            ) : null}
            {site.instagram ? (
              <a
                className="inline-flex min-h-11 items-center border-b border-ink/20 pb-0.5 transition-colors hover:border-ink hover:text-ink"
                href={site.instagram}
                target="_blank"
                rel="noreferrer"
              >
                Instagram · {instagramLabel(site.instagram)} ↗
              </a>
            ) : null}
            {site.linkedin ? (
              <a
                className="inline-flex min-h-11 items-center border-b border-ink/20 pb-0.5 transition-colors hover:border-ink hover:text-ink"
                href={site.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl border-t border-line px-6 py-5 text-center text-[10px] uppercase tracking-[0.2em] text-stone md:px-12 md:text-[11px] lg:px-16">
        <span className="min-w-0 break-words">
          © {new Date().getFullYear()} {site.studio_name || site.full_name}
        </span>
      </div>
    </footer>
  );
}
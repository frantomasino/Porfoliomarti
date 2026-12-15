"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { MediaArrow, SlideIndex, useSwipe } from "@/components/site/MediaArrow";
import { MediaBlock } from "@/components/site/MediaBlock";
import { Photo } from "@/components/site/Photo";
import { isFileVideo, videoEmbedUrl } from "@/lib/media";
import type { Project, ProjectImage } from "@/lib/types";
import { cx, statusLabel } from "@/lib/utils";

const AUTOPLAY_MS = 4500;

type Slide = { key: string; image?: ProjectImage; cover?: string };

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isVideoSlide(slide?: Slide) {
  const item = slide?.image;
  if (!item) return false;
  return item.kind === "video" || Boolean(videoEmbedUrl(item.url)) || isFileVideo(item.url);
}

export function ProjectViewer({
  project,
  prev,
  next,
}: {
  project: Project;
  prev?: Project;
  next?: Project;
}) {
  const slides = useMemo(() => {
    const list: Slide[] = [];
    if (project.cover_url) list.push({ key: "cover", cover: project.cover_url });
    for (const item of project.images ?? []) {
      if (item.url && item.url !== project.cover_url) list.push({ key: item.id, image: item });
    }
    return list;
  }, [project]);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const total = Math.max(slides.length, 1);
  const current = slides[index];

  function go(step: number) {
    if (slides.length < 2) return;
    setIndex((value) => (value + step + slides.length) % slides.length);
  }

  const swipe = useSwipe(go);

  const hasVideo = slides.some(isVideoSlide);
  const running =
    slides.length > 1 && !reducedMotion && !userPaused && !hovering && !isVideoSlide(current);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const upcoming = slides[(index + 1) % slides.length];
    const url = upcoming.image?.url ?? upcoming.cover;
    if (url && !isVideoSlide(upcoming)) new Image().src = url;
  }, [index, slides]);

  const metaItems = [
    project.year ? { label: "Año", value: String(project.year) } : null,
    statusLabel(project.status) ? { label: "Estado", value: statusLabel(project.status) } : null,
    project.location ? { label: "Ubicación", value: project.location } : null,
    project.area ? { label: "Superficie", value: project.area } : null,
    project.client ? { label: "Cliente", value: project.client } : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  return (
    <section className="bg-paper pt-4 pb-12 md:pt-14 md:pb-24">
      <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 sm:px-6 md:px-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:px-16">
        {/* Columna izquierda (arriba en mobile): Galería */}
        <div
          className={cx(
            "relative flex w-full touch-pan-y items-center justify-center bg-paper",
            slides.length > 1 && !hasVideo && "lg:min-h-[68svh]",
          )}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovering(true);
          }}
          onPointerLeave={() => setHovering(false)}
          {...swipe}
        >
          <div className="relative mx-auto w-full">
            {current?.image ? (
              <MediaBlock item={current.image} alt={project.title} layout="natural" />
            ) : current?.cover ? (
              <Photo
                src={current.cover}
                alt={project.title}
                priority
                className="mx-auto block max-h-[54svh] w-full object-contain sm:max-h-[62svh] md:max-h-[72svh]"
              />
            ) : (
              <div className="aspect-[4/3] w-full bg-ivory" />
            )}

            {slides.length > 1 ? (
              <>
                <MediaArrow always side="left" label="Foto anterior" onClick={() => go(-1)} />
                <MediaArrow always side="right" label="Foto siguiente" onClick={() => go(1)} />
                <SlideIndex index={index} total={total} />
                {!reducedMotion ? (
                  <button
                    type="button"
                    aria-label={userPaused ? "Reanudar recorrido" : "Pausar recorrido"}
                    className="absolute bottom-1.5 right-1.5 z-20 flex h-11 w-11 touch-manipulation items-center justify-center md:bottom-2.5 md:right-2.5"
                    onClick={() => setUserPaused((value) => !value)}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/45 text-ivory backdrop-blur-[4px] transition-colors hover:bg-ink/70 md:h-9 md:w-9">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        {userPaused ? (
                          <path d="M7 4.5v15l12-7.5z" />
                        ) : (
                          <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />
                        )}
                      </svg>
                    </span>
                  </button>
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        {/* Columna derecha (debajo en mobile): Ficha de obra */}
        <div className="flex flex-col justify-center lg:max-w-md">
          <p className="text-[10px] uppercase tracking-[0.22em] text-bronze sm:text-[11px] sm:tracking-[0.24em]">
            {[project.location, project.category].filter(Boolean).join(" · ")}
          </p>

          <h1 className="mt-2.5 font-serif text-[clamp(2.15rem,8vw,3.8rem)] font-light leading-[1.06] tracking-tight text-ink sm:mt-4">
            {project.title}
          </h1>

          {project.excerpt ? (
            <p className="mt-4 text-sm font-light leading-[1.8] text-stone sm:mt-6 sm:leading-[1.9]">
              {project.excerpt}
            </p>
          ) : null}

          {metaItems.length > 0 ? (
            <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-ink/15 py-4 sm:mt-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-5 sm:py-5">
              {metaItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-[10px] uppercase tracking-[0.2em] text-stone">{item.label}</dt>
                  <dd className="mt-1 font-serif text-[0.98rem] text-ink sm:mt-1.5 sm:text-base">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-6 flex items-center justify-between gap-4 sm:mt-8 sm:gap-6">
            <Link
              href="/contacto"
              className="inline-flex min-h-11 items-center gap-2.5 border-b border-ink/40 pb-1 text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink sm:gap-3 sm:pb-1.5 sm:tracking-[0.22em]"
            >
              <span>Conversemos</span>
              <span aria-hidden="true">↗</span>
            </Link>

            {prev || next ? (
              <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.18em] text-stone sm:gap-5 sm:tracking-[0.2em]">
                {prev ? (
                  <Link
                    href={`/proyectos/${prev.slug}`}
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    ← Obra
                  </Link>
                ) : null}
                {next ? (
                  <Link
                    href={`/proyectos/${next.slug}`}
                    className="inline-flex min-h-11 items-center hover:text-ink"
                  >
                    Obra →
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
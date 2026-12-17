"use client";

import { useMemo, useState } from "react";
import { EmptyFrame } from "@/components/site/EmptyFrame";
import { ProjectCard } from "@/components/site/ProjectCard";
import type { Project } from "@/lib/types";
import { cx } from "@/lib/utils";

export function WorksGrid({ projects, viewLabel }: { projects: Project[]; viewLabel?: string }) {
  return (
    <div
      className={
        projects.length === 1
          ? "max-w-3xl"
          : "grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 md:gap-x-16 md:gap-y-24 lg:gap-x-20 lg:gap-y-28"
      }
    >
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} index={index} viewLabel={viewLabel} />
      ))}
    </div>
  );
}

export function ProjectArchive({ projects, viewLabel }: { projects: Project[]; viewLabel?: string }) {
  const categories = useMemo(
    () => ["Todas", ...Array.from(new Set(projects.map((project) => project.category)))],
    [projects],
  );
  const [active, setActive] = useState("Todas");
  const visible =
    active === "Todas" ? projects : projects.filter((project) => project.category === active);
  const showFilters = projects.length > 0 && categories.length > 2;

  return (
    <>
      {showFilters ? (
        <div className="mt-12 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={cx(
                "min-h-11 border px-4 text-[11px] uppercase tracking-[0.2em] transition-colors",
                active === category ? "border-ink bg-ink text-ivory" : "border-line text-stone hover:border-ink",
              )}
            >
              {category}
            </button>
          ))}
        </div>
      ) : null}
      {projects.length ? (
        <div className="mt-16 md:mt-20">
          <WorksGrid projects={visible} viewLabel={viewLabel} />
        </div>
      ) : (
        <EmptyFrame kicker="Archivo" title="El archivo se actualiza con cada encargo." />
      )}
    </>
  );
}

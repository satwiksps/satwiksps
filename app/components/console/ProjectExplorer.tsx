"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProjectData } from "../../types/Project.types";

type Project = Pick<ProjectData, "slug" | "heading" | "subheading" | "summary" | "image" | "alt" | "results">;

// Wide screens with a mouse get a list beside a live preview. Everything else gets full cards.
const coverSizes = "(hover: hover) and (min-width: 960px) 92px, (min-width: 640px) 46vw, 94vw";

export default function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [previewed, setPreviewed] = useState(projects[0].slug);

  return (
    <div className="project-explorer">
      <ul className="project-list">
        {projects.map(({ slug, heading, subheading, summary, image, alt }) => (
          <li key={slug}>
            <Link
              href={`/project/${slug}`}
              className="project-row"
              data-previewed={slug === previewed}
              onPointerEnter={() => setPreviewed(slug)}
              onFocus={() => setPreviewed(slug)}
            >
              <div className="project-cover">
                <Image src={image} alt={alt} fill quality={85} sizes={coverSizes} className="object-cover" />
              </div>
              <div className="project-row-text">
                <h3 className="item-title">{heading}</h3>
                <span className="item-meta">{subheading}</span>
                <span className="project-summary">{summary}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="project-previews" aria-hidden="true">
        {projects.map(({ slug, heading, summary, image, results }) => (
          <Link
            key={slug}
            href={`/project/${slug}`}
            tabIndex={-1}
            className="project-preview"
            data-previewed={slug === previewed}
          >
            <Image src={image} alt="" quality={85} sizes="(min-width: 960px) 700px, 1px" />
            <span className="project-preview-text">
              <span className="project-preview-title">{heading}</span>
              <span>{summary}</span>
              <span className="project-preview-results">
                {results.map(({ value, label }) => (
                  <span key={label}><b>{value}</b>{label}</span>
                ))}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

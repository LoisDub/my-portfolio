"use client";

import { useRef } from "react";
import { ArrowUpRight, Github, X } from "lucide-react";
import type { Project } from "../content";
import ProjectPreview from "./ProjectPreview";

type ProjectCardProps = {
  project: Project;
  hidden: boolean;
  open: boolean;
  previewsPaused: boolean;
  onOpenChange: (project: string | null) => void;
};

export default function ProjectCard({
  project,
  hidden,
  open,
  previewsPaused,
  onOpenChange,
}: ProjectCardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <article className={`project-card project-${project.id}`} hidden={hidden}>
      <div className="project-surface" data-tilt>
        <ProjectPreview
          media={project.media[0]}
          preview={project.id}
          paused={previewsPaused || hidden}
        />
        <div className="project-information">
          <p className="project-label">
            <span>{project.number}</span> / {project.label}
          </p>
          <h3 className="project-title">
            <button
              ref={trigger}
              type="button"
              className="project-open"
              aria-label={`View details: ${project.title}`}
              aria-haspopup="dialog"
              aria-controls={`${project.id}-dialog`}
              onClick={() => {
                dialog.current?.showModal();
                onOpenChange(project.id);
              }}
            >
              {project.title}
              <span className="project-arrow" aria-hidden="true">
                <ArrowUpRight size={21} />
              </span>
            </button>
          </h3>
          <p className="project-description">{project.description}</p>
          <div className="project-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        id={`${project.id}-dialog`}
        className="project-dialog"
        aria-labelledby={`${project.id}-title`}
        data-lenis-prevent
        onClose={() => {
          onOpenChange(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="dialog-content">
          <div className="dialog-header">
            <span className="eyebrow">{project.label}</span>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close project details"
              onClick={() => dialog.current?.close()}
              autoFocus
            >
              <X size={20} />
            </button>
          </div>
          {open && (
            <div className="project-media-gallery">
              {project.media.map((media, index) => (
                <figure key={media.src}>
                  <ProjectPreview
                    media={media}
                    preview={index === 0 ? project.id : `${project.id}-alternate`}
                    interactive
                  />
                  {project.media.length > 1 && (
                    <figcaption>{media.alt}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
          <div className="dialog-copy">
            <h2 id={`${project.id}-title`}>{project.title}</h2>
            <div className="project-tags">
              {project.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <p className="dialog-overview">{project.overview}</p>
            {project.details.map((detail) => (
              <div className="project-detail" key={detail.title}>
                <h3>{detail.title}</h3>
                <p>{detail.description}</p>
              </div>
            ))}
            {project.repo && (
              <a
                className="button button-primary"
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={17} /> Explore the source{" "}
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </article>
  );
}

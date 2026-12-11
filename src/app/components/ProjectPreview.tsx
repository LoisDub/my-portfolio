"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ProjectMedia } from "../content";
import { useMotion } from "./Motion";

type ProjectPreviewProps = {
  media: ProjectMedia;
  preview: string;
  interactive?: boolean;
  paused?: boolean;
};

export default function ProjectPreview({
  media,
  preview,
  interactive = false,
  paused = false,
}: ProjectPreviewProps) {
  const { enabled } = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [playImage, setPlayImage] = useState<boolean | null>(null);
  const poster = `/previews/${preview}.webp`;
  const previewPlaying = !interactive && enabled && !paused;
  const imagePlaying = playImage ?? enabled;

  useEffect(() => {
    const element = video.current;
    if (!element || !previewPlaying) return;

    let visible = false;
    const updatePlayback = () => {
      if (visible && !document.hidden) {
        // The still frame stays available if autoplay is blocked.
        void element.play().catch(() => {});
      } else {
        element.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      updatePlayback();
    }, { threshold: 0.25 });

    observer.observe(element);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
      element.pause();
    };
  }, [previewPlaying]);

  if (interactive) {
    return (
      <div className="project-visual gallery-visual">
        <div className="project-media-frame">
          {media.type === "video" ? (
            <video
              className="project-media-asset"
              src={media.src}
              poster={poster}
              aria-label={media.alt}
              controls
              muted
              playsInline
              preload="metadata"
            />
          ) : (
            <>
              <Image
                className="project-media-asset"
                src={imagePlaying ? media.src : poster}
                alt={media.alt}
                fill
                unoptimized
                sizes="(max-width: 760px) 92vw, 760px"
              />
              <button
                className="media-toggle"
                type="button"
                aria-label={imagePlaying ? "Pause project demo" : "Play project demo"}
                title={imagePlaying ? "Pause project demo" : "Play project demo"}
                onClick={() => setPlayImage(!imagePlaying)}
              >
                {imagePlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="project-visual card-visual">
      <div className="project-media-frame" data-media-reveal>
        <Image
          className="project-media-asset"
          src={poster}
          alt={media.alt}
          fill
          unoptimized
          sizes="(max-width: 700px) 92vw, 55vw"
        />
        {enabled && (
          <video
            ref={video}
            className="project-media-asset card-demo"
            src={`/previews/${preview}.mp4`}
            poster={poster}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}

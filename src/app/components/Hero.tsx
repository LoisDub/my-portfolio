import Image from "next/image";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Github,
} from "lucide-react";
import { profile } from "../content";
import { MotionToggle } from "./Motion";

const stack = [
  ["TypeScript", "TS"],
  ["React", "✳"],
  ["Next.js", "N↗"],
  ["Node.js", "⬡"],
  ["PostgreSQL", "▤"],
  ["Docker", "▦"],
];

export default function Hero() {
  return (
    <section id="home" className="hero section-shell" tabIndex={-1}>
      <div className="hero-topline">
        <span className="eyebrow">
          INDEPENDENT THINKING. INTENTIONAL BUILDING.
        </span>
        <span className="availability">
          <i /> AVAILABLE FOR OPPORTUNITIES
        </span>
      </div>
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-intro" data-hero-fade>
            Hi, I’m {profile.name} <span className="intro-line" />
          </p>
          <h1>
            <span className="hero-line"><span data-intro>Thoughtful code.</span></span>{" "}
            <span className="hero-line"><span data-intro>Meaningful</span></span>{" "}
            <span className="hero-line heading-muted"><span data-intro>experiences.</span></span>
          </h1>
          <p className="hero-description" data-hero-fade>
            A full-stack developer turning complex problems into
            <br className="desktop-break" /> intuitive experiences. From the
            first pixel to the last API.
          </p>
          <div className="hero-actions" data-hero-fade>
            <a className="button button-primary" href="#work" data-magnetic>
              Explore my work <ArrowDownRight size={18} />
            </a>
            <a
              className="hero-github"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
            >
              <Github size={18} /> GitHub <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-frame" data-portrait-frame>
            <Image
              src="/profile/730640427_2416642762164176_2218318876449714497_n.jpg"
              alt={`Portrait of ${profile.name}`}
              fill
              priority
              sizes="(max-width: 640px) 92vw, (max-width: 1000px) 37vw, 420px"
              className="hero-portrait-image"
            />
          </div>
        </div>
      </div>
      <div className="hero-bottom">
        <p>GOOD EXPERIENCES START WITH A SOLID FOUNDATION</p>
        <a href="#work" aria-label="Scroll to selected work" data-magnetic>
          <ArrowDown size={16} />
        </a>
      </div>
      <div className="stack-strip">
        <div className="stack-window">
          <div className="stack-track">
            {[false, true].map((duplicate) => (
              <ul
                className={`stack-items${duplicate ? " stack-duplicate" : ""}`}
                key={String(duplicate)}
                aria-label={duplicate ? undefined : "Core technologies"}
                aria-hidden={duplicate || undefined}
              >
                {stack.map(([technology, symbol]) => (
                  <li key={technology}>
                    <span className="stack-symbol" aria-hidden="true">{symbol}</span>
                    {technology}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <MotionToggle />
      </div>
    </section>
  );
}

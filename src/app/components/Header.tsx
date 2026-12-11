"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "../content";

const links = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let current = "";

    function update() {
      frame = 0;
      const { scrollHeight, clientHeight } = document.documentElement;
      const limit = Math.max(1, scrollHeight - clientHeight);
      const fraction = Math.min(1, Math.max(0, window.scrollY / limit));
      let sectionId = "";
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= clientHeight * 0.35) {
          sectionId = section.id;
        }
      }
      if (fraction >= 0.999) sectionId = "contact";
      if (sectionId !== current) {
        current = sectionId;
        setActive(current);
      }
      progress.current?.style.setProperty("--scroll-progress", String(fraction));
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="header-inner section-shell">
        <a
          href="#home"
          className="wordmark"
          aria-label={`${profile.name}, home`}
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark" aria-hidden="true">
            l<span>.</span>
          </span>
          {profile.name}
          <span className="wordmark-label">/ PORTFOLIO</span>
        </a>
        <button
          ref={menuButton}
          type="button"
          className="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav
          id="main-navigation"
          className={`main-navigation ${open ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <div className="nav-links">
            {links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
                <span className="nav-dot" aria-hidden="true" />
              </a>
            ))}
          </div>
          <a className="header-contact" href={`mailto:${profile.email}`} data-magnetic>
            Let’s talk <ArrowUpRight size={15} />
          </a>
        </nav>
      </div>
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}

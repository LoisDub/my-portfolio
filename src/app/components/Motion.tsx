"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Lenis from "lenis";
import { Pause, Play } from "lucide-react";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const motionPreference = () => window.matchMedia(reducedMotion).matches;
const serverMotionPreference = () => true;

function subscribeToMotionPreference(update: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const MotionContext = createContext({
  enabled: false,
  reduced: true,
  toggle: () => {},
});

export function useMotion() {
  return useContext(MotionContext);
}

function trackPointer(root: HTMLElement) {
  const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  let active: HTMLElement | null = null;
  let frame = 0;

  function reset() {
    cancelAnimationFrame(frame);
    active?.removeAttribute("data-pointer");
    active = null;
  }

  function move(event: PointerEvent) {
    if (!finePointer.matches || event.pointerType === "touch") return;
    const target = (event.target as Element).closest<HTMLElement>(
      "[data-tilt], [data-magnetic]",
    );
    if (target !== active) reset();
    if (!target) return;

    active = target;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const tilt = target.hasAttribute("data-tilt");
      const bounds = (tilt ? target.parentElement ?? target : target).getBoundingClientRect();
      const x = gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width);
      const y = gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height);

      if (tilt) {
        target.style.setProperty("--light-x", `${x * 100}%`);
        target.style.setProperty("--light-y", `${y * 100}%`);
        target.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
        target.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
      } else {
        target.style.setProperty("--magnet-x", `${(x - 0.5) * 9}px`);
        target.style.setProperty("--magnet-y", `${(y - 0.5) * 7}px`);
      }
      target.setAttribute("data-pointer", "");
    });
  }

  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", reset);
  finePointer.addEventListener("change", reset);
  window.addEventListener("blur", reset);

  return () => {
    reset();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", reset);
    finePointer.removeEventListener("change", reset);
    window.removeEventListener("blur", reset);
  };
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const playedIntro = useRef(false);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeToMotionPreference,
    motionPreference,
    serverMotionPreference,
  );
  const enabled = !reduced && !paused;

  useEffect(() => {
    const element = root.current;
    if (!enabled || !element) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.12, syncTouch: false });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    const stopPointer = trackPointer(element);

    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = (event.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]:not(.skip-link)',
      );
      const hash = link?.hash;
      const section = hash && document.getElementById(hash.slice(1));
      if (!section) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      section.focus({ preventScroll: true });
      // A filter change can resize the page before Lenis updates its scroll limit.
      lenis.resize();
      lenis.scrollTo(section, { duration: 1.05, lerp: 0 });
    }

    function followHistory() {
      // Cancel any in-flight easing before the browser restores its position.
      lenis.stop();
      lenis.start();
    }

    element.addEventListener("click", navigate);
    window.addEventListener("popstate", followHistory);

    const animations = gsap.context(() => {
      if (!playedIntro.current && window.scrollY < 80) {
        gsap.timeline({ defaults: { ease: "power3.out", duration: 0.8 } })
          .from("[data-intro]", { yPercent: 108, stagger: 0.085 }, 0)
          .from("[data-hero-fade]", { opacity: 0, y: 12, stagger: 0.08 }, 0.18)
          .from(
            "[data-portrait-frame]",
            { clipPath: "inset(10% 0% 100% 0% round 13px)", duration: 1 },
            0.05,
          );
      }
      playedIntro.current = true;

      gsap.utils.toArray<HTMLElement>("[data-reveal]", element).forEach((item) => {
        gsap.from(item, {
          y: 24,
          opacity: 0.28,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: item, start: "top 91%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-media-reveal]", element).forEach((item) => {
        gsap.fromTo(item, {
          clipPath: "inset(8% 5% 8% 5% round 9px)",
          opacity: 0.66,
        }, {
          clipPath: "inset(0% 0% 0% 0% round 9px)",
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: item,
            start: "top 97%",
            end: "top 70%",
            scrub: 0.35,
          },
        });
      });
    }, element);

    let refreshFrame = 0;
    const sizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    sizeObserver.observe(element);

    return () => {
      cancelAnimationFrame(refreshFrame);
      sizeObserver.disconnect();
      element.removeEventListener("click", navigate);
      window.removeEventListener("popstate", followHistory);
      stopPointer();
      animations.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [enabled]);

  return (
    <MotionContext.Provider value={{ enabled, reduced, toggle: () => setPaused((value) => !value) }}>
      <div className="portfolio" data-motion={enabled ? "on" : "off"} ref={root}>
        {children}
      </div>
    </MotionContext.Provider>
  );
}

export function MotionToggle() {
  const { enabled, reduced, toggle } = useMotion();
  const label = enabled ? "Pause animations" : "Resume animations";

  return (
    <button
      className="motion-toggle"
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      hidden={reduced}
    >
      {enabled ? <Pause size={15} /> : <Play size={15} />}
    </button>
  );
}

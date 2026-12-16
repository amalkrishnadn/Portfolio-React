import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Hero from "./Hero";

gsap.registerPlugin(ScrollTrigger);

const About = lazy(() => import("./About"));
const Skills = lazy(() => import("./Skills"));
const Projects = lazy(() => import("./Projects"));
const Contact = lazy(() => import("./Contact"));

const SECTIONS = [
  { id: "hero", label: "01 · Hero" },
  { id: "about", label: "02 · About" },
  { id: "skills", label: "03 · Skills" },
  { id: "projects", label: "04 · Projects" },
  { id: "contact", label: "05 · Contact" },
];

const HomePage = () => {
  const [activeSection, setActiveSection] = useState("hero");
  const progressBarRef = useRef(null);

  useEffect(() => {
    const updateProgress = () => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    const observeSections = () => {
      const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
      if (!elements.length || typeof IntersectionObserver === "undefined") return () => {};

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible[0]?.target?.id) {
            setActiveSection(visible[0].target.id);
          }
        },
        { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
      );

      elements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    };

    let disconnectObserver = observeSections();
    const handleRefresh = () => {
      disconnectObserver();
      disconnectObserver = observeSections();
      ScrollTrigger.refresh();
    };

    const timer = window.setTimeout(handleRefresh, 350);
    window.addEventListener("load", handleRefresh);
    document.fonts?.ready?.then(handleRefresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", handleRefresh);
      disconnectObserver();
    };
  }, []);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="home-experience">
      <div ref={progressBarRef} className="scroll-progress-bar" aria-hidden="true" />

      <aside className="section-rail" aria-label="Section progress navigation">
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={`section-rail-dot ${activeSection === sec.id ? "is-active" : ""}`}
            onClick={() => scrollToSection(sec.id)}
            aria-label={`Jump to ${sec.label}`}
          >
            <span className="section-rail-tooltip">{sec.label}</span>
          </button>
        ))}
      </aside>

      <Hero showScrollCue />

      <Suspense fallback={<section id="about" style={{ minHeight: "760px" }} aria-hidden="true" />}>
        <About />
      </Suspense>

      <Suspense fallback={<section id="skills" style={{ minHeight: "680px" }} aria-hidden="true" />}>
        <Skills />
      </Suspense>

      <Suspense fallback={<section id="projects" style={{ minHeight: "720px" }} aria-hidden="true" />}>
        <Projects />
      </Suspense>

      <Suspense fallback={<section id="contact" style={{ minHeight: "640px" }} aria-hidden="true" />}>
        <Contact />
      </Suspense>
    </div>
  );
};

export default HomePage;

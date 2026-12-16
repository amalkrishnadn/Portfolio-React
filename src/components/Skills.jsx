import { lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SKILL_CATEGORIES } from "../data/portfolioData";
import CanvasShell from "./three/CanvasShell";
import TiltCard from "./ui/TiltCard";
import "./skills.css";

gsap.registerPlugin(ScrollTrigger);

const SkillsScene3D = lazy(() => import("./three/SkillsScene3D"));

const Skills = ({ standalone = false }) => {
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(null);
  const HeadingTag = standalone ? "h1" : "h2";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      gsap.from(".section-line", {
        scaleX: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".skills-overview", {
        y: 34,
        rotateX: 10,
        transformPerspective: 1000,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".skills-layout",
          start: "top 85%",
          once: true,
        },
      });

      // SVG circuit path drawing synchronized to scroll
      gsap.utils.toArray(".skills-circuit-path", el).forEach((pathEl) => {
        const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 400;
        gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(pathEl, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".skills-grid-wrap",
            start: "top 82%",
            end: "bottom 65%",
            scrub: 0.5,
          },
        });
      });

      // Alternating 3D card & staggered tag entrance
      gsap.utils.toArray(".skill-panel", el).forEach((panel, idx) => {
        const fromLeft = idx % 2 === 0;
        const panelTl = gsap.timeline({
          scrollTrigger: {
            trigger: panel,
            start: "top 88%",
            once: true,
          },
        });

        panelTl
          .from(panel, {
            x: fromLeft ? -32 : 32,
            y: 26,
            rotateY: fromLeft ? 5 : -5,
            transformPerspective: 1000,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
          })
          .from(
            panel.querySelectorAll(".skill-tags span"),
            {
              y: 14,
              scale: 0.9,
              opacity: 0,
              stagger: 0.04,
              duration: 0.4,
              ease: "power2.out",
              clearProps: "transform",
            },
            "-=0.35"
          );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const totalSkills = SKILL_CATEGORIES.reduce(
    (sum, category) => sum + category.skills.length,
    0
  );

  return (
    <section ref={sectionRef} id="skills" className="skills">
      <div className="skills-container">
        <div className="section-header">
          <span className="section-index">03</span>
          <span className="section-label">Skills</span>
          <div className="section-line"></div>
          <span className="section-count">
            {SKILL_CATEGORIES.length} CATEGORIES · {totalSkills} TECHNOLOGIES
          </span>
        </div>

        <div className="skills-layout">
          {/* Interactive 3D Tech Core */}
          <div className="skills-overview glass-surface">
            <div className="skills-overview-copy">
              <span className="skills-kicker">TECHNICAL ARCHITECTURE</span>
              <HeadingTag className="skills-title">
                Modern Full-Stack
                <span className="skills-title-accent"> Engineering Stack</span>
              </HeadingTag>
              <p className="skills-subtitle">
                Hover or focus any discipline card to highlight its node inside the
                3D constellation.
              </p>
              <div className="skills-active-readout">
                <span className="readout-label">ACTIVE NODE</span>
                <span className="readout-value">
                  {activeIndex !== null
                    ? `${SKILL_CATEGORIES[activeIndex].num} · ${SKILL_CATEGORIES[activeIndex].title.toUpperCase()}`
                    : "ALL SYSTEMS"}
                </span>
              </div>
            </div>

            <div className="skills-canvas-box">
              <CanvasShell className="skills-canvas-shell">
                {({ isVisible, reducedMotion, isMobile }) => (
                  <SkillsScene3D
                    isVisible={isVisible}
                    reducedMotion={reducedMotion}
                    isMobile={isMobile}
                    activeIndex={activeIndex}
                    scrollProgressRef={scrollProgressRef}
                  />
                )}
              </CanvasShell>
            </div>
          </div>

          {/* 2x2 Interactive Bento Grid + Animated SVG Connecting Circuits */}
          <div className="skills-grid-wrap">
            <svg
              className="skills-circuit-svg"
              viewBox="0 0 1000 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="skills-circuit-path"
                d="M 250 100 L 750 100"
                fill="none"
              />
              <path
                className="skills-circuit-path"
                d="M 250 300 L 750 300"
                fill="none"
              />
              <path
                className="skills-circuit-path"
                d="M 250 100 L 250 300"
                fill="none"
              />
              <path
                className="skills-circuit-path"
                d="M 750 100 L 750 300"
                fill="none"
              />
              <path
                className="skills-circuit-path"
                d="M 250 100 L 500 200 L 750 300"
                fill="none"
              />
            </svg>

            <div className="skills-grid">
            {SKILL_CATEGORIES.map((category, idx) => (
              <TiltCard
                key={category.num}
                className={`skill-panel glass-surface ${
                  activeIndex === idx ? "is-highlighted" : ""
                }`}
                maxTilt={4}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                tabIndex={0}
              >
                <div className="skill-spotlight" aria-hidden="true"></div>

                <div className="skill-panel-head">
                  <span className="skill-panel-num">{category.num}</span>
                  <h3>{category.title}</h3>
                  <span className="skill-panel-count">
                    {category.skills.length} skills
                  </span>
                </div>

                <p className="skill-panel-summary">{category.summary}</p>

                <div className="skill-tags">
                  {category.skills.map((skill) => (
                    <span
                      key={skill.name}
                      className={skill.accent ? "tag-accent" : undefined}
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </TiltCard>
            ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;

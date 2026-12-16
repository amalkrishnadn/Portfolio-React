import { lazy, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS_DATA } from "../data/portfolioData";
import CanvasShell from "./three/CanvasShell";
import ProjectVisualPreview from "./ui/ProjectVisualPreview";
import TiltCard from "./ui/TiltCard";
import MagneticButton from "./ui/MagneticButton";
import "./projects.css";

gsap.registerPlugin(ScrollTrigger);

const ProjectsScene3D = lazy(() => import("./three/ProjectsScene3D"));

const FILTERS = [
  { id: "all", label: "All Projects" },
  { id: "react", label: "React / Next.js" },
  { id: "js", label: "JavaScript & APIs" },
  { id: "css", label: "HTML / CSS" },
];

function matchesFilter(project, filterId) {
  if (filterId === "all") return true;
  const techs = project.technologies.map((t) => t.toLowerCase());
  if (filterId === "react") {
    return techs.some((t) => t.includes("react") || t.includes("next"));
  }
  if (filterId === "js") {
    return techs.some((t) => t.includes("javascript") || t.includes("api"));
  }
  if (filterId === "css") {
    return techs.every((t) => t === "html" || t === "css");
  }
  return true;
}

const Projects = ({ standalone = false }) => {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const galleryFillRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [activeFilter, setActiveFilter] = useState("all");
  const HeadingTag = standalone ? "h1" : "h2";

  const filteredProjects = useMemo(
    () => PROJECTS_DATA.filter((p) => matchesFilter(p, activeFilter)),
    [activeFilter]
  );

  const enableHorizontal = filteredProjects.length > 2;

  useEffect(() => {
    const el = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!el || !viewport || !track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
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

      gsap.from(".projects-toolbar", {
        y: 22,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".projects-toolbar",
          start: "top 88%",
          once: true,
        },
      });

      // Desktop pinned horizontal showcase when > 2 projects
      mm.add("(min-width: 1024px)", () => {
        if (!enableHorizontal) {
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          });

          gsap.from(".project-card-slot", {
            y: 34,
            rotateX: 10,
            transformPerspective: 1000,
            opacity: 0,
            stagger: 0.1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: track,
              start: "top 86%",
              once: true,
            },
          });
          return;
        }

        const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

        const horizontalTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            start: "top 64px",
            end: () => `+=${Math.max(700, getDistance())}`,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
              if (galleryFillRef.current) {
                galleryFillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        // Individual card 3D perspective & preview parallax inside horizontal track
        gsap.utils.toArray(".project-card-slot", track).forEach((cardSlot, idx) => {
          if (idx > 1) {
            gsap.from(cardSlot, {
              opacity: 0.45,
              scale: 0.94,
              rotateY: -7,
              transformPerspective: 1100,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: cardSlot,
                containerAnimation: horizontalTween,
                start: "left 92%",
                end: "left 58%",
                scrub: true,
              },
            });
          }

          const previewStage = cardSlot.querySelector(".preview-stage");
          if (previewStage) {
            gsap.fromTo(
              previewStage,
              { x: 18 },
              {
                x: -18,
                ease: "none",
                scrollTrigger: {
                  trigger: cardSlot,
                  containerAnimation: horizontalTween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              }
            );
          }
        });
      });

      // Tablet & Mobile vertical 3D perspective reveals (no pinning)
      mm.add("(max-width: 1023px)", () => {
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        });

        gsap.utils.toArray(".project-card-slot", track).forEach((cardSlot) => {
          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: cardSlot,
              start: "top 88%",
              once: true,
            },
          });

          cardTl
            .from(cardSlot, {
              y: 36,
              rotateX: 10,
              transformPerspective: 900,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
            })
            .from(
              cardSlot.querySelectorAll(".project-title, .project-description"),
              {
                y: 16,
                opacity: 0,
                stagger: 0.08,
                duration: 0.45,
                ease: "power2.out",
                clearProps: "transform",
              },
              "-=0.35"
            );
        });
      });
    }, sectionRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 80);

    return () => {
      window.clearTimeout(refreshId);
      mm.revert();
      ctx.revert();
    };
  }, [enableHorizontal, filteredProjects.length]);

  return (
    <section ref={sectionRef} id="projects" className="projects">
      <CanvasShell className="projects-canvas-layer">
        {({ isVisible, reducedMotion, isMobile }) => (
          <ProjectsScene3D
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            scrollProgressRef={scrollProgressRef}
          />
        )}
      </CanvasShell>

      <div className="projects-container">
        <div className="section-header">
          <span className="section-index">04</span>
          <span className="section-label">Projects</span>
          <div className="section-line"></div>
          <span className="section-count">{PROJECTS_DATA.length} PROJECTS</span>
        </div>

        <div className="projects-toolbar">
          <div className="projects-heading-wrap">
            <HeadingTag className="projects-heading">
              Selected <span className="projects-heading-accent">Builds</span>
            </HeadingTag>
            <p className="projects-subheading">
              Interactive applications, API integrations, and creative frontend experiments.
            </p>
          </div>

          <div className="projects-filters" role="tablist" aria-label="Filter projects by technology">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.id}
                className={`filter-pill ${activeFilter === filter.id ? "is-active" : ""}`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {enableHorizontal && (
          <div className="projects-gallery-meta" aria-hidden="true">
            <span className="gallery-hint">SCROLL TO NAVIGATE GALLERY →</span>
            <div className="gallery-progress-track">
              <div ref={galleryFillRef} className="gallery-progress-fill" />
            </div>
          </div>
        )}

        <div ref={viewportRef} className="projects-viewport">
          <div
            ref={trackRef}
            className={`projects-list ${enableHorizontal ? "projects-list--horizontal" : ""}`}
          >
            {filteredProjects.map((project, index) => (
              <motion.div
                layout
                key={project.title}
                className="project-card-slot"
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
              >
                <TiltCard className="project-card glass-surface" maxTilt={5}>
                  <div className="project-spotlight" aria-hidden="true"></div>

                  <div className="project-card-inner">
                    <div className="project-header">
                      <span className="project-num">
                        {String(index + 1).padStart(2, "0")} · {project.category}
                      </span>
                      <div className="project-status">
                        <span className="project-status-dot" aria-hidden="true"></span>
                        <span>{project.demo ? "LIVE" : "REPO"}</span>
                      </div>
                    </div>

                    <ProjectVisualPreview type={project.visualType} title={project.title} />

                    <h3 className="project-title">{project.title}</h3>

                    <p className="project-description">{project.description}</p>

                    <div className="project-tech">
                      {project.technologies.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>

                    <div className="project-actions">
                      <MagneticButton
                        as="a"
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="project-link github-link"
                        strength={0.18}
                      >
                        GitHub ↗
                      </MagneticButton>
                      {project.demo && (
                        <MagneticButton
                          as="a"
                          href={project.demo}
                          target="_blank"
                          rel="noreferrer"
                          className="project-link demo-link"
                          strength={0.18}
                        >
                          Live Demo ↗
                        </MagneticButton>
                      )}
                    </div>
                  </div>

                  <div className="project-accent-line" aria-hidden="true"></div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;

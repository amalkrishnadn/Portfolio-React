import { lazy, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import profileWebp from "../assets/profile.webp";
import { PROFILE_INFO } from "../data/portfolioData";
import CanvasShell from "./three/CanvasShell";
import MagneticButton from "./ui/MagneticButton";
import TiltCard from "./ui/TiltCard";
import "./hero.css";

gsap.registerPlugin(ScrollTrigger);

const HeroScene3D = lazy(() => import("./three/HeroScene3D"));

const Hero = ({ showScrollCue = false }) => {
  const heroRef = useRef(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform" } });

      // Keep LCP text & portrait at opacity: 1 from frame 0 for immediate paint
      tl.from(".hero-meta", { y: 12, duration: 0.4 })
        .from(".hero-name-line", { y: 18, stagger: 0.06, duration: 0.45 }, "-=0.25")
        .from(".hero-description", { y: 14, duration: 0.4 }, "-=0.25")
        .from(".hero-buttons", { y: 12, duration: 0.35 }, "-=0.25")
        .from(".hero-socials", { y: 10, duration: 0.35 }, "-=0.2")
        .from(".hero-right", { y: 16, scale: 0.98, duration: 0.5 }, 0.05)
        .from(".hero-footer-bar", { y: 10, duration: 0.35 }, "-=0.2");

      // Synchronized Cinematic Scroll Exit Timeline
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        },
      });

      const wordOffsets = [
        { x: -70, y: -38, scale: 0.94 },
        { x: 52, y: -64, scale: 0.9 },
        { x: -45, y: -88, scale: 0.86 },
        { x: 68, y: -102, scale: 0.84 },
      ];

      gsap.utils.toArray(".hero-word", heroEl).forEach((wordEl, idx) => {
        const vec = wordOffsets[idx % wordOffsets.length];
        scrollTl.to(
          wordEl,
          {
            x: vec.x,
            y: vec.y,
            scale: vec.scale,
            opacity: 0,
            ease: "none",
          },
          0
        );
      });

      scrollTl
        .to(".hero-meta", { y: -42, opacity: 0, ease: "none" }, 0)
        .to(".hero-description", { y: -68, opacity: 0, ease: "none" }, 0)
        .to(".hero-buttons", { y: -84, opacity: 0, ease: "none" }, 0)
        .to(".hero-socials", { y: -96, opacity: 0, ease: "none" }, 0)
        .to(
          ".hero-right",
          {
            y: -54,
            scale: 0.86,
            opacity: 0.12,
            ease: "none",
          },
          0
        )
        .to(".hero-grid", { scale: 1.12, opacity: 0.08, ease: "none" }, 0)
        .to(".hero-footer-bar", { y: 18, opacity: 0, ease: "none" }, 0);
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleScrollToAbout = () => {
    const aboutEl = document.getElementById("about");
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section ref={heroRef} id="hero" className="hero">
      {/* 3D Interactive Canvas Layer */}
      <CanvasShell className="hero-canvas-layer" deferMount>
        {({ isVisible, reducedMotion, isMobile }) => (
          <HeroScene3D
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            scrollProgressRef={scrollProgressRef}
          />
        )}
      </CanvasShell>

      {/* Ambient Atmospheric Grid + Radial Lighting */}
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid"></div>
        <div className="hero-light hero-light-1"></div>
        <div className="hero-light hero-light-2"></div>
      </div>

      <div className="hero-container">
        {/* Left — Editorial Typography & CTAs */}
        <div className="hero-left">
          <div className="hero-meta">
            <span className="hero-meta-item">
              <span className="hero-meta-dot" aria-hidden="true"></span>
              {PROFILE_INFO.role}
            </span>
            <span className="hero-meta-sep" aria-hidden="true">/</span>
            <span className="hero-meta-item">{PROFILE_INFO.location}</span>
          </div>

          <h1 className="hero-name">
            {PROFILE_INFO.nameLines.map((line, lineIdx) => (
              <span
                key={line}
                className={`hero-name-line ${lineIdx === 2 ? "hero-name-accent" : ""}`}
              >
                {line.split(" ").map((word, wordIdx) => (
                  <span key={`${lineIdx}-${wordIdx}`} className="hero-word" style={{ display: "inline-block" }}>
                    {word}
                    {wordIdx < line.split(" ").length - 1 ? "\u00A0" : ""}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="hero-description">{PROFILE_INFO.heroDescription}</p>

          <div className="hero-buttons">
            <MagneticButton as={Link} to="/projects" className="btn-primary">
              <span>View Projects</span>
              <span className="btn-arrow" aria-hidden="true">↗</span>
            </MagneticButton>

            <MagneticButton as={Link} to="/contact" className="btn-secondary">
              Get In Touch
            </MagneticButton>
          </div>

          <div className="hero-socials">
            <a href={PROFILE_INFO.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <span className="hero-divider" aria-hidden="true">·</span>
            <a href={PROFILE_INFO.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <span className="hero-divider" aria-hidden="true">·</span>
            <a href={`mailto:${PROFILE_INFO.email}`}>
              Email ↗
            </a>
          </div>
        </div>

        {/* Right — 3D Tilt Futuristic Profile Frame */}
        <div className="hero-right">
          <TiltCard className="hero-image-frame" maxTilt={7}>
            <span className="frame-corner frame-tl" aria-hidden="true"></span>
            <span className="frame-corner frame-tr" aria-hidden="true"></span>
            <span className="frame-corner frame-bl" aria-hidden="true"></span>
            <span className="frame-corner frame-br" aria-hidden="true"></span>

            <span className="frame-label frame-label-top">{PROFILE_INFO.fileLabel}</span>
            <span className="frame-label frame-label-bottom">{PROFILE_INFO.yearLabel}</span>

            <div className="frame-scan" aria-hidden="true"></div>
            <div className="frame-spotlight" aria-hidden="true"></div>

            <img
              src={profileWebp}
              alt="Portrait of Amal Krishna D N, Full Stack Developer"
              width="340"
              height="420"
              fetchPriority="high"
            />
          </TiltCard>
        </div>
      </div>

      {/* Bottom metadata & interactive scroll cue */}
      <div className="hero-footer-bar">
        <span>{PROFILE_INFO.stackBar}</span>
        {showScrollCue && (
          <button
            type="button"
            className="hero-scroll-cue"
            onClick={handleScrollToAbout}
            aria-label="Scroll to About section"
          >
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
          </button>
        )}
        <span className="hero-footer-bar-right">{PROFILE_INFO.versionTag}</span>
      </div>
    </section>
  );
};

export default Hero;

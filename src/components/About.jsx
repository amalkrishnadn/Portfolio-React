import { lazy, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import profileWebp from "../assets/AboutPage.webp";
import { JOURNEY_MILESTONES, PROFILE_INFO } from "../data/portfolioData";
import CanvasShell from "./three/CanvasShell";
import SplitTextWords from "./ui/SplitTextWords";
import TiltCard from "./ui/TiltCard";
import "./about.css";

gsap.registerPlugin(ScrollTrigger);

const AboutScene3D = lazy(() => import("./three/AboutScene3D"));

const About = ({ standalone = false }) => {
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0);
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

      gsap.fromTo(
        ".about-parallax-frame",
        {
          clipPath: "inset(14% 0% 14% 0% round 8px)",
          opacity: 0.4,
          y: 36,
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 8px)",
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "clipPath,transform",
          scrollTrigger: {
            trigger: ".about-body",
            start: "top 84%",
            once: true,
          },
        }
      );

      // Multi-layer differential parallax
      gsap.to(".about-parallax-frame", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: ".about-body",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".about-metadata", {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: ".about-body",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Coordinated About text + details timeline
      const contentTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-content",
          start: "top 82%",
          once: true,
        },
      });

      contentTl
        .from(".about-heading .split-word", {
          yPercent: 115,
          opacity: 0,
          stagger: 0.055,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
        })
        .from(
          ".about-bio p",
          {
            y: 22,
            opacity: 0,
            clipPath: "inset(0 0 100% 0)",
            stagger: 0.12,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "clipPath,transform",
          },
          "-=0.35"
        )
        .from(
          ".detail-item",
          {
            y: 24,
            rotateX: 16,
            transformPerspective: 900,
            opacity: 0,
            stagger: 0.08,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform",
          },
          "-=0.3"
        );

      // Progressive timeline vertical drawing
      gsap.fromTo(
        ".journey-line-fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".journey-timeline",
            start: "top 78%",
            end: "bottom 68%",
            scrub: 0.4,
          },
        }
      );

      // Alternating direction + independent heading/date sequence per milestone
      gsap.utils.toArray(".journey-item", el).forEach((item, idx) => {
        const fromLeft = idx % 2 === 0;
        const itemTl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: "top 86%",
            once: true,
          },
        });

        itemTl
          .from(item.querySelector(".journey-node"), {
            scale: 0,
            duration: 0.35,
            ease: "back.out(2)",
            clearProps: "transform",
          })
          .from(
            item,
            {
              x: fromLeft ? -36 : 36,
              rotateY: fromLeft ? 5 : -5,
              transformPerspective: 1000,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.2"
          )
          .from(
            item.querySelectorAll(".journey-code, .journey-subtitle, .journey-title"),
            {
              y: 14,
              opacity: 0,
              stagger: 0.06,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "transform",
            },
            "-=0.4"
          );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="about">
      {/* Subtle 3D Architectural Accent (desktop/tablet) */}
      <CanvasShell className="about-canvas-layer" enableOnMobile={false}>
        {({ isVisible, reducedMotion, isMobile }) => (
          <AboutScene3D
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            scrollProgressRef={scrollProgressRef}
          />
        )}
      </CanvasShell>

      <div className="about-container">
        <div className="section-header">
          <span className="section-index">02</span>
          <span className="section-label">About</span>
          <div className="section-line"></div>
          <span className="section-count">IDENTITY &amp; JOURNEY</span>
        </div>

        <div className="about-body">
          <div className="about-image-panel">
            <div className="about-parallax-frame">
              <TiltCard className="about-image-wrapper glass-surface" maxTilt={6}>
                <img
                  src={profileWebp}
                  alt="Amal Krishna D N developer portrait"
                  width="320"
                  height="426"
                  loading="lazy"
                />
                <div className="about-image-overlay" aria-hidden="true"></div>
                <div className="about-image-badge">
                  <span className="meta-dot" aria-hidden="true"></span>
                  <span>B.TECH CSE</span>
                </div>
              </TiltCard>
            </div>

            <div className="about-metadata glass-surface">
              <div className="meta-row">
                <span className="meta-key">STATUS</span>
                <span className="meta-val meta-val-live">
                  <span className="meta-dot" aria-hidden="true"></span>
                  {PROFILE_INFO.status}
                </span>
              </div>
              <div className="meta-row">
                <span className="meta-key">LOCATION</span>
                <span className="meta-val">{PROFILE_INFO.location}</span>
              </div>
              <div className="meta-row">
                <span className="meta-key">FOCUS</span>
                <span className="meta-val">{PROFILE_INFO.focus}</span>
              </div>
            </div>
          </div>

          <div className="about-content">
            <HeadingTag
              className="about-heading"
              aria-label="I'm a Full Stack Developer based in India."
            >
              <SplitTextWords
                lines={["I'm a Full Stack", "Developer based", "in India."]}
                accentLastLine
                accentClassName="about-heading-accent"
              />
            </HeadingTag>

            <div className="about-bio">
              {PROFILE_INFO.bioParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="about-details glass-surface">
              <div className="detail-item">
                <span className="detail-key">Name</span>
                <span className="detail-val">{PROFILE_INFO.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-key">Role</span>
                <span className="detail-val">{PROFILE_INFO.role}</span>
              </div>

              <div className="detail-item">
                <span className="detail-key">Education</span>
                <span className="detail-val">{PROFILE_INFO.education}</span>
              </div>

              <div className="detail-item">
                <span className="detail-key">Interest</span>
                <span className="detail-val">{PROFILE_INFO.interest}</span>
              </div>
            </div>

            {/* Education & Development Journey Timeline */}
            <div className="journey-block">
              <div className="journey-header">
                <span className="journey-kicker">EDUCATION &amp; DEVELOPMENT PATH</span>
              </div>

              <div className="journey-timeline">
                <div className="journey-line-track" aria-hidden="true">
                  <div className="journey-line-fill"></div>
                </div>

                {JOURNEY_MILESTONES.map((item) => (
                  <article className="journey-item glass-surface" key={item.code}>
                    <span className="journey-node" aria-hidden="true"></span>
                    <div className="journey-item-top">
                      <span className="journey-code">{item.code}</span>
                      <span className="journey-subtitle">{item.subtitle}</span>
                    </div>
                    <h3 className="journey-title">{item.title}</h3>
                    <p className="journey-desc">{item.description}</p>
                    <div className="journey-tags">
                      {item.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

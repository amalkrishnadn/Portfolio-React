import { lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE_INFO } from "../data/portfolioData";
import CanvasShell from "./three/CanvasShell";
import MagneticButton from "./ui/MagneticButton";
import SplitTextWords from "./ui/SplitTextWords";
import "./contact.css";

gsap.registerPlugin(ScrollTrigger);

const ContactScene3D = lazy(() => import("./three/ContactScene3D"));

const Contact = ({ standalone = false }) => {
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [formStatus, setFormStatus] = useState({ type: "", text: "" });
  const [copied, setCopied] = useState(false);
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

      const contactTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".contact-body",
          start: "top 82%",
          once: true,
        },
      });

      contactTl
        .from(".contact-heading .split-word", {
          yPercent: 115,
          opacity: 0,
          stagger: 0.08,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
        })
        .from(
          ".contact-intro",
          {
            y: 20,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.35"
        )
        .from(
          ".contact-link-row",
          {
            x: -24,
            opacity: 0,
            stagger: 0.09,
            duration: 0.5,
            ease: "power2.out",
            clearProps: "transform",
          },
          "-=0.3"
        )
        .from(
          ".contact-form",
          {
            y: 34,
            rotateX: 10,
            transformPerspective: 1000,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.12
        )
        .from(
          ".contact-btn",
          {
            scale: 0.94,
            rotateX: 12,
            transformPerspective: 800,
            opacity: 0,
            duration: 0.5,
            ease: "power2.out",
            clearProps: "transform",
          },
          "-=0.25"
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setFormStatus({
        type: "info",
        text: `Email address: ${PROFILE_INFO.email}`,
      });
    }
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (formStatus.text) setFormStatus({ type: "", text: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setFormStatus({
        type: "error",
        text: "Please complete your name, email, and message before sending.",
      });
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      setFormStatus({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:${PROFILE_INFO.email}?subject=${subject}&body=${body}`;

    setFormStatus({
      type: "success",
      text: "Opening your email client with your message pre-filled. You can also copy the email address directly.",
    });
  };

  return (
    <section ref={sectionRef} id="contact" className="contact">
      {/* 3D Particle Horizon & Wireframe Knot */}
      <CanvasShell className="contact-canvas-layer">
        {({ isVisible, reducedMotion, isMobile }) => (
          <ContactScene3D
            isVisible={isVisible}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            scrollProgressRef={scrollProgressRef}
          />
        )}
      </CanvasShell>

      <div className="contact-container">
        <div className="section-header">
          <span className="section-index">05</span>
          <span className="section-label">Contact</span>
          <div className="section-line"></div>
          <span className="section-count">GET IN TOUCH</span>
        </div>

        <div className="contact-body">
          <div className="contact-info">
            <HeadingTag
              className="contact-heading"
              aria-label="Let's Work Together"
            >
              <SplitTextWords
                lines={["Let's Work", "Together"]}
                accentLastLine
                accentClassName="contact-heading-accent"
              />
            </HeadingTag>

            <p className="contact-intro">
              I&apos;m open to discussing web development opportunities,
              projects, internships and other interesting ideas.
            </p>

            <div className="contact-links glass-surface">
              <div className="contact-link-row contact-email-row">
                <a className="contact-link-main" href={`mailto:${PROFILE_INFO.email}`}>
                  <span className="contact-link-label">Email</span>
                  <span className="contact-link-val">{PROFILE_INFO.email}</span>
                  <span className="contact-link-arrow" aria-hidden="true">↗</span>
                </a>
                <button
                  type="button"
                  className="copy-email-btn"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>

              <a
                className="contact-link-row contact-link-anchor"
                href={PROFILE_INFO.github}
                target="_blank"
                rel="noreferrer"
              >
                <span className="contact-link-label">GitHub</span>
                <span className="contact-link-val">{PROFILE_INFO.githubDisplay}</span>
                <span className="contact-link-arrow" aria-hidden="true">↗</span>
              </a>

              <a
                className="contact-link-row contact-link-anchor"
                href={PROFILE_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                <span className="contact-link-label">LinkedIn</span>
                <span className="contact-link-val">{PROFILE_INFO.linkedinDisplay}</span>
                <span className="contact-link-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <form className="contact-form glass-surface" onSubmit={handleSubmit} noValidate>
            <div className="form-header">
              <span className="form-header-tag">DIRECT MESSAGE</span>
              <span className="form-header-status">RESPONSE READY</span>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="name">NAME</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="email">EMAIL</label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="message">MESSAGE</label>
              <textarea
                id="message"
                rows="6"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project..."
                required
              ></textarea>
            </div>

            {formStatus.text && (
              <p
                className={`form-feedback form-feedback--${formStatus.type}`}
                role="status"
                aria-live="polite"
              >
                {formStatus.text}
              </p>
            )}

            <MagneticButton type="submit" className="contact-btn" strength={0.14}>
              <span>Send Message</span>
              <span className="btn-icon" aria-hidden="true">→</span>
            </MagneticButton>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;

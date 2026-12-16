import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE_INFO } from "../data/portfolioData";
import MagneticButton from "./ui/MagneticButton";
import "./footer.css";

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef(null);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".footer-container > *", {
        y: 22,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer-accent-line" aria-hidden="true"></div>

      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo" aria-label="Back to home">
            {PROFILE_INFO.initials}
          </Link>
          <p>
            Full Stack Developer building modern, interactive and user-friendly
            web applications.
          </p>
          <span className="footer-tag">AMAL_KRISHNA_DN — 2026</span>
        </div>

        <nav className="footer-nav" aria-label="Footer navigation">
          <span className="footer-col-label">Navigate</span>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/skills">Skills</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="footer-social">
          <span className="footer-col-label">Connect</span>
          <a href={PROFILE_INFO.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={PROFILE_INFO.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a href={`mailto:${PROFILE_INFO.email}`}>Email ↗</a>
        </div>

        <div className="footer-top-col">
          <MagneticButton
            type="button"
            className="back-to-top-btn"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            strength={0.22}
          >
            <span>Top</span>
            <span aria-hidden="true">↑</span>
          </MagneticButton>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Amal Krishna. All rights reserved.</span>
        <span className="footer-tech">REACT · THREE.JS · GSAP · VITE</span>
      </div>
    </footer>
  );
};

export default Footer;

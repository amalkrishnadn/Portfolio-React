import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { PROFILE_INFO } from "../data/portfolioData";
import "./navbar.css";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/skills", label: "Skills" },
  { to: "/projects", label: "Projects" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
      <nav className="navbar-container" aria-label="Primary Navigation">
        <NavLink to="/" className="logo" onClick={closeMenu} aria-label="Amal Krishna Home">
          {PROFILE_INFO.initials}
        </NavLink>

        <div className="navbar-status">
          <span className="status-dot" aria-hidden="true"></span>
          <span className="status-text">{PROFILE_INFO.status}</span>
        </div>

        <button
          type="button"
          className="menu-button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="primary-nav-list"
        >
          <span className={`hamburger ${menuOpen ? "open" : ""}`}></span>
        </button>

        <ul id="primary-nav-list" className={`nav-links ${menuOpen ? "active" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} onClick={closeMenu} end={item.end}>
                {({ isActive }) => (
                  <>
                    <span className="nav-link-text">{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navActiveIndicator"
                        className="nav-active-bg"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;

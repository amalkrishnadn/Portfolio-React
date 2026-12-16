import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import Footer from "./components/Footer";
import CustomCursor from "./components/ui/CustomCursor";
import "./App.css";

const About = lazy(() => import("./components/About"));
const Skills = lazy(() => import("./components/Skills"));
const Projects = lazy(() => import("./components/Projects"));
const Contact = lazy(() => import("./components/Contact"));

const ROUTE_TITLES = {
  "/": "Amal Krishna D N — Full Stack Developer | 3D Interactive Portfolio",
  "/about": "About — Amal Krishna D N | Full Stack Developer",
  "/skills": "Skills — Amal Krishna D N | Full Stack Developer",
  "/projects": "Projects — Amal Krishna D N | Full Stack Developer",
  "/contact": "Contact — Amal Krishna D N | Full Stack Developer",
};

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.title = ROUTE_TITLES[location.pathname] ?? ROUTE_TITLES["/"];
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <CustomCursor />
        <Navbar />

        <main id="main-content" className="app-main">
          <Suspense fallback={<div style={{ minHeight: "80vh" }} />}>
            <AnimatePresence mode="wait" initial={false}>
              <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <HomePage />
                  </PageTransition>
                }
              />
              <Route
                path="/about"
                element={
                  <PageTransition>
                    <About standalone />
                  </PageTransition>
                }
              />
              <Route
                path="/skills"
                element={
                  <PageTransition>
                    <Skills standalone />
                  </PageTransition>
                }
              />
              <Route
                path="/projects"
                element={
                  <PageTransition>
                    <Projects standalone />
                  </PageTransition>
                }
              />
              <Route
                path="/contact"
                element={
                  <PageTransition>
                    <Contact standalone />
                  </PageTransition>
                }
              />
              <Route
                path="*"
                element={
                  <PageTransition>
                    <HomePage />
                  </PageTransition>
                }
              />
            </Routes>
          </AnimatePresence>
          </Suspense>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;

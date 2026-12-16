import { Component, Suspense, useEffect, useRef, useState } from "react";
import { useInViewport, useSceneCapabilities } from "../../hooks/useSceneCapabilities";

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <div className="canvas-fallback" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

const CanvasShell = ({
  children,
  className = "",
  fallback = null,
  enableOnMobile = true,
  deferMount = false,
}) => {
  const containerRef = useRef(null);
  const { isVisible, hasEntered } = useInViewport(containerRef, "260px");
  const { webglSupported, reducedMotion, isMobile } = useSceneCapabilities();

  const [idleReady, setIdleReady] = useState(!deferMount);

  useEffect(() => {
    if (!deferMount || idleReady) return;
    if (typeof window === "undefined") return;

    const unlock = () => setIdleReady(true);

    if (isMobile) {
      // On mobile/constrained devices, defer 3D WebGL initialization until first interaction or idle window
      const events = ["pointerdown", "touchstart", "scroll", "keydown"];
      events.forEach((evt) => window.addEventListener(evt, unlock, { once: true, passive: true }));
      const timer = window.setTimeout(unlock, 3800);
      return () => {
        window.clearTimeout(timer);
        events.forEach((evt) => window.removeEventListener(evt, unlock));
      };
    }

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(unlock, { timeout: 450 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(unlock, 180);
    return () => window.clearTimeout(timer);
  }, [deferMount, idleReady, isMobile]);

  const shouldRender3D =
    webglSupported && (enableOnMobile || !isMobile) && hasEntered && idleReady;

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      {shouldRender3D ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback ?? <div className="canvas-fallback" />}>
            {typeof children === "function"
              ? children({ isVisible, reducedMotion, isMobile })
              : children}
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback ?? <div className="canvas-fallback" />
      )}
    </div>
  );
};

export default CanvasShell;

import { useRef } from "react";

const MagneticButton = ({
  as: Component = "button",
  strength = 0.24,
  className = "",
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const elRef = useRef(null);

  const handleMouseMove = (e) => {
    onMouseMove?.(e);
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = (e) => {
    onMouseLeave?.(e);
    const el = elRef.current;
    if (el) {
      el.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <Component
      ref={elRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </Component>
  );
};

export default MagneticButton;

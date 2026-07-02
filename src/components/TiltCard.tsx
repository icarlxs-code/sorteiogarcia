import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { type ReactNode, type MouseEvent } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  intensity?: number;
}

const SPRING = { stiffness: 160, damping: 22, mass: 0.6 };

export function TiltCard({ children, className = "", onClick, intensity = 12 }: TiltCardProps) {
  const x = useMotionValue(0); // -0.5 .. 0.5
  const y = useMotionValue(0);
  const px = useMotionValue(50); // percent for spotlight
  const py = useMotionValue(50);
  const lift = useMotionValue(0); // 0..1 hovered intensity

  const rx = useSpring(useTransform(y, [-0.5, 0.5], [intensity, -intensity]), SPRING);
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-intensity, intensity]), SPRING);
  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);
  const glow = useSpring(lift, SPRING);

  const spotlight = useTransform(
    [sx, sy, glow] as const,
    ([mx, my, g]) =>
      `radial-gradient(320px circle at ${mx}% ${my}%, rgba(127,174,77,${0.35 * (g as number)}), transparent 65%)`
  );

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - r.left) / r.width;
    const relY = (e.clientY - r.top) / r.height;
    x.set(relX - 0.5);
    y.set(relY - 0.5);
    px.set(relX * 100);
    py.set(relY * 100);
    lift.set(1);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
    px.set(50);
    py.set(50);
    lift.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", perspective: 1000 }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={`relative ${className}`}
    >
      {children}
      {/* Cursor spotlight overlay */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: spotlight, mixBlendMode: "screen" }}
      />
    </motion.div>
  );
}

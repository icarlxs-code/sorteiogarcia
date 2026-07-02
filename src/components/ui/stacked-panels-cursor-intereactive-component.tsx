import { useRef, useCallback } from "react";
import { motion, useSpring } from "motion/react";

const PANEL_COUNT = 22;
const WAVE_SPRING = { stiffness: 160, damping: 22, mass: 0.6 };
const SCENE_SPRING = { stiffness: 80, damping: 22, mass: 1 };
const Z_SPREAD = 42;
const SIGMA = 2.8;

// Hortifruti / fresh produce imagery to match Garcia's brand
const PANEL_IMAGES = [
  "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400&q=80",
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80",
  "https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=400&q=80",
  "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80",
  "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80",
  "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=400&q=80",
  "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80",
  "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80",
  "https://images.unsplash.com/photo-1546470427-e26264be0b0d?w=400&q=80",
  "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&q=80",
  "https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400&q=80",
  "https://images.unsplash.com/photo-1524593689594-aae2f26b75ab?w=400&q=80",
  "https://images.unsplash.com/photo-1470427585318-eeed1ce6cbb3?w=400&q=80",
  "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80",
  "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400&q=80",
  "https://images.unsplash.com/photo-1447175008436-054170c2e979?w=400&q=80",
  "https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=400&q=80",
  "https://images.unsplash.com/photo-1490474504059-bf2db5ab2348?w=400&q=80",
  "https://images.unsplash.com/photo-1518843875459-f738682238a6?w=400&q=80",
  "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80",
  "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80",
  "https://images.unsplash.com/photo-1444858291040-58f756a3bdd6?w=400&q=80",
];

// Garcia palette: greens + gold accents
const GRADIENT_OVERLAYS = [
  "linear-gradient(135deg, rgba(14,78,46,0.55) 0%, rgba(127,174,77,0.45) 100%)",
  "linear-gradient(135deg, rgba(127,174,77,0.55) 0%, rgba(212,160,23,0.45) 100%)",
  "linear-gradient(135deg, rgba(14,78,46,0.60) 0%, rgba(31,138,59,0.45) 100%)",
  "linear-gradient(135deg, rgba(212,160,23,0.45) 0%, rgba(127,174,77,0.55) 100%)",
  "linear-gradient(135deg, rgba(31,138,59,0.55) 0%, rgba(14,78,46,0.55) 100%)",
  "linear-gradient(135deg, rgba(127,174,77,0.50) 0%, rgba(14,78,46,0.55) 100%)",
];

function Panel({
  index,
  total,
  waveY,
  scaleY,
}: {
  index: number;
  total: number;
  waveY: ReturnType<typeof useSpring>;
  scaleY: ReturnType<typeof useSpring>;
}) {
  const t = index / (total - 1);
  const baseZ = (index - (total - 1)) * Z_SPREAD;

  const w = 200 + t * 80;
  const h = 280 + t * 120;

  const opacity = 0.25 + t * 0.75;
  const imageUrl = PANEL_IMAGES[index % PANEL_IMAGES.length];
  const gradient = GRADIENT_OVERLAYS[index % GRADIENT_OVERLAYS.length];

  return (
    <motion.div
      className="absolute rounded-xl pointer-events-none overflow-hidden"
      style={{
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        translateZ: baseZ,
        y: waveY,
        scaleY,
        transformOrigin: "bottom center",
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: gradient,
          mixBlendMode: "multiply",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.40) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          border: `1px solid rgba(255,255,255,${0.08 + t * 0.22})`,
          boxSizing: "border-box",
        }}
      />
    </motion.div>
  );
}

export default function StackedPanels() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isHovering = useRef(false);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const waveYSprings = Array.from({ length: PANEL_COUNT }, () => useSpring(0, WAVE_SPRING));
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const scaleYSprings = Array.from({ length: PANEL_COUNT }, () => useSpring(1, WAVE_SPRING));

  const rotY = useSpring(-42, SCENE_SPRING);
  const rotX = useSpring(18, SCENE_SPRING);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      isHovering.current = true;

      const cx = (e.clientX - rect.left) / rect.width;
      const cy = (e.clientY - rect.top) / rect.height;

      rotY.set(-42 + (cx - 0.5) * 14);
      rotX.set(18 + (cy - 0.5) * -10);

      const cursorCardPos = cx * (PANEL_COUNT - 1);

      waveYSprings.forEach((spring, i) => {
        const dist = Math.abs(i - cursorCardPos);
        const influence = Math.exp(-(dist * dist) / (2 * SIGMA * SIGMA));
        spring.set(-influence * 70);
      });

      scaleYSprings.forEach((spring, i) => {
        const dist = Math.abs(i - cursorCardPos);
        const influence = Math.exp(-(dist * dist) / (2 * SIGMA * SIGMA));
        spring.set(0.35 + influence * 0.65);
      });
    },
    [rotY, rotX, waveYSprings, scaleYSprings]
  );

  const handleMouseLeave = useCallback(() => {
    isHovering.current = false;
    rotY.set(-42);
    rotX.set(18);
    waveYSprings.forEach((s) => s.set(0));
    scaleYSprings.forEach((s) => s.set(1));
  }, [rotY, rotX, waveYSprings, scaleYSprings]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full flex items-center justify-center select-none"
      style={{ perspective: "900px" }}
    >
      <motion.div
        style={{
          rotateY: rotY,
          rotateX: rotX,
          transformStyle: "preserve-3d",
          position: "relative",
          width: 0,
          height: 0,
        }}
      >
        {Array.from({ length: PANEL_COUNT }).map((_, i) => (
          <Panel
            key={i}
            index={i}
            total={PANEL_COUNT}
            waveY={waveYSprings[i]}
            scaleY={scaleYSprings[i]}
          />
        ))}
      </motion.div>
    </div>
  );
}

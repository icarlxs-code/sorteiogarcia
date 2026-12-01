import { useEffect, useRef } from "react";

/**
 * Fundo cinematográfico: camadas de aurora (CSS) + orbes de luz e poeira (canvas).
 *
 * Otimizações: o brilho dos orbes é pré-renderizado uma única vez em um sprite,
 * o canvas roda a no máximo ~30 fps, pausa com a aba em segundo plano e fica
 * estático para quem prefere movimento reduzido.
 */
export function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;

    // Sprite do orbe (gradiente radial desenhado uma vez).
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 256;
    const sctx = sprite.getContext("2d")!;
    const g = sctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(127,174,77,1)");
    g.addColorStop(0.45, "rgba(127,174,77,0.35)");
    g.addColorStop(1, "rgba(127,174,77,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 256, 256);

    type P = {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      a: number;
      orb: boolean;
      tw: number;
    };
    let particles: P[] = [];

    const seed = () => {
      const count = Math.min(70, Math.floor((window.innerWidth * window.innerHeight) / 24000));
      particles = Array.from({ length: count }, () => {
        const orb = Math.random() < 0.16;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: orb ? (50 + Math.random() * 90) * dpr : (0.6 + Math.random() * 1.3) * dpr,
          vx: (Math.random() - 0.5) * 0.25 * dpr,
          vy: (Math.random() - 0.5) * 0.25 * dpr,
          a: orb ? 0.05 + Math.random() * 0.08 : 0.15 + Math.random() * 0.45,
          orb,
          tw: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      w = canvas.width = Math.round(window.innerWidth * dpr);
      h = canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      if (particles.length === 0) seed();
    };
    resize();
    seed();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        if (p.orb) {
          ctx.globalAlpha = p.a;
          ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        } else {
          ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t / 900 + p.tw));
          ctx.fillStyle = "#fff";
          ctx.fillRect(p.x, p.y, p.r, p.r);
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = t - last;
      if (dt < 33) return; // ~30 fps é suficiente para partículas lentas
      last = t;
      const step = Math.min(dt / 16.7, 3);
      for (const p of particles) {
        p.x += p.vx * step;
        p.y += p.vy * step;
        if (p.x < -p.r) p.x = w + p.r;
        else if (p.x > w + p.r) p.x = -p.r;
        if (p.y < -p.r) p.y = h + p.r;
        else if (p.y > h + p.r) p.y = -p.r;
      }
      draw(t);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce) draw(0);
      else raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduce) draw(0);
      }, 150);
    };

    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="aurora-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
      <canvas ref={canvasRef} className="fixed inset-0 -z-10" />
    </div>
  );
}

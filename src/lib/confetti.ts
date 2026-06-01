import confetti from "canvas-confetti";

const COLORS = ["#7FAE4D", "#0E4E2E", "#FFFFFF", "#111111"];

export function fireConfetti() {
  const end = Date.now() + 1200;
  const frame = () => {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS, scalar: 1.1, gravity: 1 });
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS, scalar: 1.1, gravity: 1 });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 }, colors: COLORS, scalar: 1.3, startVelocity: 50 });
}

export function fireBurst(originX = 0.5, originY = 0.5) {
  confetti({ particleCount: 80, spread: 90, origin: { x: originX, y: originY }, colors: COLORS, startVelocity: 40, scalar: 1.1 });
}

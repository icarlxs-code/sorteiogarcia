import confetti from "canvas-confetti";

const BRAND = ["#7FAE4D", "#0E4E2E", "#FFFFFF", "#B8E07F"];
const GOLD = ["#F6D97B", "#E8B84A", "#FFF3C4"];
const ALL = [...BRAND, ...GOLD];

function reducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Celebração completa: explosão central, canhões laterais e chuva dourada. */
export function fireConfetti() {
  if (reducedMotion()) {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ALL,
      disableForReducedMotion: false,
    });
    return;
  }
  confetti({
    particleCount: 140,
    spread: 100,
    startVelocity: 55,
    origin: { y: 0.62 },
    colors: ALL,
    scalar: 1.15,
  });
  confetti({
    particleCount: 40,
    spread: 360,
    startVelocity: 30,
    origin: { y: 0.45 },
    colors: GOLD,
    shapes: ["star"],
    scalar: 1.4,
    ticks: 220,
  });

  const end = Date.now() + 1600;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.75 },
      colors: ALL,
      startVelocity: 60,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.75 },
      colors: ALL,
      startVelocity: 60,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // Fogos em sequência
  [450, 850, 1250].forEach((delay, i) => {
    setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 360,
        startVelocity: 26,
        gravity: 0.7,
        ticks: 160,
        origin: { x: [0.25, 0.75, 0.5][i], y: [0.3, 0.28, 0.2][i] },
        colors: i === 2 ? GOLD : BRAND,
        scalar: 0.9,
      });
    }, delay);
  });
}

/** Pequena explosão a partir de um ponto da tela (coordenadas 0..1). */
export function fireBurst(originX = 0.5, originY = 0.5) {
  confetti({
    particleCount: reducedMotion() ? 20 : 70,
    spread: 80,
    startVelocity: 34,
    origin: { x: originX, y: originY },
    colors: ALL,
    scalar: 1,
    ticks: 140,
  });
}

/** Explosão a partir de um elemento da página. */
export function fireBurstAt(el: Element | null) {
  if (!el || typeof window === "undefined") return fireBurst();
  const r = el.getBoundingClientRect();
  fireBurst(
    (r.left + r.width / 2) / window.innerWidth,
    (r.top + r.height / 2) / window.innerHeight,
  );
}

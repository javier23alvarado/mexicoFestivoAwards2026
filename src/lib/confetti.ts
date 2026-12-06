import confetti from 'canvas-confetti';

const GALA_COLORS = ['#D4AF37', '#F3E5AB', '#B89225', '#FAF6F0', '#E5D3B3', '#6B7F6A'];

/**
 * Fires a golden beach-gala confetti burst when a category winner is revealed in real time.
 */
export function fireGalaConfetti(): void {
  void confetti({
    particleCount: 75,
    spread: 75,
    origin: { y: 0.62 },
    colors: GALA_COLORS,
    ticks: 220,
    gravity: 0.85,
    scalar: 1.05,
  });

  window.setTimeout(() => {
    void confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0.12, y: 0.65 },
      colors: GALA_COLORS,
      ticks: 190,
    });
    void confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 0.88, y: 0.65 },
      colors: GALA_COLORS,
      ticks: 190,
    });
  }, 220);
}

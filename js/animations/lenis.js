import "lenis/dist/lenis.css"; // lenis css
import Lenis from "lenis";

export const lenis = new Lenis({
  autoRaf: true,
  duration: 1.4,
  wheelMultiplier: 0.8, 
});

export function stopLenis() {
  lenis.stop();
}

export function startLenis() {
  lenis.start();
}
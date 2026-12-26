import { animate } from 'animejs/animation';

export function shakeElement(target, strength = 1000) {
  return animate(target, {
    translateX: [
      { to: -strength },
      { to: strength },
      { to: -strength / 2 },
      { to: strength / 2 },
      { to: 0 },
    ],
    duration: 450,
    ease: 'inOutSine',
  });
}
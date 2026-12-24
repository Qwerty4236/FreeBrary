import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './public/app.js';
import { initCursor } from "./utils/cursor.js";

initCursor();
const lenis = new Lenis({
  autoRaf: true,
  duration: 1.4, // higher feels floatier/heavier; default is typically ~1.2s
  wheelMultiplier: .8, // adjust scroll distance per wheel tick
});


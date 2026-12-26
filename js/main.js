import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { initPublicApp } from "./public/app.js";
import { initCursor } from "./utils/cursor.js";
import { initializeClients } from "./services/clientService.js";
import { initApp } from "./private/app.js";

initializeClients();

initCursor();
const lenis = new Lenis({
  autoRaf: true,
  duration: 1.4, // higher feels floatier/heavier; default is typically ~1.2s
  wheelMultiplier: 0.8, // adjust scroll distance per wheel tick
});

const path = window.location.pathname;

if (path.startsWith("/app")) {
  const header = document.querySelector("#header");
  const footer = document.querySelector("#footer");
  header.style.display = "none";
  footer.style.display = "none";

  initApp();
} else {
  header.style.display = "";
  footer.style.display = "";

  initPublicApp();
}

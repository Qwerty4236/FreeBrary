import "lenis/dist/lenis.css";
import { initPublicApp } from "./public/app.js";
import { initCursor } from "./utils/cursor.js";
import { initializeClients } from "./services/clientService.js";
import { initApp } from "./private/app.js";
import { lenis } from "./animations/lenis.js";

initializeClients();

initCursor();
lenis;

const path = window.location.pathname;

const header = document.querySelector("#header");
const footer = document.querySelector("#footer");

if (path.startsWith("/app")) {
    header.style.display = "none";
    footer.style.display = "none";
    initApp();
} else {
    header.style.display = "";
    footer.style.display = "";
    initPublicApp();
}

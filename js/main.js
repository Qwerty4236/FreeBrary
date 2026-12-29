import { lenis } from "./animations/lenis.js"; // lenis scroll animation init and some func
import { initPublicApp } from "./public/app.js"; // calling the public app init (routing generaly)
import { initApp } from "./private/app.js"; // calling the private app init 
import { initCursor } from "./utils/cursor.js"; // custom cursor
import { initializeClients } from "./services/clientService.js"; // init clients (for easy demo)

initializeClients();

initCursor();
lenis;

const path = window.location.pathname; // get the path for check up in ligne 18

const header = document.querySelector("#header");
const footer = document.querySelector("#footer");

if (path.startsWith("/app")) { // init the private app
    header.style.display = "none";
    footer.style.display = "none";
    initApp();
} else { // the public one you know the drill
    header.style.display = "";
    footer.style.display = "";
    initPublicApp();
}

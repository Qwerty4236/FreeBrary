import { createPublicRouter } from "./router.js"; // public routing
import { fetchPage } from "../utils/fetchPage.js"; // fetching pages (GOATED function ngl)
import { initHeader } from "../components/header.js"; // for header global working

export async function initPublicApp() { // init the public app
    const headerElement = document.querySelector("#header");
    const footerElement = document.querySelector("#footer");

    await fetchPage(headerElement, "/components/header.html");
    await fetchPage(footerElement, "/components/footer.html")
    const header = initHeader();

    const router = createPublicRouter({
        "/": "/pages/public/home.html",
        "/about": "/pages/public/about.html",
        "/features": "/pages/public/features.html",
        "/signup": "/pages/public/signup.html",
        "/login": "/pages/public/login.html"
    }, header);

    router.start();
}
import { createPublicRouter } from "./router.js";
import { fetchPage } from "../utils/fetchPage.js";
import { initHeader } from "../components/header.js";

export async function initPublicApp() {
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
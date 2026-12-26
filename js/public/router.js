import { fetchPage } from "../utils/fetchPage.js";
import { renderIcons } from "../utils/featIconLoading.js";
import { transitions } from "../animations/core/transitions.js";
import { initSignup } from "../components/signeup.js";
import { initLogin } from "../components/login.js";


export function createPublicRouter(routes, header) { // fuck this router 
  const content = document.querySelector("#app");
  const transitionBG=transitions(document.querySelector(".transitionBG"))
  async function loadPage(path, okTranstion=true) {
    const route = routes[path];

    if (!route) return;

    try {
      // 1. Load the requested page
      if (okTranstion) {
        await transitionBG.drop();
      }
      await fetchPage(content, route);
      // 2. Update header, footer and active navigation indicator
      header.updateActiveLink(path);
      if (path === '/signup') {
        initSignup()
      }
      if (path === '/login') {
        initLogin()
      }
      renderIcons()
      // 3. Scroll to the top
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
      if (okTranstion) {
        await transitionBG.up();
      }
    } catch (error) {
      console.error("Page loading error:", error);
    }
  }

  function navigate(path) {
    if (!routes[path]) return;
    if (path === window.location.pathname) return;

    history.pushState({}, "", path);
    
    loadPage(path);
  }

  function handleClick(event) {
    const link = event.target.closest("[data-link]");

    if (!link) return;

    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.shiftKey ||
      event.metaKey ||
      event.altKey
    )
      return;

    event.preventDefault();
    
    navigate(link.pathname);
  }

  function start() {
    document.addEventListener("click", handleClick);

    window.addEventListener("popstate", () => {
      loadPage(window.location.pathname);
    });

    loadPage(window.location.pathname,false);
  }

  return { navigate, start };
}

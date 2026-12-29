import { fetchPage } from "../utils/fetchPage.js";
import { renderIcons } from "../utils/featIconLoading.js";
import { transitions } from "../animations/core/transitions.js";
import { initSignup } from "../components/signeup.js";
import { initLogin } from "../components/login.js";

// IMPORTANT: i will explain router.js for public but the same things apply to the private one for only some details

export function createPublicRouter(routes, header) { // fuck this router 
  const content = document.querySelector("#app");
  const transitionBG=transitions(document.querySelector(".transitionBG"))
  
  // Load a PAge with fetchPage
  async function loadPage(path, okTranstion=true) {
    const route = routes[path];

    if (!route) return; // if there is no routing for this route

    try {
      if (okTranstion) {
        await transitionBG.drop();
      }
      // 1. Load the requested page
      await fetchPage(content, route);
      // 2. Update header, footer and active navigation indicator
      header.updateActiveLink(path); // update the active link after each loadPage call
      if (path === '/signup') { // if path is signup we call the init for it
        initSignup()
      }
      if (path === '/login') {
        initLogin()
      }
      renderIcons() // rendering the icons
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
    if (!routes[path]) return; // if this path is not in the routes
    if (path === window.location.pathname) return; // if path is the current path

    history.pushState({}, "", path); // push state to save in history and change the url without reloading
    
    loadPage(path); // load the page on path
  }

  function handleClick(event) {
    const link = event.target.closest("[data-link]"); // get if the user clicked on an element inside of 
    // element [data-link] the closest goes backward to see if a element[data-link] is a parent if yes 
    // it return the element else null

    if (!link) return; // if null return

    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.shiftKey ||
      event.metaKey ||
      event.altKey
    ) // prevent any weird click
      return;

    event.preventDefault(); // prevent default anchnor behavior
    
    navigate(link.pathname); // use the navigate
  }

  function start() { // start the router
    document.addEventListener("click", handleClick); // on document we start the key handling

    window.addEventListener("popstate", () => { // load pages if we use back or next 
      loadPage(window.location.pathname);
    });

    loadPage(window.location.pathname,false); // load the page on the initial start
  }

  return { navigate, start };
}

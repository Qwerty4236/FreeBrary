import { fetchPage } from "../utils/fetchPage.js";
import { renderIcons } from "../utils/featIconLoading.js";

export function createAppRouter(routes) {
    const content = document.querySelector("#content");

    // same as the public router but we got a new line route.init
    async function loadPage(path) {
        const route = routes[path];

        if (!route) {
            console.error("Route not found:", path);
            return;
        }

        try {
            renderIcons()
            await fetchPage(content, route.file);

            document.querySelectorAll(".sidebar-nav a[data-link], .sidebar-footer a[data-link]").forEach(link => {
                link.classList.toggle("active", link.pathname === path);
            });
            // initialize page-specific components and behavior
            if (route.init) {
                await route.init();
            }

            window.scrollTo({ top: 0, behavior: "instant" });

        } catch (error) {
            console.error("Page loading error:", error);
        }
    }

    function navigate(path) {
        if (!routes[path]) return;

        if (window.location.pathname !== path) {
            history.pushState({}, "", path);
        }

        loadPage(path);
    }

    function handleClick(event) {
        const link = event.target.closest("a[data-link]");

        if (!link) return;

        if (
            link.origin !== window.location.origin ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) return;

        const path = link.pathname;

        if (!routes[path]) return;

        event.preventDefault();
        navigate(path);
    }

    function start() {
        document.addEventListener("click", handleClick);

        window.addEventListener("popstate", () => {
            loadPage(window.location.pathname);
        });

        loadPage(window.location.pathname);
    }

    return { start, navigate };
}
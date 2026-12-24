import {
    animateIndicator,
    toggleMobileMenu
} from "../animations/components/headerAnnim.js";

import { initFooter } from "./footer.js";

export function initHeader() {
    const header = document.querySelector("#header");
    const nav = header.querySelector(".nav-pill");
    const indicator = nav.querySelector(".nav-indicator");
    const links = nav.querySelectorAll(".nav-link");
    const toggle = header.querySelector(".nav-toggle");
    const mobileBreakpoint = 768;
    const initfot=initFooter();

    let isOpen = false;

    function isMobile() {
        return window.innerWidth <= mobileBreakpoint;
    }

    function closeMenu() {
        if (!isMobile() || !isOpen) return;

        isOpen = false;

        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");

        toggleMobileMenu(nav, false);
    }

    function openMenu() {
        if (!isMobile() || isOpen) return;

        isOpen = true;

        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close navigation");

        toggleMobileMenu(nav, true);
    }

    toggle.addEventListener("click", () => {
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    links.forEach(link => {
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    function handleResize() {
        if (isMobile()) {
            isOpen = false;

            nav.classList.remove("active-pill");
            nav.style.height = "0px";

            toggle.setAttribute("aria-expanded", "false");

            return;
        }

        // Restore desktop navbar.
        nav.classList.remove("active-pill");
        nav.style.height = "";

        isOpen = false;

        toggle.setAttribute("aria-expanded", "false");

        // Reposition indicator after layout has changed.
        requestAnimationFrame(() => {
            updateActiveLink(window.location.pathname);
        });
    }

    window.addEventListener("resize", handleResize);

    function updateActiveLink(path) {
        const hiddenRoutes = ["/login", "/signup"];
        const isHidden = hiddenRoutes.includes(path);

        header.style.display = isHidden ? "none" : "";
        initfot.display(path);

        if (isHidden) {
            closeMenu();
            return;
        }

        const activeLink = [...links].find(
            link => link.pathname === path
        );

        if (!activeLink) return;

        links.forEach(link => {
            link.classList.toggle("active", link === activeLink);
        });

        if (!isMobile()) {
            animateIndicator(indicator, activeLink);
        }
    }

    handleResize();

    updateActiveLink(window.location.pathname);

    return { updateActiveLink };
}
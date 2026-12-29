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
    const initfot=initFooter(); // init the footer in header (big brain move)

    let isOpen = false;

    function isMobile() {
        return window.innerWidth <= mobileBreakpoint;
    }

    function closeMenu() {
        if (!isMobile()) return; // if not mobile 

        isOpen = false;

        // Accessibility shi
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");

        toggleMobileMenu(nav, false);
    }

    function openMenu() {
        if (!isMobile()) return;

        isOpen = true;

        // Accessibility shi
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

    links.forEach(link => { // on click of a link close that hoe
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    document.addEventListener("keydown", event => { // if escape is pressed close that hoe
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    function handleResize() {
        if (isMobile()) { // if mobile init that shi
            isOpen = false;

            nav.style.height = "0px";
            toggle.setAttribute("aria-expanded", "false");
            return;
        }

        // Restore desktop navbar.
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
        const isHidden = hiddenRoutes.includes(path); // return true if path is included in hiddenRoutes

        header.style.display = isHidden ? "none" : "";
        initfot.display(path); // init and display the footer with header

        if (isHidden) { // if true close the nav menu
            closeMenu();
            return;
        }

        const activeLink = [...links].find( // find the active link 
            link => link.pathname === path
        );

        if (!activeLink) return;

        links.forEach(link => { // toggle if the link is the active link
            link.classList.toggle("active", link === activeLink);
        });

        if (!isMobile()) { // if not mobile use the animate indicator to animate the indicator for active link
            animateIndicator(indicator, activeLink);
        }
    }

    handleResize(); // execute the resize handler

    updateActiveLink(window.location.pathname); // init the update link

    return { updateActiveLink };
}
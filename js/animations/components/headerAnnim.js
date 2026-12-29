import { animate } from "animejs";

export function animateIndicator(indicator, link) {
    animate(indicator, { // indicator = white blob
        width: link.offsetWidth, // get link width
        translateX: link.offsetLeft, // get the left value of the link (where it started in the left side)
        duration: 1000,
        ease: "outExpo"
    });
}

export function toggleMobileMenu(nav, open) {
    if (open) { // if not open 
        animate(nav, {
            height: "100vh",
            duration: 600,
            ease: "outExpo"
        });
    } else { // if open
        animate(nav, {
            height: 0,
            duration: 400,
            ease: "inOutExpo",
        });
    }
}
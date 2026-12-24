import { animate } from "animejs";

export function animateIndicator(indicator, link) {
    animate(indicator, {
        width: link.offsetWidth,
        translateX: link.offsetLeft - 7,
        duration: 650,
        ease: "outExpo"
    });
}

export function toggleMobileMenu(nav, open) {
    if (open) {
        nav.classList.add("active-pill");

        animate(nav, {
            height: "100dvh",
            duration: 600,
            ease: "outExpo"
        });
    } else {
        animate(nav, {
            height: 0,
            duration: 450,
            ease: "inOutExpo",
            onComplete: () => {
                nav.classList.remove("active-pill");
            }
        });
    }
}
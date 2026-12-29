import { moveCursor, downCursor, upCursor } from "../animations/core/cursorAnim.js";

export function initCursor() {
    const cursor = document.querySelector(".custom-cursor");

    if (!cursor) return;

    const mouseQuery = window.matchMedia("(any-pointer: fine)");
    const touchQuery = window.matchMedia("(any-pointer: coarse)");

    function updateCursor() { //Update the cursor display
        const hasMouse = mouseQuery.matches;
        const hasTouch = touchQuery.matches;

        const shouldShow = hasMouse && !hasTouch;

        cursor.style.display = shouldShow ? "block" : "none";
    }

    // Initial check
    updateCursor();

    // Recheck when pointer capabilities change
    mouseQuery.addEventListener("change", updateCursor);
    touchQuery.addEventListener("change", updateCursor);

    window.addEventListener("mousemove", (event) => {
        if (cursor.style.display === "none") return;
        moveCursor(cursor, event.clientX, event.clientY);
    });

    window.addEventListener("mousedown", () => {
        if (cursor.style.display === "none") return;
        downCursor(cursor);
    });

    window.addEventListener("mouseup", () => {
        if (cursor.style.display === "none") return;
        upCursor(cursor);
    });
    document.addEventListener('contextmenu', (event) => {
        event.preventDefault(); // remove the fucking context menu
    });
}
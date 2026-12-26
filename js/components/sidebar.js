import { deleteSession } from "../services/sessionService";

export function initSidebar() {
    const logoutButton = document.querySelector("#logout");

    logoutButton?.addEventListener("click", () => {
        deleteSession();
        window.location.replace("/");
    });
}
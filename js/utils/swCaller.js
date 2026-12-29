// not used in the project 
// until making those pages stable on prod then will create a sw.js

export function callServiceWorker() {
    // Register the Service Worker only in production
    if (!import.meta.env.PROD) { // if the project is not in prod
        console.log("Service Worker disabled in development.");
        return;
    }

    if (!("serviceWorker" in navigator)) return;

    window.addEventListener("load", async () => {
        try {
            const registration =
                await navigator.serviceWorker.register("/sw.js");

            console.log("Service Worker registered:", registration);
        } catch (error) {
            console.error("Service Worker registration failed:", error);
        }
    });
}
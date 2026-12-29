
import { getSession } from "../../services/sessionService.js";
import { getClientById, updateOwnEmail } from "../../services/clientService.js";

import {
    getSettings,
    saveSettings,
} from "../../services/settingsService.js";

export function initSettings() {
    const emailInput = document.querySelector("#settings-email");
    const emailForm = document.querySelector("#email-form");
    const emailFeedback = document.querySelector("#email-feedback");

    const languageSelect = document.querySelector("#settings-language");
    // const darkModeToggle = document.querySelector("#settings-dark-mode");

    const session = getSession();
    const client = getClientById(session.id);

    const settings = getSettings();

    // Account
    emailInput.value = client.email;

    emailForm.addEventListener("submit", event => {
        event.preventDefault();

        const success = updateOwnEmail(
            session.id,
            emailInput.value
        );

        if (success) {
            emailFeedback.textContent = "Email updated successfully.";
            emailFeedback.className = "settings-feedback success";
        } else {
            emailFeedback.textContent = "This email is already in use.";
            emailFeedback.className = "settings-feedback error";
        }
    });

    // Language
    languageSelect.value = settings.language;

    languageSelect.addEventListener("change", () => {
        saveSettings({
            language: languageSelect.value
        });

        applyLanguage(languageSelect.value);
    });

    // Appearance
    // darkModeToggle.checked = settings.theme === "dark";

    // applyTheme(settings.theme);

    // darkModeToggle.addEventListener("change", () => {
    //     const theme = darkModeToggle.checked ? "dark" : "light";

    //     saveSettings({ theme });
    //     applyTheme(theme);
    // });
}

function applyLanguage(language) {
    // We'll connect this to the translation system next.
    console.log("Selected language:", language);
}

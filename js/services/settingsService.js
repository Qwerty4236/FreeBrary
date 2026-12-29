const SETTINGS_KEY = "app-settings";

const defaultSettings = {
    language: "en",
    theme: "light"
};

// Get settings
export function getSettings() {
    const stored = localStorage.getItem(SETTINGS_KEY);

    if (!stored) {
        saveSettings(defaultSettings);
        return defaultSettings;
    }

    return {
        ...defaultSettings,
        ...JSON.parse(stored)
    };
}

// Save settings
export function saveSettings(updates) {
    const settings = {
        ...getSettingsWithoutRecursion(),
        ...updates
    };

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    return settings;
}

// Helpper that get the stored settings and fill missing prop with default 
function getSettingsWithoutRecursion() {
    const stored = localStorage.getItem(SETTINGS_KEY);

    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : { ...defaultSettings };
}

// export function applyTheme(theme) {
//     document.documentElement.classList.toggle(
//         "dark-theme",
//         theme === "dark"
//     );
// }


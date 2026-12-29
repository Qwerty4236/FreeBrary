import { shakeElement } from "../animations/core/shake.js";
import { loginToApp } from "../services/clientService.js";
import { createSession } from "../services/sessionService.js";
import { getSession } from "../services/sessionService.js";

export function initLogin() {
    const form = document.querySelector(".form form");
    const emailInput = document.querySelector("#email");
    const passwordInput = document.querySelector("#password");
    const error = document.querySelector(".error");

    if(getSession()){
        window.location.href = "/app/dashboard";
    }

    if (!form || !emailInput || !passwordInput) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const client = loginToApp(emailInput.value, passwordInput.value); // it return a client

        if (!client) {
            if (error) error.textContent = "Invalid email or password";
            shakeElement(passwordInput)
            shakeElement(emailInput)
            return;
        }

        createSession(client.role, client.id);

        window.location.href = "/app/dashboard";
    });
}
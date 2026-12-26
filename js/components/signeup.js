import { PasswordCheckCreate } from "../utils/inputCheck.js";
import { createClient } from "../services/clientService.js";
import { shakeElement } from "../animations/core/shake.js";

export function initSignup() {
    const form = document.querySelector(".form form");
    const passwordInput = document.querySelector("#password");
    const emailInput = document.querySelector("#email");
    const error=document.querySelector(".error")
    
    
    if (!form || !passwordInput || !emailInput) {
      console.error("an element isn't init")
      return
    };

    passwordInput.addEventListener("input", () => {
      PasswordCheckCreate(passwordInput);
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const isPasswordValid = PasswordCheckCreate(passwordInput);

        if (!isPasswordValid) {
          if (error) error.textContent="Error: Password not valide"
          shakeElement(passwordInput)
          return;
        }
        
        const email = emailInput.value.trim();
        
        if (!email) {
          if (error) error.textContent="Error: email empty"
          shakeElement(emailInput)
          return;
        }

        if(createClient(email, passwordInput.value)){
          window.location.href = "/app/dashboard";
        }else{
          error.textContent="Error: email already taken"
          shakeElement(emailInput)

        }
    });
}
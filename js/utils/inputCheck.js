export function PasswordCheckCreate(input) {
    const lengther = document.querySelector("#password-check .length"); // list items
    const upper = document.querySelector("#password-check .upper");
    const lower = document.querySelector("#password-check .lower");
    const number = document.querySelector("#password-check .number");
    const alpha = document.querySelector("#password-check .alpha");

    const password = input.value; // the Input

    const checks = { // checks as bool
        length: password.length >= 15,
        upper: /[A-Z]/.test(password), // regEx testing return true if true (wtf is this formulation of words XD)
        lower: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        alpha: /[^a-zA-Z0-9\s]/.test(password)
    };

    lengther?.classList.toggle("correct-li", checks.length); // look if not null with ? 
    upper?.classList.toggle("correct-li", checks.upper);
    lower?.classList.toggle("correct-li", checks.lower);
    number?.classList.toggle("correct-li", checks.number);
    alpha?.classList.toggle("correct-li", checks.alpha);        

    return Object.values(checks).every(check => check); // we got inside of checks only bool 
    // result the every func take a test and return true if all elem passes the test
}

// export function EmailCheck(input){
//     const email = input.value;
//     const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\$/
// }
export function getSession() {
    return JSON.parse(localStorage.getItem("session"));
}

export function createSession(userRole, id) {
    const sessionUser = {
        role: userRole,
        id
    };

    localStorage.setItem("session", JSON.stringify(sessionUser));
}

export function deleteSession() {
    localStorage.removeItem("session");
}
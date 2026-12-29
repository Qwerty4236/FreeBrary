// Get session
export function getSession() {
    return JSON.parse(localStorage.getItem("session"));
}

// Create a ssession
export function createSession(userRole, id) {
    const sessionUser = {
        role: userRole,
        id
    };

    localStorage.setItem("session", JSON.stringify(sessionUser));
}

// Delete a session
export function deleteSession() {
    localStorage.removeItem("session");
}
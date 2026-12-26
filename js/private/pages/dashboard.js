import { getClients } from "../../services/clientService.js";
import { getBooks } from "../../services/bookService.js";
import {
    getCurrentLoans,
    getOverduLoans
} from "../../services/loanService.js";

export function initDashboard() {
    const users = getClients().filter(
        client => client.role === "member"
    );


    const books = getBooks();
    const loans = getCurrentLoans();
    const overdues = getOverduLoans();

    document.querySelector("#user-stat").textContent = users.length;
    document.querySelector("#book-stat").textContent = books.length;
    document.querySelector("#loan-stat").textContent = loans.length;
    document.querySelector("#overdue-stat").textContent = overdues.length;
}
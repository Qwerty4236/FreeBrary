import { getBooks } from "../../../services/bookService.js";
import { getClients } from "../../../services/clientService.js";
import {
    getLoanStatus,
    returnBook
} from "../../../services/loanService.js";


export function initAdminLoans(loans) {
    const container = document.querySelector("#loans-container");

    const books = getBooks();
    const clients = getClients();

    container.innerHTML = loans.map(loan => {
        const book = books.find(book => book.id === loan.bookId);
        const member = clients.find(client => client.id === loan.memberId);

        if (!book || !member) return "";

        const status = getLoanStatus(loan);

        return `
            <article class="loan-card">
                <h3>${book.title}</h3>
                <p>Member: ${member.email}</p>
                <p>Borrowed: ${new Date(loan.borrowedAt).toLocaleDateString('en-GB', {day: '2-digit',month: '2-digit',year: 'numeric',})}</p>
                <p>Due: ${new Date(loan.dueAt).toLocaleDateString('en-GB', {day: '2-digit',month: '2-digit',year: 'numeric',})}</p>

                <span class="status status-${status}">${status}</span>

                ${status !== "returned" ? `
                    <button class="return-btn" data-loan-id="${loan.id}">
                        Mark as returned
                    </button>
                ` : ""}
            </article>
        `;
    }).join("");

    container.addEventListener("click", event => {
        const button = event.target.closest(".return-btn");

        if (!button) return;

        returnBook(button.dataset.loanId);
        initAdminLoans(
            JSON.parse(localStorage.getItem("loans")) || []
        );
    });
}
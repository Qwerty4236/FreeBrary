import { getBooks } from "../../../services/bookService.js";
import { getLoanStatus } from "../../../services/loanService.js";

export function initMemberLoans(loans, memberId) {
    const container = document.querySelector("#loans-container");
    document.querySelector("#add-loan-form")?.remove();
    
    const books = getBooks();

    const memberLoans = loans.filter(
        loan => loan.memberId === memberId
    );

    container.innerHTML = memberLoans.map(loan => {
        const book = books.find(book => book.id === loan.bookId);

        if (!book) return "";

        const status = getLoanStatus(loan);

        return `
            <article class="loan-card">
                <h3>${book.title}</h3>
                <p>${book.author}</p>
                <p>Borrowed: ${new Date(loan.borrowedAt).toLocaleDateString()}</p>
                <p>Due: ${new Date(loan.dueAt).toLocaleDateString()}</p>
                <span class="status status-${status}">${status}</span>
            </article>
        `;
    }).join("");
}
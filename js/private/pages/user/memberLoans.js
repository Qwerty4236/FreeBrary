import { getBooks } from "../../../services/bookService.js";
import { getLoanStatus } from "../../../services/loanService.js";
import { paginate, renderPagination } from "../../../utils/pagination.js";

export function initMemberLoans(loans, memberId) {
    const container = document.querySelector("#loans-container");
    const paginationContainer = document.querySelector("#loans-pagination");
    let currentPage = 1;
    const pageSize = 5;

    document.querySelector("#add-loan-form")?.remove();

    const books = getBooks();
    // get only the loans belonging to this member
    const memberLoans = loans.filter(loan => loan.memberId === memberId);

    function render() {
        // get the loans corresponding to the current page
        const pagination = paginate(memberLoans, currentPage, pageSize);

        // update currentPage in case it exceeds the available pages
        currentPage = pagination.currentPage;

        // render only the loans of the current page
        container.innerHTML = pagination.items.map(loan => {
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

        // render pagination controls
        renderPagination(paginationContainer, pagination, (newPage) => {
            currentPage = newPage;
            render();
        });
    }

    // initial render
    render();
}
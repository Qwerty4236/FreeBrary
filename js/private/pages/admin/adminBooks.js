import {
    getBooks,
    searchBooks
} from "../../../services/bookService.js";

import { getBorrowedCopies } from "../../../services/loanService.js";

export function initAdminBooks() {
    const container = document.querySelector("#books-container");
    const actions = document.querySelector("#books-actions");
    const searchInput = document.querySelector("#books-search");
    const filterSelect = document.querySelector("#books-filter");

    if (!container || !actions) {
        console.error("Books page elements not found.");
        return;
    }

    // Add Book button
    actions.innerHTML = `
        <button id="add-book-btn" class="primary-button">
            + Add book
        </button>
    `;

    function render(books) {
        container.innerHTML = "";

        if (books.length === 0) {
            container.innerHTML = `
                <p class="empty-state">No books found.</p>
            `;
            return;
        }

        books.forEach(book => {
            const borrowedCopies = getBorrowedCopies(book.id);
            const availableCopies = book.totalCopies - borrowedCopies;

            const card = document.createElement("article");
            card.className = "book-card";

            card.innerHTML = `
                <div class="book-cover">
                    ${
                        book.cover
                            ? `<img src="${book.cover}" alt="${book.title} cover">`
                            : `<div class="cover-placeholder">No cover</div>`
                    }
                </div>

                <div class="book-info">
                    <h3>${book.title}</h3>
                    <p>${book.author || "Unknown author"}</p>
                    <p>ISBN: ${book.isbn || "N/A"}</p>
                    <p>Copies: ${availableCopies}/${book.totalCopies}</p>
                </div>

                <div class="book-management">
                    <button class="edit-book" data-id="${book.id}">
                        Edit
                    </button>

                    <button class="delete-book" data-id="${book.id}">
                        Delete
                    </button>
                </div>
            `;

            container.appendChild(card);
        });
    }

    function applyFilters() {
        const query = searchInput?.value.trim().toLowerCase() || "";
        const genre = filterSelect?.value || "all";

        const books = searchBooks(query);

        const filteredBooks = books.filter(book =>
            genre === "all" ||
            book.genre?.some(item => item.toLowerCase() === genre)
        );

        render(filteredBooks);
    }

    searchInput?.addEventListener("input", applyFilters);
    filterSelect?.addEventListener("change", applyFilters);

    container.addEventListener("click", event => {
        const editButton = event.target.closest(".edit-book");
        const deleteButton = event.target.closest(".delete-book");

        if (editButton) {
            console.log("Edit book:", editButton.dataset.id);
        }

        if (deleteButton) {
            console.log("Delete book:", deleteButton.dataset.id);
        }
    });

    actions.querySelector("#add-book-btn").addEventListener("click", () => {
        console.log("Add book");
    });

    render(getBooks());
}
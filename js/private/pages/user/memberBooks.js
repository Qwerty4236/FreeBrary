// I fucking hate that shit 9 fucking hour
export function initMemberBooks(books) {
    const container = document.querySelector("#books-container");
    const searchInput = document.querySelector("#books-search");
    const filterSelect = document.querySelector("#books-filter");
    const actions = document.querySelector("#books-actions");

    if (!container) return;

    // Members don't need management actions.
    actions?.replaceChildren();

    function render(filteredBooks) {
        container.innerHTML = "";

        if (filteredBooks.length === 0) {
            container.innerHTML = `
                <p class="empty-state">No books found.</p>
            `;
            return;
        }

        filteredBooks.forEach(book => {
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
                    <p>${book.genre?.join(", ") || "Uncategorized"}</p>
                    <span>
                        ${book.availableCopies > 0
                            ? `${book.availableCopies} available`
                            : "Unavailable"}
                    </span>
                </div>

                <button
                    class="book-details"
                    data-book-id="${book.id}"
                >
                    View details
                </button>
            `;

            container.appendChild(card);
        });
    }

    function applyFilters() {
        const query = searchInput?.value.trim().toLowerCase() || "";
        const genre = filterSelect?.value || "all";

        const filteredBooks = books.filter(book => {
            const matchesSearch =
                book.title?.toLowerCase().includes(query) ||
                book.author?.toLowerCase().includes(query) ||
                book.isbn?.includes(query);

            const matchesGenre =
                genre === "all" ||
                book.genre?.some(item => item.toLowerCase() === genre);

            return matchesSearch && matchesGenre;
        });

        render(filteredBooks);
    }

    searchInput?.addEventListener("input", applyFilters);
    filterSelect?.addEventListener("change", applyFilters);

    render(books);
}
import {
  getAvailableCopies,
  searchBooks,
} from "../../../services/bookService.js";

import { paginate, renderPagination } from "../../../utils/pagination.js";

// I fucking hate that shit 9 fucking hour
export function initMemberBooks() {
  const container = document.querySelector("#books-container");
  const searchInput = document.querySelector("#books-search");
  const filterSelect = document.querySelector("#books-sort");
  const actions = document.querySelector("#books-actions");
  const paginationContainer = document.querySelector("#books-pagination");
  let currentPage = 1;
  const pageSize = 10;

  if (!container) return;

  // Members don't need management actions.
  actions?.replaceChildren();

  function render(filteredBooks) {
    container.innerHTML = "";

    if (filteredBooks.length === 0) {
      container.innerHTML = `<p class="empty-state">No books found.</p>`;
      paginationContainer.replaceChildren();
      currentPage = 1;
      return;
    }
    const pagination = paginate(filteredBooks, currentPage, pageSize);

    currentPage = pagination.currentPage;

    pagination.items.forEach((book) => {
      const card = document.createElement("article");
      card.className = "book-card";

      const cover = document.createElement("div");
      cover.className = "book-cover";

      if (book.cover) {
        const image = document.createElement("img");
        image.src = book.cover;
        image.alt = `${book.title || "Book"} cover`;
        cover.append(image);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "cover-placeholder";
        placeholder.textContent = "No cover";
        cover.append(placeholder);
      }

      const info = document.createElement("div");
      info.className = "book-info";

      const title = document.createElement("h3");
      title.textContent = book.title || "Untitled";

      const author = document.createElement("p");
      author.textContent = book.author || "Unknown author";

      const genre = document.createElement("p");
      genre.textContent = Array.isArray(book.genre)
        ? book.genre.join(", ")
        : "Uncategorized";

      const available = getAvailableCopies(book.id);
      const availability = document.createElement("span");

      availability.textContent =
        available > 0 ? `${available} available` : "Unavailable";

      info.append(title, author, genre, availability);

      card.append(cover, info);
      container.appendChild(card);
    });
    renderPagination(paginationContainer, pagination, (page) => {
      currentPage = page;
      render(filteredBooks);
    });
  }

  function applyFilters() {
    const query = searchInput?.value.trim().toLowerCase() || "";
    const sort = filterSelect?.value || "title-asc";

    const books = searchBooks(query);
    const [property, direction] = sort.split("-");

    const sortedBooks = [...books].sort((a, b) => {
      let valueA = a[property] ?? "";
      let valueB = b[property] ?? "";

      // Handle genre arrays
      if (Array.isArray(valueA)) valueA = valueA.join(", ");
      if (Array.isArray(valueB)) valueB = valueB.join(", ");

      // Handle numbers
      if (typeof valueA === "number" && typeof valueB === "number") {
        return direction === "asc" ? valueA - valueB : valueB - valueA;
      }

      // Handle strings
      valueA = String(valueA).toLowerCase();
      valueB = String(valueB).toLowerCase();

      return direction === "asc"
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
    });

    render(sortedBooks);
  }

  filterSelect?.addEventListener("change", () => {
    currentPage = 1;
    applyFilters();
  });

  searchInput?.addEventListener("input", () => {
    currentPage = 1;
    applyFilters();
  });

  applyFilters();
}

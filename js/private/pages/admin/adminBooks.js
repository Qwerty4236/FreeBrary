import {
  getBooks,
  searchBooks,
  getAvailableCopies,
  createBook,
  updateBook,
  deleteBook,
  searchBookByISBN,
  saveBookFromMetadata,
} from "../../../services/bookService.js";

import { stopLenis, startLenis } from "../../../animations/lenis.js";

import { paginate, renderPagination } from "../../../utils/pagination.js";

export function initAdminBooks() {
  const container = document.querySelector("#books-container");
  const actions = document.querySelector("#books-actions");
  const searchInput = document.querySelector("#books-search");
  const sortSelect = document.querySelector("#books-sort");
  const paginationContainer = document.querySelector("#books-pagination");
  let currentPage = 1;
  const pageSize = 10;

  if (!container || !actions) {
    console.error("Books page elements not found.");
    return;
  }

  let pendingBook = null;

  // --------------------------------------Add button-------------------------------------
  actions.innerHTML = `
        <button id="add-book-btn" class="primary-button">+ Add book</button>
    `;

  // ---------------------------Modal-------------------------------
  const modal = document.createElement("div");
  modal.className = "book-modal";
  modal.id = "book-modal";

  modal.innerHTML = `
        <div class="book-modal-content" data-lenis-prevent>
            <button type="button" class="modal-close" aria-label="Close">
                X
            </button>
            <div id="book-modal-body"></div>
        </div>
    `;
  document.body.appendChild(modal);

  const modalBody = modal.querySelector("#book-modal-body");

  function openModal(content) {
    stopLenis();
    modalBody.innerHTML = content;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    pendingBook = null;
    startLenis();
  }

  modal.querySelector(".modal-close").addEventListener("click", closeModal);

  // -------------------------------- Modal event Listner ---------------------------
  // explanation: the modal is like a popup we add to the page, this modal is made for adding books manually or with an isbn with a call api
  // from openLibrary.org api by the internet archive for the methodes i call them from my pre-made function from bookService.js

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal(); // if we click the modal we close
    // it might look conter intuitif but myy code is very clear the modal is the black space with opacity
    // modal-content is the actual content

    if (event.target.closest("#manual-choice")) {
      showManualForm();
    }

    if (event.target.closest("#isbn-choice")) {
      showISBNForm();
    }

    if (event.target.closest("#back-to-choices")) {
      showAddChoices();
    }

    if (event.target.closest("#retry-isbn")) {
      showISBNForm();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  // Render books
  function render(books) {
    container.innerHTML = "";

    // If we have no books
    if (books.length === 0) {
      container.innerHTML = `<p class="empty-state">No books found.</p>`;
      paginationContainer.replaceChildren();
      currentPage = 1;
      return;
    }
    const pagination = paginate(books, currentPage, pageSize);

    currentPage = pagination.currentPage;

    pagination.items.forEach((book) => {
      //We create an article for each book as a container for all information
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

      const isbn = document.createElement("p");
      isbn.textContent = `ISBN: ${book.isbn || "N/A"}`;

      const copies = document.createElement("p");
      copies.textContent = `Copies: ${getAvailableCopies(book.id)}/${book.totalCopies}`;

      info.append(title, author, isbn, copies); // We add all elements in info div

      const management = document.createElement("div");
      management.className = "book-management";

      const edit = document.createElement("button");
      edit.className = "edit-book";
      edit.dataset.id = book.id;
      edit.textContent = "Edit";

      const remove = document.createElement("button");
      remove.className = "delete-book";
      remove.dataset.id = book.id;
      remove.textContent = "Delete";

      management.append(edit, remove);
      card.append(cover, info, management); // We add the image/placeholder cover infos and buttons to the article
      container.append(card); // We add the card to the container
    });
    renderPagination(paginationContainer, pagination, (page) => {
      currentPage = page;
      render(books);
    });
  }

  function applyFilters() {
    // this was hard but i'll try to explain it
    // this function fillters the books by the select #books-sort and will render with render( an array of sorted books )
    const query = searchInput?.value.trim().toLowerCase() || "";
    const sort = sortSelect?.value || "title-asc"; // we get the value of the select

    const books = searchBooks(query); // if we got a searche in the input it will return them as an array
    const [property, direction] = sort.split("-"); // split the sort cause it is in this form
    // property(author-title-totalCopies-publicationYear)-direction(asc or desc)

    const sortedBooks = [...books].sort((a, b) => {
      //we use spread operator for a fake copie and make the sort
      // a and b are book type
      let valueA = a[property] ?? ""; // prevent error from null or undifined
      let valueB = b[property] ?? "";

      if (typeof valueA === "number" && typeof valueB === "number") {
        return direction === "asc" ? valueA - valueB : valueB - valueA;
      }

      if (Array.isArray(valueA)) valueA = valueA.join(", ");
      if (Array.isArray(valueB)) valueB = valueB.join(", ");

      valueA = String(valueA).toLowerCase();
      valueB = String(valueB).toLowerCase();

      return direction === "asc"
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
      // Se do a comparaison base on direction asc from low to bigger
    });

    render(sortedBooks); // then render the sorted book based on the return
  }

  function showAddChoices() {
    openModal(`
            <h2>Add a book</h2>
            <p>Choose how you want to add a book.</p>

            <div class="add-book-choices">
                <button type="button" id="manual-choice" class="add-book-choice">
                    <span class="choice-icon">✎</span>
                    <span>
                        <strong>Add manually</strong>
                        <small>Enter the book information yourself.</small>
                    </span>
                </button>

                <button type="button" id="isbn-choice" class="add-book-choice">
                    <span class="choice-icon">⌕</span>
                    <span>
                        <strong>Use ISBN</strong>
                        <small>Retrieve book information automatically.</small>
                    </span>
                </button>
            </div>
        `);
  }

  function showManualForm() {
    openModal(`
            <h2>Add manually</h2>

            <form id="manual-book-form" class="book-form">
                <label>
                    Title *
                    <input name="title" type="text" required>
                </label>

                <label>
                    Author *
                    <input name="author" type="text" required>
                </label>

                <label>
                    ISBN
                    <input name="isbn" type="text">
                </label>

                <label>
                    Genre
                    <input name="genre" type="text" placeholder="Fiction, Fantasy...">
                </label>

                <label>
                    Publisher
                    <input name="publisher" type="text">
                </label>

                <label>
                    Publication year
                    <input name="publicationYear" type="number">
                </label>

                <label>
                    Number of copies *
                    <input name="totalCopies" type="number" min="1" value="1" required>
                </label>

                <label>
                    Cover image URL
                    <input name="cover" type="url">
                </label>

                <p class="modal-error" id="manual-error"></p>

                <div class="modal-actions">
                    <button type="button" class="secondary-button" id="back-to-choices">
                        Back
                    </button>
                    <button type="submit" class="primary-button">
                        Save book
                    </button>
                </div>
            </form>
        `);
  }

  function showISBNForm() {
    openModal(`
            <h2>Add using ISBN</h2>
            <p>Enter the book's ISBN to retrieve its information.</p>

            <form id="isbn-book-form" class="book-form">
                <label>
                    ISBN
                    <input
                        name="isbn"
                        type="text"
                        placeholder="9780140328721"
                        required
                    >
                </label>

                <p class="modal-error" id="isbn-error"></p>

                <div class="modal-actions">
                    <button type="button" class="secondary-button" id="back-to-choices">
                        Back
                    </button>
                    <button type="submit" class="primary-button" id="isbn-submit">
                        Search book
                    </button>
                </div>
            </form>
        `);
  }

  function showBookPreview(book) {
    openModal(`
            <h2>Review book information</h2>

            <div class="book-preview">
                ${
                  book.cover
                    ? `<img src="${escapeHTML(book.cover)}" alt="Book cover">`
                    : `<div class="cover-placeholder">No cover</div>`
                }

                <div class="book-preview-info">
                    <h3>${escapeHTML(book.title)}</h3>
                    <p>${escapeHTML(book.author)}</p>
                    <p>ISBN: ${escapeHTML(book.isbn)}</p>
                    <p>${escapeHTML(book.publisher || "Unknown publisher")}</p>
                    <p>${book.publicationYear || "Publication year unknown"}</p>
                </div>
            </div>

            <form id="confirm-isbn-form" class="book-form">
                <label>
                    Number of copies
                    <input type="number" name="copies" min="1" value="1" required>
                </label>

                <p class="modal-error" id="preview-error"></p>

                <div class="modal-actions">
                    <button type="button" class="secondary-button" id="retry-isbn">
                        Back
                    </button>
                    <button type="submit" class="primary-button">
                        Confirm and add
                    </button>
                </div>
            </form>
        `);
  }

  // Form submissions form the modal
  modal.addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.target; // Get the form
    const formData = new FormData(form); // We get the form data
    // form data is like if you do GET or POST in php it will get data from a form input by name and save them
    // IMPORTANT: I dont remeber very well about it but this is a more basic explanation

    // Manual creation
    if (form.id === "manual-book-form") {
      try {
        createBook({
          title: formData.get("title"),
          author: formData.get("author"),
          isbn: formData.get("isbn"),
          genre: formData
            .get("genre")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          publisher: formData.get("publisher"),
          publicationYear: formData.get("publicationYear"),
          totalCopies: formData.get("totalCopies"),
          cover: formData.get("cover"),
        }); //creat and push the book

        closeModal();
        currentPage = 1;
        applyFilters();
      } catch (error) {
        modal.querySelector("#manual-error").textContent = error.message;
      }
    }

    // ISBN search
    if (form.id === "isbn-book-form") {
      const isbn = formData.get("isbn").trim();
      const submitButton = form.querySelector("#isbn-submit");
      const errorElement = form.querySelector("#isbn-error");

      submitButton.disabled = true;
      submitButton.textContent = "Searching...";

      try {
        pendingBook = await searchBookByISBN(isbn); // await for api response
        showBookPreview(pendingBook); // preview of the pending book
      } catch (error) {
        errorElement.textContent = error.message;
        submitButton.disabled = false;
        submitButton.textContent = "Search book";
      }
    }

    // ISBN confirmation
    if (form.id === "confirm-isbn-form") {
      if (!pendingBook) return;

      try {
        saveBookFromMetadata(pendingBook, formData.get("copies")); // after the pending book is geted we save it and push it to localstorage

        closeModal();
        applyFilters();
      } catch (error) {
        modal.querySelector("#preview-error").textContent = error.message;
      }
    }
  });

  // Edit and delete
  container.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-book");
    const deleteButton = event.target.closest(".delete-book");

    if (editButton) {
      // I find it convinient to use alert promt and confirm to edit and not to use another time the modal
      const book = getBooks().find((item) => item.id === editButton.dataset.id);
      if (!book) return;

      const title = prompt("Book title:", book.title);
      if (title === null) return;

      const author = prompt("Author:", book.author);
      if (author === null) return;

      const totalCopies = prompt("Total copies:", book.totalCopies);
      if (totalCopies === null) return;

      const copies = Number(totalCopies);

      if (
        !title.trim() ||
        !author.trim() ||
        !Number.isInteger(copies) ||
        copies < 0
      ) {
        alert("Please enter valid book information.");
        return;
      }

      try {
        updateBook(book.id, {
          title: title.trim(),
          author: author.trim(),
          totalCopies: copies,
        });

        applyFilters();
      } catch (error) {
        alert(error.message);
      }
    }

    if (deleteButton) {
      if (!confirm("Are you sure you want to delete this book?")) return;

      try {
        deleteBook(deleteButton.dataset.id);
        applyFilters();
      } catch (error) {
        alert(error.message);
      }
    }
  });

  actions
    .querySelector("#add-book-btn")
    .addEventListener("click", showAddChoices);

  sortSelect?.addEventListener("change", () => {
    currentPage = 1;
    applyFilters();
  });

  searchInput?.addEventListener("input", () => {
    currentPage = 1;
    applyFilters();
  });

  applyFilters();
}

function escapeHTML(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
}

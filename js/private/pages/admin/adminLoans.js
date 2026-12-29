import { getBooks } from "../../../services/bookService.js";
import { getClients } from "../../../services/clientService.js";
import { paginate, renderPagination } from "../../../utils/pagination.js";

import {
  getLoans,
  getLoanStatus,
  returnBook,
  createLoan,
  getBorrowedCopies,
} from "../../../services/loanService.js";

export function initAdminLoans() {
  const container = document.querySelector("#loans-container");
  const filterSelect = document.querySelector("#loans-filter");
  const searchInput = document.querySelector("#loans-search");
  const form = document.querySelector("#add-loan-form");
  const memberSelect = document.querySelector("#loan-member");
  const bookSelect = document.querySelector("#loan-book");
  const durationSelect = document.querySelector("#loan-duration");
  const errorElement = document.querySelector("#loan-form-error");
  const paginationContainer = document.querySelector("#loans-pagination");
  let currentPage = 1;
  const pageSize = 5;

  if (!container) {
    console.error("Loans container not found.");
    return;
  }

  function render() {
    const loans = getLoans();
    const books = getBooks();
    const clients = getClients();

    const filter = filterSelect?.value || "all";
    const query = searchInput?.value.trim().toLowerCase() || "";

    container.replaceChildren();

    const filteredLoans = loans.filter((loan) => {
      const book = books.find((item) => item.id === loan.bookId);
      const member = clients.find((item) => item.id === loan.memberId);

      if (!book || !member) return false;

      const status = getLoanStatus(loan);

      const matchesStatus = filter === "all" || status === filter;

      const matchesSearch =
        book.title.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });

    if (filteredLoans.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No loans found.";
      container.append(empty);
      return;
    }
    const pagination = paginate(filteredLoans, currentPage, pageSize);

    currentPage = pagination.currentPage;

    pagination.items.forEach((loan) => {
      const book = books.find((item) => item.id === loan.bookId);
      const member = clients.find((item) => item.id === loan.memberId);

      const status = getLoanStatus(loan);

      const card = document.createElement("article");
      card.className = "loan-card";

      const title = document.createElement("h3");
      title.textContent = book.title;

      const email = document.createElement("p");
      email.textContent = `Member: ${member.email}`;

      const borrowed = document.createElement("p");
      borrowed.textContent = `Borrowed: ${new Date(loan.borrowedAt).toLocaleDateString("en-GB")}`;

      const due = document.createElement("p");
      due.textContent = `Due: ${new Date(loan.dueAt).toLocaleDateString("en-GB")}`;

      const statusElement = document.createElement("span");
      statusElement.className = `status status-${status}`;
      statusElement.textContent = status;

      card.append(title, email, borrowed, due, statusElement);

      if (status !== "returned") {
        const button = document.createElement("button");
        button.className = "return-btn";
        button.dataset.loanId = loan.id;
        button.textContent = "Mark as returned";

        card.append(button);
      }

      container.append(card);
    });
    renderPagination(paginationContainer, pagination, (page) => {
      currentPage = page;
      render();
    });
  }

  function populateForm() {
    const members = getClients().filter((client) => client.role === "member");

    const books = getBooks();

    memberSelect.innerHTML = `
        <option value="">Select a member</option>
        ${members
          .map(
            (member) => `
            <option value="${member.id}">
                ${member.email}
            </option>
        `,
          )
          .join("")}
    `;

    bookSelect.innerHTML = `
    <option value="">Select a book</option>
    ${books
      .map((book) => {
        const borrowedCopies = getBorrowedCopies(book.id);
        const availableCopies = book.totalCopies - borrowedCopies;

        return `
            <option
                value="${book.id}"
                ${availableCopies <= 0 ? "disabled" : ""}
            >
                ${book.title} (${availableCopies} available)
            </option>
        `;
      })
      .join("")}
`;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const memberId = memberSelect.value;
    const bookId = bookSelect.value;
    const duration = Number(durationSelect.value);

    errorElement.textContent = "";

    try {
      createLoan(bookId, memberId, duration);

      form.reset();
      durationSelect.value = "14";

      populateForm();
      render();
    } catch (error) {
      errorElement.textContent = error.message;
    }
  });

  filterSelect?.addEventListener("change", () => {
    currentPage = 1;
    render();
  });

  searchInput?.addEventListener("input", () => {
    currentPage = 1;
    render();
  });

  container.addEventListener("click", (event) => {
    const button = event.target.closest(".return-btn");

    if (!button || !container.contains(button)) return;

    try {
      returnBook(button.dataset.loanId);
      populateForm();
      render();
    } catch (error) {
      console.error("Could not return book:", error);
      alert(error.message);
    }
  });

  populateForm();
  render();
}

import { getSession } from "../../../services/sessionService.js";
import { getBooks } from "../../../services/bookService.js";
import Chart from "chart.js/auto";

import {
  getLoans,
  getMemberLoans,
  getLoanStatus,
} from "../../../services/loanService.js";

export function initMemberDashboard() {
  const session = getSession();

  if (!session) return;

  const books = getBooks();
  const allLoans = getLoans();
  const memberLoans = getMemberLoans(session.id);

  // Personal loan statistics
  const activeLoans = memberLoans.filter(
    (loan) => getLoanStatus(loan) === "active",
  );

  const overdueLoans = memberLoans.filter(
    (loan) => getLoanStatus(loan) === "overdue",
  );

  const returnedLoans = memberLoans.filter(
    (loan) => getLoanStatus(loan) === "returned",
  );

  document.querySelector("#total-loans").textContent = memberLoans.length;

  document.querySelector("#active-loans").textContent = activeLoans.length;

  document.querySelector("#returned-loans").textContent = returnedLoans.length;

  document.querySelector("#overdue-loans").textContent = overdueLoans.length;

  // Best sellers: books with the highest number of loans
  const borrowCounts = {};

  allLoans.forEach((loan) => {
    borrowCounts[loan.bookId] = (borrowCounts[loan.bookId] || 0) + 1;
  });

  const bestSellers = books
    .map((book) => ({
      ...book,
      borrowCount: borrowCounts[book.id] || 0,
    }))
    .filter((book) => book.borrowCount > 0)
    .sort((a, b) => b.borrowCount - a.borrowCount)
    .slice(0, 5);

  renderBookList("#best-sellers", bestSellers);

  // Trending: books borrowed during the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentCounts = {};

  allLoans.forEach((loan) => {
    const borrowedDate = new Date(loan.borrowedAt);

    if (borrowedDate >= thirtyDaysAgo) {
      recentCounts[loan.bookId] = (recentCounts[loan.bookId] || 0) + 1;
    }
  });

  const trendingBooks = books
    .map((book) => ({
      ...book,
      recentCount: recentCounts[book.id] || 0,
    }))
    .filter((book) => book.recentCount > 0)
    .sort((a, b) => b.recentCount - a.recentCount)
    .slice(0, 5);

  renderBookList("#trending-books", trendingBooks);

  // Favorite genres: based on the member's borrowing history
  const genreCounts = {};

  memberLoans.forEach((loan) => {
    const book = books.find((book) => book.id === loan.bookId);

    if (!book) return;

    (book.genre || []).forEach((genre) => {
      const name = genre.trim();

      if (!name) return;

      genreCounts[name] = (genreCounts[name] || 0) + 1;
    });
  });

  const favoriteGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  renderGenresChart(favoriteGenres);
}

// Render book lists
function renderBookList(selector, books) {
  const container = document.querySelector(selector);

  if (!container) return;

  container.replaceChildren();

  if (books.length === 0) {
    container.textContent = "No data available yet.";
    return;
  }

  books.forEach((book) => {
    const item = document.createElement("article");
    item.className = "dashboard-book";

    const title = document.createElement("h4");
    title.textContent = book.title;

    const author = document.createElement("p");
    author.textContent = book.author || "Unknown author";

    const count = document.createElement("span");
    count.textContent = `${book.borrowCount ?? book.recentCount} loans`;

    item.append(title, author, count);
    container.appendChild(item);
  });
}

// Render favorite genres
let genreChart = null;

function renderGenresChart(genres) {
  const canvas = document.querySelector("#genre-chart");
  const select = document.querySelector("#genre-chart-type");
  const emptyMessage = document.querySelector("#genre-chart-empty");
  const wrapper = document.querySelector("#genre-chart-wrapper");

  if (!canvas || !select || !emptyMessage || !wrapper) return;

  // Minimum data requirements
  const totalLoans = genres.reduce((total, [, count]) => total + count, 0);

  const hasEnoughData = genres.length >= 3 && totalLoans >= 5;

  if (!hasEnoughData) {
    wrapper.hidden = true;
    select.hidden = true;
    emptyMessage.hidden = false;

    genreChart?.destroy();
    genreChart = null;

    return;
  }

  wrapper.hidden = false;
  select.hidden = false;
  emptyMessage.hidden = true;

  function createChart(type) {
    genreChart?.destroy();

    genreChart = new Chart(canvas, {
      type,

      data: {
        labels: genres.map(([genre]) => genre),

        datasets: [
          {
            data: genres.map(([, count]) => count),
            backgroundColor: [
              "#E76F51",
              "#2A9D8F",
              "#E9C46A",
              "#457B9D",
              "#9B5DE5",
              "#F15BB5",
            ],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            position: "bottom",
          },

          tooltip: {
            callbacks: {
              label(context) {
                return `${context.label}: ${context.raw} loans`;
              },
            },
          },
        },
      },
    });
  }

  // Initial chart
  createChart(select.value);

  // Change between Pie and Doughnut
  select.addEventListener(
    "change",
    () => {
      createChart(select.value);
    },
    { once: false },
  );
}

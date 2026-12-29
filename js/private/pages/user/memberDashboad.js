import { getSession } from "../../../services/sessionService.js";
import { getBooks } from "../../../services/bookService.js";
import Chart from "chart.js/auto";

import {
  getLoans,
  getMemberLoans,
  getLoanStatus,
} from "../../../services/loanService.js";

// IMPORTANT: the only thing i use ai for like 90% of it is chart creation cause i hate that shit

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

  allLoans.forEach((loan) => { // for each we add the counter for this book
    const borrowedDate = new Date(loan.borrowedAt);

    if (borrowedDate >= thirtyDaysAgo) {
      recentCounts[loan.bookId] = (recentCounts[loan.bookId] || 0) + 1;
    }
  });

  const trendingBooks = books
    .map((book) => ({ // we map the book and we give recent count we filter to get the books with a 
    // count > 0 then sort from high to low then slice to get only 5
      ...book,
      recentCount: recentCounts[book.id] || 0,
    })).filter((book) => book.recentCount > 0)
    .sort((a, b) => b.recentCount - a.recentCount).slice(0, 5);

  renderBookList("#trending-books", trendingBooks); // make the cards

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

    // console.log(memberLoans);
  
  renderGenresChart(favoriteGenres);
  if (memberLoans.length>0) {
    renderMemberLoansChart(memberLoans);
  }
  else{
    document.querySelector("#loans-year-filter").style.display='none'
    document.querySelector("#loans-month-filter").style.display='none'
    document.querySelector(".tube-chart-container").style.display='none'
  }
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

let memberLoansChart = null;

function renderMemberLoansChart(memberLoans) {
  const canvas = document.querySelector("#member-loans-chart");
  const yearFilter = document.querySelector("#loans-year-filter");
  const monthFilter = document.querySelector("#loans-month-filter");

  if (!canvas || !yearFilter || !monthFilter) return;

  // Extract available years from borrowing history.
  const years = [
    ...new Set(
      memberLoans
        .map((loan) => new Date(loan.borrowedAt).getFullYear())
        .filter(Number.isFinite),
    ),
  ].sort((a, b) => b - a);

  // Populate year filter.
  yearFilter.replaceChildren();

  const allYearsOption = document.createElement("option");
  allYearsOption.value = "all";
  allYearsOption.textContent = "All years";
  yearFilter.appendChild(allYearsOption);

  years.forEach((year) => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearFilter.appendChild(option);
  });

  // Render chart according to selected filters.
  function updateChart() {
    const selectedYear = yearFilter.value;
    const selectedMonth = monthFilter.value;

    // Filter loans according to selected year and month.
    const filteredLoans = memberLoans.filter((loan) => {
      const date = new Date(loan.borrowedAt);

      if (isNaN(date.getTime())) return false;

      const yearMatches =
        selectedYear === "all" || date.getFullYear() === Number(selectedYear);

      const monthMatches =
        selectedMonth === "all" || date.getMonth() === Number(selectedMonth);

      return yearMatches && monthMatches;
    });

    // Group loans by month.
    const monthlyCounts = {};

    filteredLoans.forEach((loan) => {
      const date = new Date(loan.borrowedAt);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      monthlyCounts[key] = (monthlyCounts[key] || 0) + 1;
    });

    // Determine chart labels and values.
    let labels = [];
    let values = [];

    if (selectedMonth !== "all") {
      // One bar per year when a specific month is selected.
      const selectedMonthName = new Date(
        2000,
        Number(selectedMonth),
      ).toLocaleDateString("en-US", { month: "short" });

      const availableYears =
        selectedYear === "all" ? years : [Number(selectedYear)];

      labels = availableYears.map((year) => `${selectedMonthName} ${year}`);

      values = availableYears.map(
        (year) => monthlyCounts[`${year}-${selectedMonth}`] || 0,
      );
    } else if (selectedYear !== "all") {
      // One bar per month for the selected year.
      labels = Array.from({ length: 12 }, (_, i) =>
        new Date(2000, i).toLocaleDateString("en-US", {
          month: "short",
        }),
      );

      values = Array.from(
        { length: 12 },
        (_, i) => monthlyCounts[`${selectedYear}-${i}`] || 0,
      );
    } else {
      // All years: one bar per month across the complete history.
      const sortedMonths = Object.keys(monthlyCounts).sort((a, b) => {
        const [yearA, monthA] = a.split("-").map(Number);
        const [yearB, monthB] = b.split("-").map(Number);

        return yearA - yearB || monthA - monthB;
      });

      labels = sortedMonths.map((key) => {
        const [year, month] = key.split("-").map(Number);

        return new Date(year, month).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
      });

      values = sortedMonths.map((key) => monthlyCounts[key]);
    }

    // Recreate chart.
    memberLoansChart?.destroy();

    memberLoansChart = new Chart(canvas, {
      type: "bar",

      data: {
        labels,
        datasets: [
          {
            label: "Books borrowed",
            data: values,
            backgroundColor: "#212121",
            borderSkipped: false,
            barThickness: 24,
            maxBarThickness: 32,
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
          },

          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              stepSize: 1,
            },
            grid: {
              color: "#eeeeee",
            },
            border: { display: false },
          },
        },

        plugins: {
          legend: { display: false },

          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} books borrowed`,
            },
          },
        },
      },
    });
  }

  // Update chart whenever filters change.
  yearFilter.addEventListener("change", updateChart);
  monthFilter.addEventListener("change", updateChart);

  // Initial chart.
  updateChart();
}

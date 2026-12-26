import Chart from "chart.js/auto";

import { getClients } from "../../../services/clientService.js";
import { getBooks } from "../../../services/bookService.js";

import {
  getCurrentLoans,
  getOverduLoans,
} from "../../../services/loanService.js";

let membersChart = null;
let booksChart = null;

export function initAdminDashboard() {
  // Retrieve data
  const members = getClients().filter((client) => client.role === "member");

  const books = getBooks();
  const loans = getCurrentLoans();
  const overdueLoans = getOverduLoans();

  // Update statistics
  updateStat("#user-stat", members.length);
  updateStat("#book-stat", books.length);
  updateStat("#loan-stat", loans.length);
  updateStat("#overdue-stat", overdueLoans.length);

  const periodSelect = document.querySelector("#growth-period");

  const membersCanvas = document.querySelector("#members-growth-chart");

  const booksCanvas = document.querySelector("#books-growth-chart");

  if (!periodSelect || !membersCanvas || !booksCanvas) return;

  function updateCharts() {
    const period = periodSelect.value;

    const memberGrowth = calculateGrowth(members, period);
    const bookGrowth = calculateGrowth(books, period);

    // Destroy previous charts before recreating them
    membersChart?.destroy();
    booksChart?.destroy();

    membersChart = createChart(membersCanvas, memberGrowth, "New members");

    booksChart = createChart(booksCanvas, bookGrowth, "Books added");
  }

  // Update charts when the period changes
  periodSelect.onchange = updateCharts;

  updateCharts();
}

// Update dashboard statistics
function updateStat(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value;
  }
}

// Count records by year or month

function calculateGrowth(records, period) {
  const now = new Date();
  const counts = new Map();
  const labels = [];

  if (period === "day") {
    // Last 30 days, including today
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(now.getDate() - i);

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      labels.push({
        key,
        label: date.toLocaleDateString(undefined, {
          day: "numeric",
          month: "short",
        }),
      });

      counts.set(key, 0);
    }
  } else if (period === "month") {
    // Last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      labels.push({
        key,
        label: date.toLocaleDateString(undefined, {
          month: "short",
          year: "2-digit",
        }),
      });

      counts.set(key, 0);
    }
  } else {
    // All years containing records
    const dates = records
      .map((record) => parseDate(record.createdAt))
      .filter(Boolean);

    const firstYear = dates.length
      ? Math.min(...dates.map((date) => date.getFullYear()))
      : now.getFullYear();

    for (let year = firstYear; year <= now.getFullYear(); year++) {
      const key = String(year);

      labels.push({
        key,
        label: key,
      });

      counts.set(key, 0);
    }
  }

  // Count records in their corresponding period
  records.forEach((record) => {
    const date = parseDate(record.createdAt);

    if (!date) return;

    let key;

    if (period === "day") {
      key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    } else if (period === "month") {
      key = `${date.getFullYear()}-${date.getMonth()}`;
    } else {
      key = String(date.getFullYear());
    }

    if (counts.has(key)) {
      counts.set(key, counts.get(key) + 1);
    }
  });

  return {
    labels: labels.map((item) => item.label),
    values: labels.map((item) => counts.get(item.key)),
  };
}

// Safely parse creation dates
function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

// Create a Chart.js line chart
function createChart(canvas, growth, label) {
  return new Chart(canvas, {
    type: "line",

    data: {
      labels: growth.labels,

      datasets: [
        {
          label,
          data: growth.values,

          borderColor: "#222222",
          backgroundColor: "rgba(0,0,0, 0)",

          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,

          tension: 0.3,
          fill: true,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        intersect: false,
        mode: "index",
      },

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        y: {
          beginAtZero: true,

          ticks: {
            precision: 0,
          },
        },
      },
    },
  });
}

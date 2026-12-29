import { lenis } from "../animations/lenis";

export function paginate(items, page, pageSize = 10) {
  const totalPages = Math.ceil(items.length / pageSize); // Give the total of pages

  const safePage = Math.min(Math.max(page, 1), Math.max(totalPages, 1)); // safe page to not give a number of page that are superrior to actual page

  const start = (safePage - 1) * pageSize; // the start index

  return {
    items: items.slice(start, start + pageSize), // slice items
    currentPage: safePage, // current page
    totalPages, 
    totalItems: items.length, // total items length
  };
}

export function renderPagination(container, pagination, onPageChange) {
  container.replaceChildren(); // emptying the container (the buttons container)

  if (pagination.totalPages <= 1) return; // not creating any thing cause it is safe

  const previous = document.createElement("button");
  previous.textContent = "Previous";
  previous.disabled = pagination.currentPage === 1;

  const indicator = document.createElement("span");
  indicator.textContent = `Page ${pagination.currentPage} of ${pagination.totalPages}`;

  const next = document.createElement("button");
  next.textContent = "Next";
  next.disabled = pagination.currentPage === pagination.totalPages;

  previous.addEventListener("click", () => {
    onPageChange(pagination.currentPage - 1); // call back to increment current page go to admin or member books
    // /js//private/pages/admin/adminBooks.js for more explanaition
    lenis.scrollTo(0, {duration: 1});
  }); // on click change the page to back

  next.addEventListener("click", () => {
    onPageChange(pagination.currentPage + 1);
    lenis.scrollTo(0, {duration: 1});
  });

  container.append(previous, indicator, next); // add the items to container
}

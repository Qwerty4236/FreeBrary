// Fetch an HTML fragment and place it inside the supplied content element.
export async function fetchPage(container, file) {
  container.setAttribute("aria-busy", "true"); // Accessibility stuff for showing the the container is loading

  try {
    const response = await fetch(file); // get the html file with fetch
    if (!response.ok) throw new Error(`Could not load ${file}: ${response.status}`); // error throw
    container.innerHTML = await response.text(); // add the html response
  } finally {
    container.removeAttribute("aria-busy"); // Accessibility show that the page is loaded
  }
}

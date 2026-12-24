// Fetch an HTML fragment and place it inside the supplied content element.
export async function fetchPage(container, file) {
  container.setAttribute("aria-busy", "true");

  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error(`Could not load ${file}: ${response.status}`);
    container.innerHTML = await response.text();
  } finally {
    container.removeAttribute("aria-busy");
  }
}

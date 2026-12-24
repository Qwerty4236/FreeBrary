

export function initFooter() {
  const footer=document.querySelector("#footer")
  function display(path) {
    const hiddenRoutes = ["/login", "/signup"];
    footer.style.display = hiddenRoutes.includes(path) ? "none" : "";
  }
  return{display}
}
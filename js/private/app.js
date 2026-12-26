import { renderAppShell } from "./shell.js";
import { initSidebar } from "../components/sidebar.js";
// import { fetchPage } from "../utils/fetchPage.js";
import { getSession } from "../services/sessionService.js";
import { getClientById } from "../services/clientService.js";
import { createAppRouter } from "./router.js";
import { initBooks } from "./pages/book.js";
import { initLoans } from "./pages/loans.js";
import { initDashboard } from "./pages/dashboard.js";
import { initMemberDashboard } from "./pages/user/memberDashboad.js";
import { initAdminDashboard } from "./pages/admin/adminDashboard.js";
import { initMembers } from "./pages/admin/members.js";

export async function initApp() {
  const session = getSession();

  if (!session) {
    window.location.replace("/login");
    return;
  }

  const client = getClientById(session.id);

  if (!client || client.role !== session.role) {
    localStorage.removeItem("session");
    window.location.replace("/login");
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = renderAppShell(session.role);
  initSidebar();

  const routes = {
    "/app/dashboard": {
      file:
        client.role === "admin"
          ? "/pages/private/dashboard.html"
          : "/pages/private/dashboard-member.html",

      init: client.role === "admin" ? initAdminDashboard : initMemberDashboard,
    },

    "/app/books": {
      file: "/pages/private/books.html",
      init: initBooks,
    },

    "/app/loans": {
      file: "/pages/private/loans.html",
      init: initLoans,
    },
    "/app/settings": {
      file: "/pages/private/settings.html",
    },
  };

  if (client.role === "admin") {
    routes["/app/members"] = {
      file: "/pages/private/data_base.html",
      init: initMembers,
    };
  }

  const router = createAppRouter(routes);
  router.start();
}

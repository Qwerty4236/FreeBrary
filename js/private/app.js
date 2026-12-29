import { renderAppShell } from "./shell.js";
import { initSidebar } from "../components/sidebar.js";
// import { fetchPage } from "../utils/fetchPage.js";
import { getSession } from "../services/sessionService.js";
import { getClientById } from "../services/clientService.js";
import { createAppRouter } from "./router.js";
import { initBooks } from "./pages/book.js";
import { initLoans } from "./pages/loans.js";
import { initMemberDashboard } from "./pages/user/memberDashboad.js";
import { initAdminDashboard } from "./pages/admin/adminDashboard.js";
import { initMembers } from "./pages/admin/members.js";
import { initSettings } from "./pages/settings.js";

export async function initApp() {
  const session = getSession(); // we get the session to see if we log the user or not

  if (!session) { // if there is no session go back to login
    window.location.replace("/login");
    return;
  }

  const client = getClientById(session.id); // get client by id on session

  if (!client || client.role !== session.role) { // if somthing is weird remove local storage and go back to log
    localStorage.removeItem("session");
    window.location.replace("/login");
    return;
  }

  const app = document.querySelector("#app");

  app.innerHTML = renderAppShell(session.role); // render the app shell in the main container #app
  initSidebar(); // init sideBar logout

  const routes = { // the routes for router
    "/app/dashboard": {
      file: client.role === "admin" ? "/pages/private/dashboard.html" : "/pages/private/dashboard-member.html",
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
      init: initSettings,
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

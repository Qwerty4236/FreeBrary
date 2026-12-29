// Render the app shell and add a link for the admin
export function renderAppShell(role) {
  const adminLink = role === "admin" ? `<a href="/app/members" data-link><i data-lucide="database"></i>Members</a>` : "";
  return `
  <div class="app-layout">
        <aside id="sidebar">
            <div class="sidebar-header">
                <a href="/app/dashboard" data-link>
                    <img src="/assets/svg/Plautus Big Logo.svg" alt="bigPlautusLogo" />
                </a>
                </div>
                <nav class="sidebar-nav">
                    <a href="/app/dashboard" data-link><i data-lucide="layout-grid"></i>Dashboard</a>
                    <a href="/app/books" data-link><i data-lucide="book"></i>Books</a>
                    <a href="/app/loans" data-link><i data-lucide="book-up"></i>Loans</a>
                    ${adminLink}
                    <a href="/app/settings" data-link><i data-lucide="settings"></i>Settings</a>
                </nav>

                <div class="sidebar-footer">
                <button id="logout" class="logout"><i data-lucide="arrow-left"></i>Logout</button>
            </div>
        </aside>

        <main id="app-content">
            <div id="content"></div>
        </main>
    </div>`;
}

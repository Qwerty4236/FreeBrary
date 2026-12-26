
import {
  getClients,
  createClient,
  updateClient,
  deleteClient
} from "../../../services/clientService.js";

export function initMembers() {
  const form = document.querySelector("#member-form");
  const list = document.querySelector("#members-list");
  const searchInput = document.querySelector("#member-search");

  const addButton = document.querySelector("#add-member-btn");
  const cancelButton = document.querySelector("#cancel-member-btn");
  const cancelSecondary = document.querySelector(
    "#cancel-member-btn-secondary"
  );

  const emailInput = document.querySelector("#member-email");
  const passwordInput = document.querySelector("#member-password");
  const idInput = document.querySelector("#member-id");

  const formTitle = document.querySelector("#member-form-title");
  const saveButton = document.querySelector("#save-member-btn");
  const errorMessage = document.querySelector("#member-form-error");

  const emptyMessage = document.querySelector("#members-empty");

  if (!form || !list) return;

  let members = [];

  function loadMembers() {
    members = getClients().filter(
      client => client.role === "member"
    );

    renderMembers();
    updateStatistics();
  }

  function updateStatistics() {
    const now = new Date();

    const newMembers = members.filter(client => {
      if (!client.createdAt) return false;

      const date = new Date(client.createdAt);

      return (
        !Number.isNaN(date.getTime()) &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });

    document.querySelector("#total-members").textContent =
      members.length;

    document.querySelector("#new-members").textContent =
      newMembers.length;
  }

  function renderMembers() {
    const query = searchInput.value.trim().toLowerCase();

    const filteredMembers = members.filter(member =>
      member.email.toLowerCase().includes(query)
    );

    list.replaceChildren();

    emptyMessage.hidden = filteredMembers.length > 0;

    filteredMembers.forEach(member => {
      const row = document.createElement("tr");

      const emailCell = document.createElement("td");
      emailCell.textContent = member.email;

      const dateCell = document.createElement("td");

      if (member.createdAt) {
        const date = new Date(member.createdAt);

        dateCell.textContent = Number.isNaN(date.getTime())
          ? "Unknown"
          : date.toLocaleDateString();
      } else {
        dateCell.textContent = "Unknown";
      }

      const actionsCell = document.createElement("td");
      actionsCell.className = "member-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.textContent = "EDIT";
      editButton.dataset.action = "edit";
      editButton.dataset.id = member.id;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "DELETE";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = member.id;

      actionsCell.append(editButton, deleteButton);
      row.append(emailCell, dateCell, actionsCell);

      list.appendChild(row);
    });
  }

  function openForm(member = null) {
    form.reset();
    errorMessage.textContent = "";

    idInput.value = member?.id || "";

    if (member) {
      formTitle.textContent = "EDIT MEMBER";
      saveButton.textContent = "SAVE CHANGES";

      emailInput.value = member.email;
      passwordInput.required = false;
      passwordInput.placeholder = "Leave blank to keep current password";
    } else {
      formTitle.textContent = "ADD MEMBER";
      saveButton.textContent = "ADD MEMBER";

      passwordInput.required = true;
      passwordInput.placeholder = "Enter password";
    }

    form.hidden = false;
    emailInput.focus();
  }

  function closeForm() {
    form.hidden = true;
    form.reset();
    errorMessage.textContent = "";
    idInput.value = "";
  }

  addButton.addEventListener("click", () => {
    openForm();
  });

  cancelButton.addEventListener("click", closeForm);
  cancelSecondary.addEventListener("click", closeForm);

  searchInput.addEventListener("input", renderMembers);

  form.addEventListener("submit", event => {
    event.preventDefault();

    const id = idInput.value;
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    errorMessage.textContent = "";

    let success;

    if (id) {
      success = updateClient(id, {
        email,
        password
      });

      if (!success) {
        errorMessage.textContent =
          "Could not update member. Check the email address.";
        return;
      }
    } else {
      success = createClient(email, password);

      if (!success) {
        errorMessage.textContent =
          "This email address is already registered.";
        return;
      }
    }

    closeForm();
    loadMembers();
  });

  list.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const { action, id } = button.dataset;

    const member = members.find(item => item.id === id);

    if (!member) return;

    if (action === "edit") {
      openForm(member);
    }

    if (action === "delete") {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${member.email}?`
      );

      if (!confirmed) return;

      const success = deleteClient(id);

      if (success) {
        loadMembers();
      }
    }
  });

  loadMembers();
}

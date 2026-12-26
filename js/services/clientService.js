const defaultClients = [
  {
    id: "admin-001", // Random id
    email: "admin@app.com",
    password: "admin123",
    role: "admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: "user-001",
    email: "user@app.com",
    password: "user123",
    role: "member",
    createdAt: new Date().toISOString(),
  },
];

class Client {
  constructor(email, password, clients, role = "member") {
    this.id = generateUniqueId(clients);
    this.email = email.trim();
    this.password = password;
    this.role = role;
    this.createdAt = new Date().toISOString();
  }
}

function generateUniqueId(clients = []) {
  // just to be sure XD
  let id;

  do {
    id = crypto.randomUUID();
  } while (clients.some((client) => client.id === id));

  return id;
}

export function initializeClients() {
  const clients = localStorage.getItem("clients");

  if (!clients) {
    localStorage.setItem("clients", JSON.stringify(defaultClients));
  }
}

export function createClient(email, password) {
  const clients = JSON.parse(localStorage.getItem("clients")) || [];

  const normalizedEmail = email.trim().toLowerCase();

  const emailExists = clients.some(
    (client) => client.email.toLowerCase() === normalizedEmail,
  );

  if (emailExists) {
    return false;
  }

  const client = new Client(normalizedEmail, password, clients);

  clients.push(client);

  localStorage.setItem("clients", JSON.stringify(clients));

  return true;
}

export function createSession(userRole, uuid) {
  const sessionUser = {
    role: userRole,
    id: uuid,
  };

  localStorage.setItem("session", JSON.stringify(sessionUser));
}

export function loginToApp(email, password) {
  const clients = JSON.parse(localStorage.getItem("clients")) || [];

  const client = clients.find(
    (client) =>
      client.email.toLowerCase() === email.trim().toLowerCase() &&
      client.password === password,
  );

  if (!client) return null;

  return client;
}

export function getClientById(id) {
  const clients = JSON.parse(localStorage.getItem("clients")) || [];

  return clients.find((client) => client.id === id) || null;
}

export function getClients() {
  return JSON.parse(localStorage.getItem("clients")) || [];
}

export function updateClient(id, updates) {
  const clients = getClients();

  const clientIndex = clients.findIndex(
    (client) => client.id === id && client.role === "member",
  );

  if (clientIndex === -1) return false;

  const client = clients[clientIndex];

  // Validate email
  const email = updates.email?.trim().toLowerCase();

  if (!email) return false;

  const emailExists = clients.some(
    (existing) => existing.id !== id && existing.email.toLowerCase() === email,
  );

  if (emailExists) return false;

  // Update information
  client.email = email;

  // Only update password if a new one was provided
  if (updates.password?.trim()) {
    client.password = updates.password;
  }

  clients[clientIndex] = client;

  localStorage.setItem("clients", JSON.stringify(clients));

  return true;
}

export function deleteClient(id) {
  const clients = getClients();

  const client = clients.find((client) => client.id === id);

  // Never delete administrator accounts through member management
  if (!client || client.role !== "member") return false;

  const updatedClients = clients.filter((client) => client.id !== id);

  localStorage.setItem("clients", JSON.stringify(updatedClients));

  return true;
}

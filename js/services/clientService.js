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

function generateUniqueId(clients = []) { // just to be sure XD
  let id;

  do {
    id = crypto.randomUUID();
  } while (clients.some((client) => client.id === id));

  return id;
}

export function initializeClients() { // init client
  const clients = localStorage.getItem("clients");

  if (!clients) {
    localStorage.setItem("clients", JSON.stringify(defaultClients));
  }
}

// Create a client with email and password

export function createClient(email, password) {
  const clients = JSON.parse(localStorage.getItem("clients")) || []; // local host geter

  const normalizedEmail = email.trim().toLowerCase(); // trim and normalize the email

  const emailExists = clients.some( // if there is a client with same email return true
    (client) => client.email.toLowerCase() === normalizedEmail,
  );

  if (emailExists) { // if true return false (thanks Captain Obvious) 
    return false;
  }

  const client = new Client(normalizedEmail, password, clients); // new class client that get the email password and clients to generate a new id 

  clients.push(client); // push that hoe

  localStorage.setItem("clients", JSON.stringify(clients)); // save that hoe

  return true; // user saved
}

// Help to make a login it does just check and return to use for example in createSession
export function loginToApp(email, password) {
  const clients = JSON.parse(localStorage.getItem("clients")) || [];

  const client = clients.find( // find a client with same email and password
    (client) =>
      client.email.toLowerCase() === email.trim().toLowerCase() &&
      client.password === password,
  );

  if (!client) return null; // if there is no such client return null

  return client; //return the client
}

export function getClientById(id) { // get client by id
  const clients = JSON.parse(localStorage.getItem("clients")) || [];

  return clients.find((client) => client.id === id) || null;
}

export function getClients() {
  return JSON.parse(localStorage.getItem("clients")) || []; // local storage geter
}

// Update a client
export function updateClient(id, updates) {
  const clients = getClients();

  const clientIndex = clients.findIndex( // find by id a member to update
    (client) => client.id === id && client.role === "member",
  );

  if (clientIndex === -1) return false; // if they didn't find return false

  const client = clients[clientIndex]; // get the client by index

  // Validate email
  const email = updates.email?.trim().toLowerCase(); // get the updated email and normalize it

  if (!email) return false;

  const emailExists = clients.some( // if the email exist will return false in GOTO: 116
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

// Delete client (captain Obvious returns XD)
export function deleteClient(id) {
  const clients = getClients();

  const client = clients.find((client) => client.id === id);

  // Never delete administrator accounts through member management
  if (!client || client.role !== "member") return false;

  const updatedClients = clients.filter((client) => client.id !== id);

  localStorage.setItem("clients", JSON.stringify(updatedClients));

  return true;
}

// Update self email
export function updateOwnEmail(id, newEmail) {
    const clients = getClients();

    const client = clients.find(client => client.id === id); // find the client with my id

    if (!client) return false;

    const email = newEmail.trim().toLowerCase(); // normalize

    if (!email) return false;

    const emailExists = clients.some( // email exist = false 
        existing =>
            existing.id !== id &&
            existing.email.toLowerCase() === email
    );

    if (emailExists) return false;

    client.email = email; // Update

    localStorage.setItem("clients", JSON.stringify(clients)); // Save

    return true;
}

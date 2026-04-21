import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, "db.json");

const seedData = {
  users: [
  {
    id: 1,
    name: "Jathin",
    email: "user@test.com",
    role: "user"
  },
  {
    id: 2,
    name: "Admin",
    email: "admin@test.com",
    role: "admin"
  }
  ],

  messages: [],

  requests: [
  {
    id: 1,
    userId: 1,
    userName: "Jathin",
    wasteType: "Plastic",
    quantity: 6,
    image: "",
    pickupDate: "2026-03-20",
    status: "Completed",
    points: 60,
    createdAt: "2026-03-18T10:20:00.000Z"
  },
  {
    id: 2,
    userId: 1,
    userName: "Jathin",
    wasteType: "Paper",
    quantity: 4,
    image: "",
    pickupDate: "2026-03-26",
    status: "Approved",
    points: 24,
    createdAt: "2026-03-22T07:40:00.000Z"
  },
  {
    id: 3,
    userId: 2,
    userName: "Admin",
    wasteType: "E-Waste",
    quantity: 2,
    image: "",
    pickupDate: "2026-03-29",
    status: "Pending",
    points: 30,
    createdAt: "2026-03-24T16:10:00.000Z"
  }
  ],

  saleListings: [
  {
    id: 1,
    userId: 1,
    userName: "Jathin",
    name: "Old Study Chair",
    category: "Furniture",
    recyclableType: "Wood",
    condition: "Used - Good",
    price: 25,
    status: "Available",
    listedAt: "2026-03-21T09:15:00.000Z"
  },
  {
    id: 2,
    userId: 1,
    userName: "Jathin",
    name: "Desk Lamp",
    category: "Electronics",
    recyclableType: "E-Waste",
    condition: "Used - Fair",
    price: 10,
    status: "Sold",
    listedAt: "2026-03-19T11:30:00.000Z"
  }
  ]
};

function writeDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function readDb() {
  if (!fs.existsSync(dbPath)) {
    writeDb(seedData);
    return structuredClone(seedData);
  }

  try {
    const raw = fs.readFileSync(dbPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.requests) || !Array.isArray(parsed.saleListings)) {
      throw new Error("Invalid DB shape");
    }

    return {
      users: parsed.users,
      requests: parsed.requests,
      saleListings: parsed.saleListings,
      messages: Array.isArray(parsed.messages) ? parsed.messages : []
    };
  } catch {
    writeDb(seedData);
    return structuredClone(seedData);
  }
}

const db = readDb();

export const users = db.users;
export let requests = db.requests;
export let saleListings = db.saleListings;
export let messages = db.messages;

function persist() {
  writeDb({ users, requests, saleListings, messages });
}

export function addMessage(item) {
  messages = [item, ...messages];
  persist();
}

export function updateMessage(id, patch) {
  let updated = null;
  messages = messages.map((message) => {
    if (message.id === id) {
      updated = { ...message, ...patch };
      return updated;
    }
    return message;
  });

  if (updated) {
    persist();
  }

  return updated;
}

export function addRequest(item) {
  requests = [item, ...requests];
  persist();
}

export function updateRequest(id, patch) {
  let updated = null;
  requests = requests.map((request) => {
    if (request.id === id) {
      updated = { ...request, ...patch };
      return updated;
    }
    return request;
  });
  if (updated) {
    persist();
  }
  return updated;
}

export function addSaleListing(item) {
  saleListings = [item, ...saleListings];
  persist();
}

export function updateSaleListing(id, patch) {
  let updated = null;
  saleListings = saleListings.map((item) => {
    if (item.id === id) {
      updated = { ...item, ...patch };
      return updated;
    }
    return item;
  });
  if (updated) {
    persist();
  }
  return updated;
}

export function removeSaleListing(id) {
  const existing = saleListings.find((item) => item.id === id);
  if (!existing) {
    return null;
  }

  saleListings = saleListings.filter((item) => item.id !== id);
  persist();
  return existing;
}

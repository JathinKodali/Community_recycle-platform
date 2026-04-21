const STORAGE_KEY = "currentUser";

export const USERS = [
  { id: 1, name: "Jathin", email: "user@test.com", role: "user" },
  { id: 2, name: "Admin", email: "admin@test.com", role: "admin" }
];

export function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY);
}

export function findUserByEmail(email) {
  return USERS.find((item) => item.email.toLowerCase() === email.toLowerCase());
}

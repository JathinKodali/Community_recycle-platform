const API_HOST = typeof window !== "undefined" ? window.location.hostname : "localhost";
const API_URL = `http://${API_HOST}:5000`;

async function parseResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }
  return response.json();
}

export async function getRequests() {
  const response = await fetch(`${API_URL}/requests`);
  return parseResponse(response);
}

export async function getSaleListings() {
  const response = await fetch(`${API_URL}/sale-listings`);
  return parseResponse(response);
}

export async function getMessages(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  const suffix = query.toString() ? `?${query.toString()}` : "";
  const response = await fetch(`${API_URL}/messages${suffix}`);
  return parseResponse(response);
}

export async function createRequest(payload) {
  const response = await fetch(`${API_URL}/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse(response);
}

export async function patchRequestStatus(id, status) {
  const response = await fetch(`${API_URL}/requests/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  return parseResponse(response);
}

export async function createSaleListing(payload) {
  const response = await fetch(`${API_URL}/sale-listings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse(response);
}

export async function createMessage(payload) {
  const response = await fetch(`${API_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse(response);
}

export async function sendMessageReply(id, payload) {
  const response = await fetch(`${API_URL}/messages/${id}/replies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse(response);
}

export async function markMessageRead(id, readerId) {
  const response = await fetch(`${API_URL}/messages/${id}/read`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ readerId })
  });
  return parseResponse(response);
}

export async function confirmSaleMessage(id, sellerId) {
  const response = await fetch(`${API_URL}/messages/${id}/confirm-sale`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sellerId })
  });
  return parseResponse(response);
}

export async function rejectSaleMessage(id, sellerId) {
  const response = await fetch(`${API_URL}/messages/${id}/reject`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sellerId })
  });
  return parseResponse(response);
}

export async function rateSellerMessage(id, payload) {
  const response = await fetch(`${API_URL}/messages/${id}/rate`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse(response);
}

export async function patchSaleListingStatus(id, status) {
  const response = await fetch(`${API_URL}/sale-listings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  return parseResponse(response);
}

export async function deleteSaleListing(id) {
  const response = await fetch(`${API_URL}/sale-listings/${id}`, {
    method: "DELETE"
  });
  return parseResponse(response);
}

export async function getUsers() {
  const response = await fetch(`${API_URL}/users`);
  return parseResponse(response);
}

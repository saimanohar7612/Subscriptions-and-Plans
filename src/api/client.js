const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8002").replace(/\/$/, "");

function getErrorMessage(data) {
  const detail = data?.detail ?? data?.message ?? data?.error;

  if (!detail) {
    return "Request failed";
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => getErrorMessage({ detail: item })).join(", ");
  }

  return detail.message || detail.msg || detail.error || detail.detail || JSON.stringify(detail);
}

export async function apiRequest(path, options = {}, token = "") {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch {
    throw new Error("Server unavailable. Start the Node.js server on port 8002.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }
  return data;
}

export function getStoredSession() {
  return {
    token: localStorage.getItem("token") || "",
    user: JSON.parse(localStorage.getItem("user") || "null")
  };
}

export function saveSession(accessToken, user) {
  localStorage.setItem("token", accessToken);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

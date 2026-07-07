const API_URL = "http://127.0.0.1:8000";

export { API_URL };

function getErrorMessage(data, fallback) {
  if (!data) {
    return fallback;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => item.msg || item.message || "Invalid input")
      .join(", ");
  }

  if (typeof data.detail === "object" && data.detail !== null) {
    return data.detail.message || data.detail.error || fallback;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  return fallback;
}

export async function signupPatient(payload) {
  const response = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Signup failed"));
  }

  return data;
}

export async function loginPatient(payload) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Login failed"));
  }

  return data;
}

export async function predictImage({ email, symptoms, file }) {
  const formData = new FormData();
  formData.append("email", email);
  formData.append("symptoms", symptoms || "");
  formData.append("file", file);

  const response = await fetch(`${API_URL}/predict?with_heatmap=true`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Prediction failed"));
  }

  return data;
}

export async function getHistory(email) {
  const response = await fetch(
    `${API_URL}/history/${encodeURIComponent(email)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Unable to load history"));
  }

  return data;
}

export async function deleteHistoryRecord(predictionId, email) {
  const response = await fetch(
    `${API_URL}/history/${predictionId}?email=${encodeURIComponent(email)}`,
    {
      method: "DELETE",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "Unable to delete record"));
  }

  return data;
}
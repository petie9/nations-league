export class ApiClientError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

export function queryString(values = {}) {
  const parameters = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== "") {
      parameters.set(key, String(value));
    }
  }
  const query = parameters.toString();
  return query ? `?${query}` : "";
}

export async function requestJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError("The server returned an unreadable response.", response.status, "INVALID_RESPONSE");
  }
  if (!response.ok) {
    throw new ApiClientError(
      payload?.error?.message || "The request could not be completed.",
      response.status,
      payload?.error?.code || "REQUEST_FAILED",
    );
  }
  return payload;
}

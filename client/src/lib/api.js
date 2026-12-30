export class ApiError extends Error {
  constructor(status, code, message, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Calls the API and always fails with an ApiError that has a readable message. */
export async function api(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'OFFLINE', 'Cannot reach the server. Check your internet connection and try again.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (res.ok && data) return data;

  // The login ended while the student was using the app: AuthContext listens for this.
  if (res.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('session-ended'));

  if (data?.error) {
    throw new ApiError(res.status, data.error.code, data.error.message, data.error.fields);
  }
  // No JSON means a proxy answered instead of our API.
  throw new ApiError(res.status, 'SERVER_DOWN', 'The server is not responding. Try again in a minute.');
}

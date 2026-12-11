const base = (
  import.meta.env.VITE_INCIDENT_API_URL ||
  'http://localhost:5000'
).replace(/\/$/, '');

async function authRequest(endpoint, fields) {
  const response = await fetch(`${base}/api/auth/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(fields)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Authentication failed');
  }

  return data;
}

export const loginUser = (fields) =>
  authRequest('login', fields);

export const registerUser = (fields) =>
  authRequest('register', fields);

export function saveSession(data) {
  sessionStorage.setItem('opstrack_token', data.token);
  sessionStorage.setItem(
    'opstrack_user',
    JSON.stringify(data.user)
  );
}

export function getToken() {
  return sessionStorage.getItem('opstrack_token');
}

export function getUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem('opstrack_user')
    );
  } catch {
    return null;
  }
}

export function logout() {
  sessionStorage.removeItem('opstrack_token');
  sessionStorage.removeItem('opstrack_user');
}
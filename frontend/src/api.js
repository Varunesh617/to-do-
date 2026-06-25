const API_BASE = import.meta.env.VITE_API_URL || '';
const TODOS_URL = `${API_BASE}/api/todos`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export function fetchTodos() {
  return request(TODOS_URL);
}

export function createTodo(title) {
  return request(TODOS_URL, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export function toggleTodo(id, completed) {
  return request(`${TODOS_URL}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  });
}

export function deleteTodo(id) {
  return request(`${TODOS_URL}/${id}`, { method: 'DELETE' });
}

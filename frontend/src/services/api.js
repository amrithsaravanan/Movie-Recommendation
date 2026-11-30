const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {headers: {'Content-Type': 'application/json', ...(options.headers || {})}, ...options});
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.detail || 'Unable to reach the recommendation service.');
  return body;
}
export const getMovies = () => request('/movies/');
export const getRecommendations = (movie) => request('/recommendations/', {method: 'POST', body: JSON.stringify({movie, limit: 10})});

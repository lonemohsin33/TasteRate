class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

function getCookie(name) {
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  if (method !== 'GET') {
    // Double-submit CSRF token: readable cookie echoed back in a header.
    const csrf = getCookie('csrf_access_token');
    if (csrf) headers['X-CSRF-TOKEN'] = csrf;
  }

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: payload, credentials: 'same-origin', signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }

  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    if (res.status === 401 && unauthorizedHandler && !path.startsWith('/auth/')) unauthorizedHandler();
    throw new ApiError(res.status, data?.error?.message || `Request failed (${res.status}).`, data?.error?.fields || {});
  }
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  cuisines: () => request('/cuisines'),
  restaurants: ({ offset, cuisine,min_rating, limit = 12 }, signal) => {
    const q = new URLSearchParams({ offset, limit });
    if (cuisine) q.set('cuisine', cuisine);
    if(min_rating) q.set('min_rating', min_rating)
    return request(`/restaurants?${q}`, { signal });
  },
  myRestaurants: ({ offset, limit = 12 }, signal) => request(`/owner/restaurants?offset=${offset}&limit=${limit}`, { signal }),
  restaurant: (id, signal) => request(`/restaurants/${id}`, { signal }),
  createRestaurant: (formData) => request('/restaurants', { method: 'POST', body: formData }),
  updateRestaurant: (id, formData) => request(`/restaurants/${id}`, { method: 'PUT', body: formData }),
  deleteRestaurant: (id) => request(`/restaurants/${id}`, { method: 'DELETE' }),

  reviews: (id, { offset, limit = 10 }, signal) => request(`/restaurants/${id}/reviews?offset=${offset}&limit=${limit}`, { signal }),
  createReview: (id, body) => request(`/restaurants/${id}/reviews`, { method: 'POST', body }),
  updateReview: (reviewId, body) => request(`/reviews/${reviewId}`, { method: 'PUT', body }),
  deleteReview: (reviewId) => request(`/reviews/${reviewId}`, { method: 'DELETE' }),
};

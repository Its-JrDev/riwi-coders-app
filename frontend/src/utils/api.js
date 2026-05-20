const BASE = '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export const api = {
  login: (email, password, role) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    }),

  getCoders: () => request('/coders'),

  updateCoder: (id, body) =>
    request(`/coders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  deleteCoder: (id) =>
    request(`/coders/${id}`, { method: 'DELETE' }),

  getCoderCourses: (coderId) =>
    request(`/api/coders/${coderId}/courses`),

  getCourse: (courseId, coderId) =>
    request(`/api/courses/${courseId}${coderId ? `?coderId=${coderId}` : ''}`),

  toggleProgress: (coderId, lessonId, completed) =>
    request('/api/progress', {
      method: 'POST',
      body: JSON.stringify({ coderId, lessonId, completed }),
    }),

  getProgress: (coderId) =>
    request(`/api/progress/${coderId}`),

  submitAssignment: (coderId, lessonId, content, branch) =>
    request('/api/submissions', {
      method: 'POST',
      body: JSON.stringify({ coderId, lessonId, content, branch }),
    }),

  getSubmissions: (coderId) =>
    request(`/api/submissions/${coderId}`),

  getGrades: (coderId) =>
    request(`/api/grades/${coderId}`),

  getAnalytics: () =>
    request('/api/analytics/summary'),
};

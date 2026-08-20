const BASE = '/api';

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  // Students
  getStudents: () => req('/students'),
  getStudent: (id) => req(`/students/${id}`),
  createStudent: (data) => req('/students', { method: 'POST', body: data }),
  updateStudent: (id, data) => req(`/students/${id}`, { method: 'PUT', body: data }),
  deleteStudent: (id) => req(`/students/${id}`, { method: 'DELETE' }),

  // Notes
  getNotes: (studentId) => req(`/students/${studentId}/notes`),
  createNote: (studentId, content) => req(`/students/${studentId}/notes`, { method: 'POST', body: { content } }),
  deleteNote: (id) => req(`/notes/${id}`, { method: 'DELETE' }),

  // Encounters
  getEncounters: (studentId) => req(`/students/${studentId}/encounters`),
  createEncounter: (studentId, data) => req(`/students/${studentId}/encounters`, { method: 'POST', body: data }),

  // Documents
  getDocuments: () => req('/documents'),
  createDocument: (data) => req('/documents', { method: 'POST', body: data }),
  updateDocument: (id, data) => req(`/documents/${id}`, { method: 'PUT', body: data }),
  deleteDocument: (id) => req(`/documents/${id}`, { method: 'DELETE' }),

  // Daily workflow
  getDailyWorkflow: () => req('/daily-workflow'),
};

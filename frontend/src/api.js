const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

// ---- Auth ----

export async function teacherLogin({ password }) {
  const res = await fetch(`${API_BASE}/api/auth/teacher-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return handle(res); // { token, role }
}

export async function studentLogin({ username, password }) {
  const res = await fetch(`${API_BASE}/api/auth/student-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return handle(res); // { token, role, standard, display_name }
}

// ---- Documents ----

export async function uploadDocument({ file, standard, subject, token }) {
  const form = new FormData();
  form.append("file", file);
  form.append("standard", standard);
  form.append("subject", subject || "");
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    headers: authHeaders(token),
    body: form,
  });
  return handle(res);
}

export async function listDocuments({ token, standard }) {
  const url = new URL(`${API_BASE}/api/documents`);
  if (standard) url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(token) });
  return handle(res);
}

export async function getStandards({ token }) {
  const res = await fetch(`${API_BASE}/api/standards`, { headers: authHeaders(token) });
  return handle(res);
}

export async function deleteDocument({ documentId, token }) {
  const res = await fetch(`${API_BASE}/api/documents/${documentId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handle(res);
}

// ---- Chat ----

export async function askQuestion({ question, standard, subjectFilter, token }) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ question, standard, subject_filter: subjectFilter || null }),
  });
  return handle(res);
}

// ---- Teacher: students ----

export async function createStudent({ username, password, standard, displayName, token }) {
  const res = await fetch(`${API_BASE}/api/teacher/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ username, password, standard, display_name: displayName || null }),
  });
  return handle(res);
}

export async function listStudents({ standard, token }) {
  const url = new URL(`${API_BASE}/api/teacher/students`);
  if (standard) url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(token) });
  return handle(res);
}

export async function deleteStudent({ studentId, token }) {
  const res = await fetch(`${API_BASE}/api/teacher/students/${studentId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handle(res);
}

export async function getDashboard({ standard, token }) {
  const url = new URL(`${API_BASE}/api/teacher/dashboard`);
  if (standard) url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(token) });
  return handle(res);
}

// ---- Quizzes ----

export async function generateQuiz({ standard, subject, numQuestions, title, token }) {
  const res = await fetch(`${API_BASE}/api/quiz/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ standard, subject: subject || null, num_questions: numQuestions, title: title || null }),
  });
  return handle(res);
}

export async function listQuizzes({ standard, token }) {
  const url = new URL(`${API_BASE}/api/quiz`);
  url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(token) });
  return handle(res);
}

export async function getQuiz({ quizId, token }) {
  const res = await fetch(`${API_BASE}/api/quiz/${quizId}`, { headers: authHeaders(token) });
  return handle(res);
}

export async function submitQuiz({ quizId, answers, token }) {
  const res = await fetch(`${API_BASE}/api/quiz/${quizId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ answers }),
  });
  return handle(res);
}

export async function deleteQuiz({ quizId, token }) {
  const res = await fetch(`${API_BASE}/api/quiz/${quizId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  return handle(res);
}

export async function getQuizOverview({ standard, token }) {
  const url = new URL(`${API_BASE}/api/teacher/quiz-overview`);
  url.searchParams.set("standard", standard);
  const res = await fetch(url, { headers: authHeaders(token) });
  return handle(res);
}

import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import StudentLoginPage from "./pages/StudentLoginPage";
import StudentClassPickerPage from "./pages/StudentClassPickerPage";
import TeacherLoginPage from "./pages/TeacherLoginPage";
import ClassroomPickerPage from "./pages/ClassroomPickerPage";
import ClassroomPage from "./pages/ClassroomPage";
import QuizTakePage from "./pages/QuizTakePage";
import TeacherDashboardPage from "./pages/TeacherDashboardPage";
import TeacherStudentsPage from "./pages/TeacherStudentsPage";
import TeacherQuizzesPage from "./pages/TeacherQuizzesPage";
import TeacherQuizAttemptsPage from "./pages/TeacherQuizAttemptsPage";

function loadAuth() {
  try {
    return JSON.parse(localStorage.getItem("school_rag_auth") || "null");
  } catch {
    return null;
  }
}

export default function App() {
  const [auth, setAuth] = useState(loadAuth); // { token, role, standard?, displayName? } | null

  function handleLogin(next) {
    localStorage.setItem("school_rag_auth", JSON.stringify(next));
    setAuth(next);
  }

  function handleLogout() {
    localStorage.removeItem("school_rag_auth");
    setAuth(null);
  }

  function RequireAuth({ children }) {
    if (!auth) return <Navigate to="/" replace />;
    return children;
  }

  function RequireTeacher({ children }) {
    if (!auth) return <Navigate to="/" replace />;
    if (auth.role !== "teacher") return <Navigate to="/" replace />;
    return children;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/student/login" element={<StudentClassPickerPage />} />
        <Route path="/student/login/:standard" element={<StudentLoginPage onLogin={handleLogin}/>} />
        <Route path="/teacher/login" element={<TeacherLoginPage onLogin={handleLogin} />} />

        <Route
          path="/classroom"
          element={
            <RequireTeacher>
              <ClassroomPickerPage token={auth?.token} onLogout={handleLogout} />
            </RequireTeacher>
          }
        />
        <Route
          path="/classroom/:standard"
          element={
            <RequireAuth>
              <ClassroomPage token={auth?.token} role={auth?.role} onLogout={handleLogout} />
            </RequireAuth>
          }
        />
        <Route
          path="/classroom/:standard/quiz/:quizId"
          element={
            <RequireAuth>
              <QuizTakePage token={auth?.token} role={auth?.role} />
            </RequireAuth>
          }
        />

        <Route
          path="/teacher/dashboard"
          element={
            <RequireTeacher>
              <TeacherDashboardPage token={auth?.token} onLogout={handleLogout} />
            </RequireTeacher>
          }
        />
        <Route
          path="/teacher/students"
          element={
            <RequireTeacher>
              <TeacherStudentsPage token={auth?.token} onLogout={handleLogout} />
            </RequireTeacher>
          }
        />
        <Route
          path="/teacher/quizzes"
          element={
            <RequireTeacher>
              <TeacherQuizzesPage token={auth?.token} onLogout={handleLogout} />
            </RequireTeacher>
          }
        />
        <Route
          path="/teacher/quiz-attempts"
          element={
            <RequireTeacher>
              <TeacherQuizAttemptsPage token={auth?.token} onLogout={handleLogout} />
            </RequireTeacher>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

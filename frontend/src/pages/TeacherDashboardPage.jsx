import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, MessageSquare, FileText, ClipboardList, Trophy } from "lucide-react";
import TeacherLayout from "../components/TeacherLayout";
import { getDashboard } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

function StatCard({ icon: Icon, label, value, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left bg-surface border border-paper-line rounded-2xl p-5 hover:border-marker hover:shadow-md transition-all"
    >
      <div className="w-9 h-9 rounded-lg bg-marker/10 flex items-center justify-center mb-3">
        <Icon size={17} className="text-marker" />
      </div>
      <p className="text-2xl font-display font-semibold text-ink">{value ?? "—"}</p>
      <p className="text-xs text-ink-soft mt-0.5">{label}</p>
    </button>
  );
}

export default function TeacherDashboardPage({ token, onLogout }) {
  const navigate = useNavigate();
  const [standard, setStandard] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDashboard({ standard: standard || undefined, token })
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, [standard, token]);

  // Pages like Students/Quizzes always need one specific class, so if the
  // dashboard is showing "All classes" we send them to 10th Standard by default.
  const targetStandard = standard || "10";

  return (
    <TeacherLayout onLogout={onLogout}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold text-ink">Dashboard</h1>
          <select
            value={standard}
            onChange={(e) => setStandard(e.target.value)}
            className="rounded-lg border border-paper-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker"
          >
            <option value="">All classes</option>
            {Object.keys(ORDINAL).map((s) => (
              <option key={s} value={s}>{ORDINAL[s]} Standard</option>
            ))}
          </select>
        </div>

        {loading && <p className="text-sm text-ink-soft">Loading…</p>}

        {!loading && stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <StatCard
              icon={Users}
              label="Students"
              value={stats.student_count}
              onClick={() => navigate(`/teacher/students?standard=${targetStandard}`)}
            />
            <StatCard
              icon={FileText}
              label="Documents"
              value={stats.document_count}
              onClick={() => navigate(standard ? `/classroom/${standard}` : "/classroom")}
            />
            <StatCard
              icon={MessageSquare}
              label="Questions asked"
              value={stats.question_count}
              onClick={() => navigate(`/teacher/students?standard=${targetStandard}`)}
            />
            <StatCard
              icon={ClipboardList}
              label="Quizzes created"
              value={stats.quiz_count}
              onClick={() => navigate(`/teacher/quizzes?standard=${targetStandard}`)}
            />
            <StatCard
              icon={ClipboardList}
              label="Quiz attempts"
              value={stats.quiz_attempt_count}
              onClick={() => navigate(`/teacher/quiz-attempts?standard=${targetStandard}`)}
            />
            <StatCard
              icon={Trophy}
              label="Average quiz score"
              value={stats.average_quiz_score_pct != null ? `${stats.average_quiz_score_pct}%` : "—"}
              onClick={() => navigate(`/teacher/quiz-attempts?standard=${targetStandard}`)}
            />
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}

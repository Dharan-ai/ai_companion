import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, ClipboardList } from "lucide-react";
import TeacherLayout from "../components/TeacherLayout";
import { getQuizOverview } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function TeacherQuizAttemptsPage({ token, onLogout }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [standard, setStandard] = useState(searchParams.get("standard") || "10");
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getQuizOverview({ standard, token })
      .then((res) => setQuizzes(res.quizzes))
      .catch(() => setQuizzes([]))
      .finally(() => setLoading(false));
    setSearchParams(standard ? { standard } : {}, { replace: true });
  }, [standard, token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TeacherLayout onLogout={onLogout}>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold text-ink">Quiz Attempts</h1>
          <select
            value={standard}
            onChange={(e) => setStandard(e.target.value)}
            className="rounded-lg border border-paper-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker"
          >
            {Object.keys(ORDINAL).map((s) => (
              <option key={s} value={s}>{ORDINAL[s]} Standard</option>
            ))}
          </select>
        </div>

        {loading && <p className="text-sm text-ink-soft">Loading…</p>}
        {!loading && quizzes.length === 0 && (
          <p className="text-sm text-ink-soft">No quizzes yet for {ORDINAL[standard]} Standard.</p>
        )}

        <div className="space-y-6">
          {quizzes.map((q) => {
            const attemptedCount = q.students.filter((s) => s.attempted).length;
            return (
              <div key={q.quiz_id} className="bg-surface border border-paper-line rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 border-b border-paper-line">
                  <div className="w-9 h-9 rounded-lg bg-marker/10 flex items-center justify-center shrink-0">
                    <ClipboardList size={17} className="text-marker" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{q.title}</p>
                    <p className="text-xs text-ink-soft">
                      {q.question_count} question{q.question_count !== 1 ? "s" : ""}
                      {q.subject ? ` · ${q.subject}` : ""} · {attemptedCount}/{q.students.length} attempted
                    </p>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <tbody>
                    {q.students.map((s) => (
                      <tr key={s.student_id} className="border-b border-paper-line last:border-0">
                        <td className="px-5 py-2.5">
                          <p className="text-ink">{s.display_name || s.username}</p>
                          <p className="text-xs text-ink-soft">@{s.username}</p>
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          {s.attempted ? (
                            <span className="inline-flex items-center gap-1.5 text-marker text-sm font-medium">
                              <CheckCircle2 size={15} /> {s.score}/{s.total}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-ink-soft/60 text-sm">
                              <XCircle size={15} /> Not attempted
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </TeacherLayout>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, ChevronRight } from "lucide-react";
import { listQuizzes } from "../api";

export default function QuizPanel({ token, standard }) {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    listQuizzes({ standard, token })
      .then(setQuizzes)
      .catch(() => setQuizzes([]))
      .finally(() => setLoading(false));
  }, [standard, token]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin bg-paper">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <h2 className="font-display text-2xl font-semibold text-ink mb-1">Quizzes</h2>
        <p className="text-ink-soft text-sm mb-6">Test yourself on what's been uploaded for this class.</p>

        {loading && <p className="text-sm text-ink-soft">Loading…</p>}
        {!loading && quizzes.length === 0 && (
          <p className="text-sm text-ink-soft">No quizzes yet for this class.</p>
        )}

        <div className="space-y-3">
          {quizzes.map((q) => (
            <button
              key={q.id}
              onClick={() => navigate(`/classroom/${standard}/quiz/${q.id}`)}
              className="w-full flex items-center gap-3 bg-surface border border-paper-line rounded-xl px-4 py-3.5 text-left hover:border-marker hover:shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-lg bg-marker/10 flex items-center justify-center shrink-0">
                <ClipboardList size={17} className="text-marker" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{q.title}</p>
                <p className="text-xs text-ink-soft">
                  {q.question_count} question{q.question_count !== 1 ? "s" : ""}
                  {q.subject ? ` · ${q.subject}` : ""}
                </p>
              </div>
              <ChevronRight size={16} className="text-ink-soft shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

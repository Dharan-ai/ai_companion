import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, Trash2, Loader2, ClipboardList } from "lucide-react";
import TeacherLayout from "../components/TeacherLayout";
import { generateQuiz, listQuizzes, deleteQuiz } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function TeacherQuizzesPage({ token, onLogout }) {
  const [searchParams] = useSearchParams();
  const [standard, setStandard] = useState(searchParams.get("standard") || "10");
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: "", numQuestions: 5, title: "" });
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  function refresh() {
    setLoading(true);
    listQuizzes({ standard, token }).then(setQuizzes).catch(() => setQuizzes([])).finally(() => setLoading(false));
  }

  useEffect(refresh, [standard, token]);

  async function handleGenerate(e) {
    e.preventDefault();
    setGenError("");
    setGenerating(true);
    try {
      await generateQuiz({
        standard,
        subject: form.subject,
        numQuestions: Number(form.numQuestions) || 5,
        title: form.title,
        token,
      });
      setForm({ subject: "", numQuestions: 5, title: "" });
      refresh();
    } catch (err) {
      setGenError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteQuiz({ quizId: id, token });
      refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <TeacherLayout onLogout={onLogout}>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold text-ink">Quizzes</h1>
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

        <form
          onSubmit={handleGenerate}
          className="bg-surface border border-paper-line rounded-2xl p-5 mb-6 space-y-3"
        >
          <p className="text-sm font-medium text-ink">Generate a quiz from uploaded materials</p>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="Topic tag, e.g. Science (optional)"
              className="rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker sm:col-span-1"
            />
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Quiz title (optional)"
              className="rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker sm:col-span-1"
            />
            <input
              type="number"
              min={1}
              max={15}
              value={form.numQuestions}
              onChange={(e) => setForm((f) => ({ ...f, numQuestions: e.target.value }))}
              className="rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker sm:col-span-1"
            />
          </div>
          <button
            type="submit"
            disabled={generating}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-marker hover:bg-marker-dark transition-colors text-white text-sm font-medium py-2.5 px-4 disabled:opacity-60"
          >
            {generating ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {generating ? "Generating…" : "Generate quiz"}
          </button>
          {genError && <p className="text-sm text-red-600">{genError}</p>}
          <p className="text-xs text-ink-soft">
            Uses the materials already uploaded for {ORDINAL[standard]} Standard (and this topic, if given).
            Upload textbooks first from the Classrooms tab if the library is empty.
          </p>
        </form>

        {loading && <p className="text-sm text-ink-soft">Loading…</p>}
        {!loading && quizzes.length === 0 && (
          <p className="text-sm text-ink-soft">No quizzes yet for {ORDINAL[standard]} Standard.</p>
        )}

        <div className="space-y-2">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="flex items-center gap-3 bg-surface border border-paper-line rounded-xl px-4 py-3"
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
              <button
                onClick={() => handleDelete(q.id)}
                disabled={deletingId === q.id}
                className="text-ink-soft hover:text-red-500 shrink-0"
              >
                {deletingId === q.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </TeacherLayout>
  );
}

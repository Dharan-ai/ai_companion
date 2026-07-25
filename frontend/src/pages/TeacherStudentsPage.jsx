import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { UserPlus, Trash2, Loader2 } from "lucide-react";
import TeacherLayout from "../components/TeacherLayout";
import { createStudent, listStudents, deleteStudent } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function TeacherStudentsPage({ token, onLogout }) {
  const [searchParams] = useSearchParams();
  const [standard, setStandard] = useState(searchParams.get("standard") || "10");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ username: "", password: "", displayName: "" });
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  function refresh() {
    setLoading(true);
    listStudents({ standard, token }).then(setStudents).catch(() => setStudents([])).finally(() => setLoading(false));
  }

  useEffect(refresh, [standard, token]);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      await createStudent({ ...form, standard, token });
      setForm({ username: "", password: "", displayName: "" });
      refresh();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteStudent({ studentId: id, token });
      refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <TeacherLayout onLogout={onLogout}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold text-ink">Students</h1>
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
          onSubmit={handleCreate}
          className="bg-surface border border-paper-line rounded-2xl p-5 mb-6 grid sm:grid-cols-4 gap-3 items-end"
        >
          <div className="sm:col-span-1">
            <label className="block text-xs text-ink-soft mb-1">Username</label>
            <input
              required
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              placeholder="asha10"
              className="w-full rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs text-ink-soft mb-1">Password</label>
            <input
              required
              type="text"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="min 4 characters"
              className="w-full rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs text-ink-soft mb-1">Display name (optional)</label>
            <input
              value={form.displayName}
              onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
              placeholder="Asha"
              className="w-full rounded-lg border border-paper-line px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-marker"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="sm:col-span-1 flex items-center justify-center gap-1.5 rounded-lg bg-marker hover:bg-marker-dark transition-colors text-white text-sm font-medium py-2 disabled:opacity-60"
          >
            {creating ? <Loader2 size={15} className="animate-spin" /> : <UserPlus size={15} />}
            Add student
          </button>
          {formError && <p className="sm:col-span-4 text-sm text-red-600">{formError}</p>}
        </form>

        {loading && <p className="text-sm text-ink-soft">Loading…</p>}
        {!loading && students.length === 0 && (
          <p className="text-sm text-ink-soft">No students added yet for {ORDINAL[standard]} Standard.</p>
        )}

        {!loading && students.length > 0 && (
          <div className="bg-surface border border-paper-line rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-paper-line text-left text-xs text-ink-soft uppercase tracking-wide">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Questions</th>
                  <th className="px-4 py-3">Last active</th>
                  <th className="px-4 py-3">Quiz attempts</th>
                  <th className="px-4 py-3">Avg score</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b border-paper-line last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-ink font-medium">{s.display_name || s.username}</p>
                      <p className="text-xs text-ink-soft">@{s.username}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{s.question_count}</td>
                    <td className="px-4 py-3 text-ink-soft">
                      {s.last_active ? new Date(s.last_active).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{s.quiz_attempts}</td>
                    <td className="px-4 py-3 text-ink-soft">
                      {s.average_score_pct != null ? `${s.average_score_pct}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(s.id)}
                        disabled={deletingId === s.id}
                        className="text-ink-soft hover:text-red-500"
                      >
                        {deletingId === s.id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}

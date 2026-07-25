import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, ArrowLeft } from "lucide-react";
import { teacherLogin } from "../api";

export default function TeacherLoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setChecking(true);
    setError("");
    try {
      const { token, role } = await teacherLogin({ password });
      onLogin({ token, role });
      navigate("/teacher/dashboard");
    } catch (err) {
      setError("That code didn't work. Double-check the teacher access code.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-ink-soft hover:text-ink text-sm mb-4"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-10 h-10 rounded-full bg-marker flex items-center justify-center">
            <KeyRound size={18} className="text-paper" strokeWidth={2.5} />
          </div>
          <span className="font-display text-2xl font-semibold text-ink">Teacher Login</span>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-paper-line rounded-2xl p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-ink-soft mb-2">Teacher access code</label>
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your access code"
            className="w-full rounded-lg border border-paper-line px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-marker focus:border-marker"
          />
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
          <button
            type="submit"
            disabled={checking || !password}
            className="mt-4 w-full rounded-lg bg-marker text-white font-medium py-2.5 hover:bg-marker-dark transition-colors disabled:opacity-50"
          >
            {checking ? "Checking…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { studentLogin } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function StudentLoginPage({ onLogin }) {
  const navigate = useNavigate();
  const { standard: pickedStandard } = useParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  if (!ORDINAL[pickedStandard]) {
    navigate("/student/login");
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setChecking(true);
    setError("");
    try {
      const { token, role, standard, display_name } = await studentLogin({ username, password });

      if (standard !== pickedStandard) {
        setError(
          `This account belongs to ${ORDINAL[standard] || standard} Standard, not ${ORDINAL[pickedStandard]}. Please go back and pick the right class.`
        );
        setChecking(false);
        return;
      }

      onLogin({ token, role, standard, displayName: display_name });
      navigate(`/classroom/${standard}`);
    } catch (err) {
      setError("That username or password didn't work. Ask your teacher if you're not sure.");
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <button
          onClick={() => navigate("/student/login")}
          className="flex items-center gap-1.5 text-ink-soft hover:text-ink text-sm mb-4"
        >
          <ArrowLeft size={16} /> Choose a different class
        </button>
        <div className="flex items-center gap-2 justify-center mb-2">
          <div className="w-10 h-10 rounded-full bg-marker flex items-center justify-center">
            <GraduationCap size={18} className="text-paper" strokeWidth={2.5} />
          </div>
          <span className="font-display text-2xl font-semibold text-ink">Student Login</span>
        </div>
        <p className="text-center text-sm text-ink-soft mb-6">
          Logging in to {ORDINAL[pickedStandard]} Standard
        </p>
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-paper-line rounded-2xl p-6 shadow-sm space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-ink-soft mb-2">Username</label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. asha10"
              className="w-full rounded-lg border border-paper-line px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-marker focus:border-marker"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-soft mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="w-full rounded-lg border border-paper-line px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-marker focus:border-marker"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={checking || !username || !password}
            className="w-full rounded-lg bg-marker text-white font-medium py-2.5 hover:bg-marker-dark transition-colors disabled:opacity-50"
          >
            {checking ? "Checking…" : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}

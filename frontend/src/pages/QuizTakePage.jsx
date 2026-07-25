import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { getQuiz, submitQuiz } from "../api";

export default function QuizTakePage({ token, role }) {
  const { standard, quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuiz({ quizId, token }).then(setQuiz).catch((e) => setError(e.message));
  }, [quizId, token]);

  async function handleSubmit() {
    setSubmitting(true);
    setError("");
    try {
      const orderedAnswers = quiz.questions.map((_, i) => answers[i] ?? -1);
      const res = await submitQuiz({ quizId, answers: orderedAnswers, token });
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-4">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    );
  }
  if (!quiz) {
    return <div className="min-h-screen flex items-center justify-center bg-paper text-ink-soft">Loading…</div>;
  }

  const allAnswered = quiz.questions.every((_, i) => answers[i] !== undefined);

  return (
    <div className="min-h-screen bg-paper px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(`/classroom/${standard}`)}
          className="flex items-center gap-1.5 text-ink-soft hover:text-ink text-sm mb-6"
        >
          <ArrowLeft size={16} /> Back to classroom
        </button>

        <h1 className="font-display text-2xl font-semibold text-ink mb-1">{quiz.title}</h1>
        {result && (
          <p className="text-marker font-medium mb-6">
            Score: {result.score} / {result.total}
          </p>
        )}
        {!result && <p className="text-ink-soft text-sm mb-6">Answer all questions, then submit.</p>}

        <div className="space-y-6">
          {quiz.questions.map((q, qi) => (
            <div key={qi} className="bg-surface border border-paper-line rounded-2xl p-5">
              <p className="font-medium text-ink mb-3">{qi + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const selected = answers[qi] === oi;
                  let stateClasses = "border-paper-line hover:border-marker/50";
                  let icon = null;
                  if (result) {
                    const correctIndex = result.correct_answers[qi];
                    if (oi === correctIndex) {
                      stateClasses = "border-marker bg-marker/5";
                      icon = <CheckCircle2 size={16} className="text-marker" />;
                    } else if (selected && oi !== correctIndex) {
                      stateClasses = "border-red-300 bg-red-50";
                      icon = <XCircle size={16} className="text-red-500" />;
                    }
                  } else if (selected) {
                    stateClasses = "border-marker bg-marker/5";
                  }
                  return (
                    <button
                      key={oi}
                      disabled={!!result}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm text-ink transition-colors ${stateClasses}`}
                    >
                      <span>{opt}</span>
                      {icon}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

        {!result && role === "student" && (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="mt-6 w-full rounded-xl bg-marker hover:bg-marker-dark transition-colors text-white font-medium py-3 disabled:opacity-40"
          >
            {submitting ? "Submitting…" : "Submit answers"}
          </button>
        )}
      </div>
    </div>
  );
}

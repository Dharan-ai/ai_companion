import { useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, KeyRound, ArrowRight } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="text-center max-w-lg">
        <div className="w-16 h-16 rounded-2xl bg-marker flex items-center justify-center mx-auto mb-6">
          <BookOpen size={30} className="text-paper" strokeWidth={2.5} />
        </div>
        <h1 className="font-display text-4xl font-semibold text-ink mb-3">Study Desk</h1>
        <p className="text-ink-soft mb-10">
          Ask questions about your syllabus and textbooks, and get answers grounded only in
          what your school has uploaded — with sources you can check.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate("/student/login")}
            className="group bg-surface border border-paper-line rounded-2xl p-6 text-left hover:border-marker hover:shadow-md transition-all"
          >
            <GraduationCap size={24} className="text-marker mb-3" />
            <p className="font-display text-lg font-semibold text-ink mb-1">Student Login</p>
            <p className="text-xs text-ink-soft">Log in with your username and password.</p>
            <span className="inline-flex items-center gap-1 text-marker text-sm font-medium mt-3">
              Continue <ArrowRight size={14} />
            </span>
          </button>

          <button
            onClick={() => navigate("/teacher/login")}
            className="group bg-surface border border-paper-line rounded-2xl p-6 text-left hover:border-marker hover:shadow-md transition-all"
          >
            <KeyRound size={24} className="text-marker mb-3" />
            <p className="font-display text-lg font-semibold text-ink mb-1">Teacher Login</p>
            <p className="text-xs text-ink-soft">Manage classes, students, and quizzes.</p>
            <span className="inline-flex items-center gap-1 text-marker text-sm font-medium mt-3">
              Continue <ArrowRight size={14} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

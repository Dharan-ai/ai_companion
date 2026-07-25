import { useNavigate } from "react-router-dom";
import { GraduationCap, ArrowLeft } from "lucide-react";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function StudentClassPickerPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-2xl">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-ink-soft hover:text-ink text-sm mb-4"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-marker flex items-center justify-center mx-auto mb-4">
            <GraduationCap size={26} className="text-paper" strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink mb-1">Which class are you in?</h1>
          <p className="text-ink-soft text-sm">Pick your standard, then log in with your username and password.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Object.keys(ORDINAL).map((std) => (
            <button
              key={std}
              onClick={() => navigate(`/student/login/${std}`)}
              className="group bg-surface border border-paper-line rounded-2xl p-5 text-left hover:border-marker hover:shadow-md transition-all"
            >
              <GraduationCap size={20} className="text-marker mb-2" />
              <p className="font-display text-lg font-semibold text-ink">{ORDINAL[std]} Standard</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

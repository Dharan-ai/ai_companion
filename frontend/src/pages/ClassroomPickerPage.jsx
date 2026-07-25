import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import TeacherLayout from "../components/TeacherLayout";
import { getStandards } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function ClassroomPickerPage({ token, onLogout }) {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    getStandards({ token }).then(setCounts).catch(() => setCounts({}));
  }, [token]);

  return (
    <TeacherLayout onLogout={onLogout}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="font-display text-2xl font-semibold text-ink mb-2">Classrooms</h1>
        <p className="text-ink-soft mb-8">
          Pick a standard to manage its textbooks, notes, and chat.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Object.keys(ORDINAL).map((std) => (
            <button
              key={std}
              onClick={() => navigate(`/classroom/${std}`)}
              className="group bg-surface border border-paper-line rounded-2xl p-5 text-left hover:border-marker hover:shadow-md transition-all"
            >
              <GraduationCap size={22} className="text-marker mb-3" />
              <p className="font-display text-lg font-semibold text-ink">
                {ORDINAL[std]} Standard
              </p>
              <p className="text-xs text-ink-soft mt-1">
                {counts[std] ? `${counts[std]} document${counts[std] > 1 ? "s" : ""}` : "No materials yet"}
              </p>
            </button>
          ))}
        </div>
      </div>
    </TeacherLayout>
  );
}

import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageSquare, ClipboardList } from "lucide-react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import QuizPanel from "../components/QuizPanel";
import { listDocuments } from "../api";

const ORDINAL = {
  1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", 6: "6th",
  7: "7th", 8: "8th", 9: "9th", 10: "10th", 11: "11th", 12: "12th",
};

export default function ClassroomPage({ token, role, onLogout }) {
  const { standard } = useParams();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");
  const [tab, setTab] = useState("chat");

  const refresh = useCallback(() => {
    listDocuments({ token, standard }).then(setDocuments).catch(() => setDocuments([]));
  }, [token, standard]);

  useEffect(() => {
    if (!ORDINAL[standard]) {
      navigate("/classroom");
      return;
    }
    setSubjectFilter("");
    setTab("chat");
    refresh();
  }, [standard]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ORDINAL[standard]) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar
        token={token}
        role={role}
        onLogout={onLogout}
        standard={standard}
        standardLabel={ORDINAL[standard]}
        documents={documents}
        onDocumentsChange={refresh}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
      />
      <div className="flex-1 flex flex-col h-screen">
        <div className="flex items-center gap-1 border-b border-paper-line bg-paper px-6 pt-4">
          <button
            onClick={() => setTab("chat")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === "chat" ? "border-marker text-ink" : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            <MessageSquare size={15} /> Chat
          </button>
          <button
            onClick={() => setTab("quizzes")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === "quizzes" ? "border-marker text-ink" : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            <ClipboardList size={15} /> Quizzes
          </button>
        </div>

        {tab === "chat" ? (
          <ChatWindow
            token={token}
            standard={standard}
            subjectFilter={subjectFilter}
            hasDocuments={documents.length > 0}
          />
        ) : (
          <QuizPanel token={token} standard={standard} />
        )}
      </div>
    </div>
  );
}

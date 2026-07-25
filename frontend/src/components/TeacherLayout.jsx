import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, GraduationCap, Users, ClipboardList, LogOut, BookOpen } from "lucide-react";

const NAV_ITEMS = [
  { to: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/classroom", label: "Classrooms", icon: GraduationCap },
  { to: "/teacher/students", label: "Students", icon: Users },
  { to: "/teacher/quizzes", label: "Quizzes", icon: ClipboardList },
];

export default function TeacherLayout({ onLogout, children }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper">
      <div className="border-b border-paper-line bg-surface px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-marker flex items-center justify-center">
              <BookOpen size={14} className="text-paper" strokeWidth={2.5} />
            </div>
            <span className="font-display text-base font-semibold text-ink">Study Desk</span>
          </div>
          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? "bg-marker/10 text-marker" : "text-ink-soft hover:text-ink"
                  }`
                }
              >
                <Icon size={15} /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <button
          onClick={() => {
            onLogout();
            navigate("/");
          }}
          className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
        >
          <LogOut size={15} /> Log out
        </button>
      </div>
      <div>{children}</div>
    </div>
  );
}

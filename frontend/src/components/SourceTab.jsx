import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function SourceTab({ source, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="tab-pop">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full bg-ochre-soft text-ochre px-2.5 py-1 text-xs font-mono hover:brightness-95 transition"
      >
        <span className="font-semibold">{index}</span>
        <span className="max-w-[9rem] truncate">{source.document_name}</span>
        {source.page && <span className="text-ochre/70">p.{source.page}</span>}
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1.5 rounded-lg border border-ochre-soft bg-white px-3 py-2 text-xs text-ink-soft leading-relaxed">
          "{source.chunk_text.slice(0, 320)}{source.chunk_text.length > 320 ? "…" : ""}"
        </div>
      )}
    </div>
  );
}

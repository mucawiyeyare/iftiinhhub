import React from "react";

// Common subjects offered at IftiinHub. Admins can tap to add/remove them,
// or type any other subject manually in the text box.
const SUBJECT_OPTIONS = [
  "Excel",
  "Power BI",
  "SQL",
  "R",
  "Python",
  "Power Query",
  "DAX",
  "Tableau",
  "Statistics",
  "SPSS",
];

const SUBJECT_PRESETS = [
  { label: "Excel + Power BI", subjects: ["Excel", "Power BI"] },
  {
    label: "Excel + Power BI + SQL",
    subjects: ["Excel", "Power BI", "SQL"],
  },
  {
    label: "Excel, Power BI, SQL, R, Python",
    subjects: ["Excel", "Power BI", "SQL", "R", "Python"],
  },
];

// Convert "Excel, Power BI" <-> ["Excel", "Power BI"]
const parseSubjects = (value) => {
  const list = Array.isArray(value) ? value : String(value || "").split(",");
  return list.map((s) => String(s).trim()).filter(Boolean);
};

const sameSubject = (a, b) => a.toLowerCase() === b.toLowerCase();

const SubjectPicker = ({ value, onChange, label = "Subjects Taken" }) => {
  const selected = parseSubjects(value);

  const emit = (list) => onChange(list.join(", "));

  const toggle = (subject) => {
    const exists = selected.some((s) => sameSubject(s, subject));
    emit(
      exists
        ? selected.filter((s) => !sameSubject(s, subject))
        : [...selected, subject],
    );
  };

  return (
    <div>
      <label className="block font-bold text-slate-800 mb-1">{label}</label>

      {/* One-click combinations */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {SUBJECT_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => emit(p.subjects)}
            className="text-[11px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 font-semibold border border-blue-200 cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Individual subject toggles */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {SUBJECT_OPTIONS.map((subject) => {
          const active = selected.some((s) => sameSubject(s, subject));
          return (
            <button
              key={subject}
              type="button"
              onClick={() => toggle(subject)}
              aria-pressed={active}
              className={`text-xs px-3 py-1 rounded-full font-bold border transition cursor-pointer ${
                active
                  ? "bg-amber-500 border-amber-500 text-slate-950 shadow-sm"
                  : "bg-white border-slate-300 text-slate-600 hover:border-amber-400"
              }`}
            >
              {active ? "✓ " : "+ "}
              {subject}
            </button>
          );
        })}
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Excel, Power BI, SQL, R, Python"
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
      />
      <p className="text-[11px] text-slate-400 mt-1">
        These subjects are printed on the certificate. Tap to add/remove, or
        type any subject separated by commas.
      </p>
    </div>
  );
};

export default SubjectPicker;

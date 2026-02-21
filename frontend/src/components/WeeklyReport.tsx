"use client";

interface WeeklyReportProps {
  report: string;
  weekNumber: number;
  changes: Record<string, string>;
}

interface ReportSection {
  key: string;
  label: string;
  content: string;
}

function parseReport(text: string): ReportSection[] {
  const sections: ReportSection[] = [];
  const keys = ["PROGRESS", "CONCERN", "ADJUST", "FOCUS", "NEXT WEEK"];

  for (const key of keys) {
    const pattern = new RegExp(`${key}:\\s*(.+?)(?=(?:${keys.join("|")})|$)`, "s");
    const match = text.match(pattern);
    if (match) {
      sections.push({
        key,
        label: key,
        content: match[1].trim(),
      });
    }
  }

  return sections;
}

const sectionColors: Record<string, string> = {
  PROGRESS: "text-green-400",
  CONCERN: "text-amber-400",
  ADJUST: "text-blue-400",
  FOCUS: "text-gold",
  "NEXT WEEK": "text-cream/60",
};

export default function WeeklyReport({
  report,
  weekNumber,
  changes,
}: WeeklyReportProps) {
  const sections = parseReport(report);

  return (
    <div className="card-dark">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-heading text-xl text-cream">
          Week {weekNumber} Report
        </h3>
        <div className="flex gap-2">
          {Object.entries(changes).map(([key, direction]) => (
            <span
              key={key}
              className={`font-mono text-[10px] px-2 py-1 border ${
                direction === "improved"
                  ? "border-green-400/30 text-green-400"
                  : direction === "worsened"
                  ? "border-amber-400/30 text-amber-400"
                  : "border-gold/20 text-muted-grey"
              }`}
            >
              {key}: {direction === "improved" ? "\u2191" : direction === "worsened" ? "\u2193" : "\u2192"}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <div key={section.key}>
            <p
              className={`font-mono text-[10px] tracking-[0.3em] uppercase mb-1 ${
                sectionColors[section.key] || "text-gold"
              }`}
            >
              {section.label}
            </p>
            <p className="font-mono text-xs text-cream/70 leading-relaxed">
              {section.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

interface RecommendationDisplayProps {
  recommendation: string;
}

interface Section {
  type: "opening" | "step" | "habit" | "closing";
  label?: string;
  content: string;
}

function parseRecommendation(text: string): Section[] {
  const sections: Section[] = [];
  const lines = text.split("\n").filter((l) => l.trim());

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith("OPENING:")) {
      sections.push({
        type: "opening",
        content: trimmed.replace("OPENING:", "").trim(),
      });
    } else if (trimmed.match(/^STEP \d/)) {
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx !== -1) {
        const label = trimmed.substring(0, colonIdx).trim();
        const content = trimmed.substring(colonIdx + 1).trim();
        sections.push({ type: "step", label, content });
      }
    } else if (trimmed.startsWith("HABIT:")) {
      sections.push({
        type: "habit",
        content: trimmed.replace("HABIT:", "").trim(),
      });
    } else if (trimmed.startsWith("CLOSING:")) {
      sections.push({
        type: "closing",
        content: trimmed.replace("CLOSING:", "").trim(),
      });
    }
  }

  return sections;
}

export default function RecommendationDisplay({
  recommendation,
}: RecommendationDisplayProps) {
  const sections = parseRecommendation(recommendation);

  return (
    <div className="space-y-6">
      {sections.map((section, i) => {
        switch (section.type) {
          case "opening":
            return (
              <p
                key={i}
                className="font-heading text-lg md:text-xl text-cream/90 leading-relaxed"
              >
                {section.content}
              </p>
            );

          case "step":
            return (
              <div
                key={i}
                className="border-l-2 border-gold pl-4 md:pl-6 py-2"
              >
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-2">
                  {section.label}
                </p>
                <p className="font-mono text-xs text-cream/80 leading-relaxed">
                  {section.content}
                </p>
              </div>
            );

          case "habit":
            return (
              <div
                key={i}
                className="bg-gold/5 border border-gold/15 p-4 md:p-6"
              >
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-2">
                  Daily Habit
                </p>
                <p className="font-mono text-xs text-cream/80 leading-relaxed">
                  {section.content}
                </p>
              </div>
            );

          case "closing":
            return (
              <p
                key={i}
                className="font-heading text-lg text-gold italic text-center pt-4"
              >
                {section.content}
              </p>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

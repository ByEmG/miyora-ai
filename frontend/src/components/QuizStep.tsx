"use client";

interface QuizStepProps {
  question: string;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}

export default function QuizStep({
  question,
  options,
  selected,
  onSelect,
}: QuizStepProps) {
  return (
    <div>
      <h2 className="font-heading text-2xl md:text-3xl text-cream font-light mb-8 text-center">
        {question}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onSelect(option)}
            className={`p-4 border text-left font-mono text-sm transition-all duration-300 ${
              selected === option
                ? "border-gold bg-gold/10 text-gold"
                : "border-gold/20 text-cream/70 hover:border-gold/50 hover:text-cream"
            }`}
          >
            <span className="flex items-center gap-3">
              <span
                className={`w-3 h-3 border flex-shrink-0 flex items-center justify-center ${
                  selected === option ? "border-gold" : "border-gold/30"
                }`}
              >
                {selected === option && (
                  <span className="w-1.5 h-1.5 bg-gold" />
                )}
              </span>
              {option}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

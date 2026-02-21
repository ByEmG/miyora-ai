"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QuizStep from "@/components/QuizStep";

const questions = [
  {
    key: "skin_type",
    question: "How would you describe your skin type?",
    options: ["Oily", "Dry", "Combination", "Normal", "Not sure"],
  },
  {
    key: "concern",
    question: "What is your main skin concern?",
    options: ["Acne", "Dark spots", "Dryness", "Anti-aging", "Texture"],
  },
  {
    key: "midday",
    question: "How does your skin feel by midday?",
    options: ["Shiny", "Tight", "Fine", "Mixed"],
  },
  {
    key: "routine",
    question: "What does your current routine look like?",
    options: [
      "Nothing",
      "Basic (cleanser + moisturiser)",
      "Full routine",
      "Many products, no results",
    ],
  },
  {
    key: "environment",
    question: "What best describes your daily environment?",
    options: [
      "City / urban",
      "Mostly indoors",
      "Outdoors frequently",
      "Travel frequently",
    ],
  },
];

export default function QuizPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const current = questions[step];
  const isLastStep = step === questions.length - 1;
  const canProceed = answers[current.key] !== undefined;

  const handleSelect = (value: string) => {
    setAnswers((prev) => ({ ...prev, [current.key]: value }));
  };

  const handleNext = () => {
    if (!canProceed) return;
    if (isLastStep) {
      // Save answers to sessionStorage and navigate to scan
      sessionStorage.setItem("miyora_quiz", JSON.stringify(answers));
      router.push("/scan");
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  return (
    <main className="bg-black min-h-screen flex flex-col">
      {/* Header */}
      <nav className="border-b border-gold/10 px-6 md:px-12 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-gold text-xl tracking-[0.3em] font-light"
        >
          MIYORA AI
        </Link>
        <p className="font-mono text-[10px] text-muted-grey tracking-widest uppercase">
          Skin Profile
        </p>
      </nav>

      {/* Progress Bar */}
      <div className="px-6 md:px-12 pt-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-2">
            <p className="font-mono text-[10px] text-muted-grey tracking-wider">
              QUESTION {step + 1} OF {questions.length}
            </p>
            <p className="font-mono text-[10px] text-gold tracking-wider">
              {Math.round(((step + 1) / questions.length) * 100)}%
            </p>
          </div>
          <div className="h-px bg-gold/10 relative">
            <div
              className="h-px bg-gold transition-all duration-500"
              style={{
                width: `${((step + 1) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Quiz Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-xl">
          <QuizStep
            question={current.question}
            options={current.options}
            selected={answers[current.key] || ""}
            onSelect={handleSelect}
          />

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-12 max-w-lg mx-auto">
            <button
              onClick={handleBack}
              disabled={step === 0}
              className={`font-mono text-xs tracking-wider transition-colors ${
                step === 0
                  ? "text-gold/20 cursor-not-allowed"
                  : "text-muted-grey hover:text-cream"
              }`}
            >
              &larr; BACK
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed}
              className={`btn-primary text-xs ${
                !canProceed ? "opacity-30 cursor-not-allowed" : ""
              }`}
            >
              {isLastStep ? "Next: Face Scan" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

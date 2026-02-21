"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function EmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasQuiz, setHasQuiz] = useState(false);

  useEffect(() => {
    const quiz = sessionStorage.getItem("miyora_quiz");
    if (!quiz) {
      router.push("/quiz");
    } else {
      setHasQuiz(true);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const quizData = JSON.parse(
        sessionStorage.getItem("miyora_quiz") || "{}"
      );
      const faceImageBase64 = sessionStorage.getItem("miyora_face_image");

      const formData = new FormData();
      formData.append("email", email);
      formData.append("skin_type", quizData.skin_type || "");
      formData.append("concern", quizData.concern || "");
      formData.append("midday", quizData.midday || "");
      formData.append("routine", quizData.routine || "");
      formData.append("environment", quizData.environment || "");

      // Convert base64 face image back to blob if present
      if (faceImageBase64) {
        const response = await fetch(faceImageBase64);
        const blob = await response.blob();
        formData.append("face_image", blob, "face_scan.jpg");
      }

      const res = await fetch(`${API_URL}/diagnose`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Consultation failed. Please try again.");
      }

      const data = await res.json();

      // Store result and navigate
      sessionStorage.setItem("miyora_result", JSON.stringify(data));
      sessionStorage.setItem("miyora_email", email);
      router.push("/result");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
      setIsLoading(false);
    }
  };

  if (!hasQuiz) return null;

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
          Almost There
        </p>
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {isLoading ? (
            /* Loading State */
            <div className="text-center">
              <div className="mb-8">
                <div className="w-12 h-12 border border-gold/30 mx-auto relative">
                  <div className="absolute inset-0 border border-gold animate-spin" />
                </div>
              </div>
              <h1 className="font-heading text-3xl text-cream font-light mb-4">
                Analysing your skin...
              </h1>
              <p className="font-mono text-xs text-muted-grey leading-relaxed max-w-xs mx-auto">
                Our AI is synthesising your skin profile, face scan results, and
                local weather data to build your personalised routine.
              </p>
              <div className="mt-8 space-y-2">
                {[
                  "Reading skin profile",
                  "Processing face scan",
                  "Checking weather conditions",
                  "Generating consultation",
                ].map((step, i) => (
                  <p
                    key={step}
                    className="font-mono text-[10px] text-gold/60 tracking-wider"
                    style={{ animationDelay: `${i * 0.5}s` }}
                  >
                    {step}...
                  </p>
                ))}
              </div>
            </div>
          ) : (
            /* Email Form */
            <div className="text-center">
              <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-4">
                Final Step
              </p>
              <h1 className="font-heading text-3xl md:text-4xl text-cream font-light mb-4">
                Almost there
              </h1>
              <p className="font-mono text-xs text-muted-grey leading-relaxed mb-8">
                Enter your email to receive your personalised skin consultation.
                We&apos;ll also send a copy to your inbox.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="input-field text-center"
                />

                {error && (
                  <p className="font-mono text-xs text-red-400">{error}</p>
                )}

                <button type="submit" className="btn-primary w-full">
                  Reveal My Consultation
                </button>
              </form>

              <p className="font-mono text-[10px] text-muted-grey mt-6 leading-relaxed">
                We respect your privacy. Your email is used only to deliver your
                consultation and optional weekly reports.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import FaceScanner from "@/components/FaceScanner";

const scanDetects = [
  "Acne & blemishes",
  "Dark spots & hyperpigmentation",
  "Oiliness levels",
  "Pore visibility",
  "Skin tone evenness",
  "Estimated skin age",
];

export default function ScanPage() {
  const router = useRouter();
  const [hasQuiz, setHasQuiz] = useState(false);

  useEffect(() => {
    const quiz = sessionStorage.getItem("miyora_quiz");
    if (!quiz) {
      router.push("/quiz");
    } else {
      setHasQuiz(true);
    }
  }, [router]);

  const handleCapture = (blob: Blob) => {
    // Convert blob to base64 and store in sessionStorage
    const reader = new FileReader();
    reader.onloadend = () => {
      sessionStorage.setItem("miyora_face_image", reader.result as string);
      router.push("/email");
    };
    reader.readAsDataURL(blob);
  };

  const handleSkip = () => {
    sessionStorage.removeItem("miyora_face_image");
    router.push("/email");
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
          Face Scan
        </p>
      </nav>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Info Section */}
        <div className="max-w-md mx-auto text-center mb-8">
          <h1 className="font-heading text-3xl md:text-4xl text-cream font-light mb-4">
            AI Skin Analysis
          </h1>
          <p className="font-mono text-xs text-muted-grey leading-relaxed mb-6">
            Position your face within the oval guide. Our AI will analyse your
            skin in seconds.
          </p>

          {/* What we detect */}
          <div className="card-dark mb-6">
            <p className="font-mono text-[10px] text-gold tracking-[0.3em] uppercase mb-3">
              What We Detect
            </p>
            <div className="grid grid-cols-2 gap-2">
              {scanDetects.map((item) => (
                <p
                  key={item}
                  className="font-mono text-[11px] text-cream/60 flex items-center gap-2"
                >
                  <span className="text-gold text-[8px]">&#9670;</span>
                  {item}
                </p>
              ))}
            </div>
          </div>

          {/* Privacy notice */}
          <div className="flex items-start gap-2 text-left">
            <span className="text-gold text-xs mt-0.5">&#9679;</span>
            <p className="font-mono text-[10px] text-muted-grey leading-relaxed">
              Your photo is processed instantly and never stored. We analyse
              skin metrics only — no facial recognition or identity data is
              collected.
            </p>
          </div>
        </div>

        {/* Scanner Component */}
        <FaceScanner onCapture={handleCapture} onSkip={handleSkip} />
      </div>
    </main>
  );
}

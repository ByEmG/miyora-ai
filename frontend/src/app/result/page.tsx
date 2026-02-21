"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import RecommendationDisplay from "@/components/RecommendationDisplay";

interface ResultData {
  recommendation: string;
  scan_results: {
    acne: number;
    dark_spots: number;
    oiliness: number;
    pores: number;
    skin_tone: number;
    skin_age: string;
  } | null;
  weather: {
    city: string;
    temp: number;
    humidity: number;
    uv_index: number;
    air_quality: string;
    description: string;
  };
}

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<ResultData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const data = sessionStorage.getItem("miyora_result");
    if (!data) {
      router.push("/quiz");
      return;
    }
    setResult(JSON.parse(data));
  }, [router]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback — do nothing
    }
  };

  if (!result) return null;

  return (
    <main className="bg-black min-h-screen">
      {/* Header */}
      <nav className="border-b border-gold/10 px-6 md:px-12 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-gold text-xl tracking-[0.3em] font-light"
        >
          MIYORA AI
        </Link>
        <p className="font-mono text-[10px] text-muted-grey tracking-widest uppercase">
          Your Consultation
        </p>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12 md:py-20">
        {/* Title */}
        <div className="text-center mb-12">
          <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-4">
            Analysis Complete
          </p>
          <h1 className="font-heading text-3xl md:text-5xl text-cream font-light">
            Your skin analysis is complete
          </h1>
        </div>

        {/* Scan Results Summary (if available) */}
        {result.scan_results && (
          <div className="card-dark mb-8">
            <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
              Scan Metrics
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Acne", value: result.scan_results.acne },
                { label: "Dark Spots", value: result.scan_results.dark_spots },
                { label: "Oiliness", value: result.scan_results.oiliness },
                { label: "Pores", value: result.scan_results.pores },
                { label: "Skin Tone", value: result.scan_results.skin_tone },
                { label: "Skin Age", value: result.scan_results.skin_age },
              ].map((metric) => (
                <div key={metric.label} className="text-center">
                  <p className="font-heading text-2xl text-gold">
                    {metric.value}
                  </p>
                  <p className="font-mono text-[10px] text-muted-grey mt-1">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weather Context */}
        <div className="card-dark mb-8">
          <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-3">
            Today in {result.weather.city}
          </p>
          <div className="flex flex-wrap gap-4">
            <span className="font-mono text-xs text-cream/60">
              {result.weather.temp}°C
            </span>
            <span className="font-mono text-xs text-cream/60">
              {result.weather.humidity}% humidity
            </span>
            <span className="font-mono text-xs text-cream/60">
              UV {result.weather.uv_index}
            </span>
            <span className="font-mono text-xs text-cream/60">
              Air: {result.weather.air_quality}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent mb-8" />

        {/* Recommendation */}
        <RecommendationDisplay recommendation={result.recommendation} />

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent my-8" />

        {/* Email Confirmation */}
        <div className="card-dark text-center mb-8">
          <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-2">
            Sent to Your Inbox
          </p>
          <p className="font-mono text-xs text-cream/60">
            A copy of this consultation has been emailed to you. Check your
            inbox (and spam folder) for your full report.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/pricing" className="btn-primary flex-1 text-center">
            Explore Weekly Tracking
          </Link>
          <button onClick={handleShare} className="btn-secondary flex-1">
            {copied ? "Link Copied" : "Share Results"}
          </button>
        </div>
      </div>
    </main>
  );
}

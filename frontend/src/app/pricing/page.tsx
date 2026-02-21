"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PricingCard from "@/components/PricingCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const tiers = [
  {
    name: "Free",
    price: "\u00a30",
    period: "",
    tier: "free",
    features: [
      "One AI skin scan",
      "Basic skincare recommendation",
      "Weather-adjusted advice",
      "Email delivery",
    ],
    cta: "Begin Your Consultation",
    highlighted: false,
  },
  {
    name: "Essential",
    price: "\u00a37.99",
    period: "/month",
    tier: "essential",
    features: [
      "Unlimited AI skin scans",
      "Daily weather skin briefing",
      "Weekly progress reports",
      "Email report delivery",
      "Scan history & comparison",
    ],
    cta: "Subscribe to Essential",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "\u00a314.99",
    period: "/month",
    tier: "premium",
    features: [
      "Everything in Essential",
      "Full AI skin consultant",
      "Trend tracking & analytics",
      "Priority recommendations",
      "Product recommendations",
      "Early access to new features",
    ],
    cta: "Subscribe to Premium",
    highlighted: true,
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const handleSelect = (tier: string) => {
    if (tier === "free") {
      router.push("/quiz");
      return;
    }

    const storedEmail = sessionStorage.getItem("miyora_email");
    if (storedEmail) {
      processCheckout(tier, storedEmail);
    } else {
      setSelectedTier(tier);
      setShowEmailPrompt(true);
    }
  };

  const processCheckout = async (tier: string, userEmail: string) => {
    setLoadingTier(tier);

    try {
      const formData = new FormData();
      formData.append("email", userEmail);
      formData.append("tier", tier);

      const res = await fetch(`${API_URL}/create-subscription`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to create checkout session");

      const data = await res.json();
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setLoadingTier(null);
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && selectedTier) {
      sessionStorage.setItem("miyora_email", email);
      setShowEmailPrompt(false);
      processCheckout(selectedTier, email);
    }
  };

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
        <Link
          href="/"
          className="font-mono text-xs text-muted-grey hover:text-cream transition-colors"
        >
          Home
        </Link>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Title */}
        <div className="text-center mb-16">
          <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-4">
            Plans
          </p>
          <h1 className="font-heading text-3xl md:text-5xl text-cream font-light mb-4">
            Choose your level of intelligence
          </h1>
          <p className="font-mono text-xs text-muted-grey max-w-lg mx-auto leading-relaxed">
            From a one-time consultation to full AI-powered skin tracking.
            Cancel anytime.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {tiers.map((tier) => (
            <PricingCard
              key={tier.name}
              name={tier.name}
              price={tier.price}
              period={tier.period}
              features={tier.features}
              cta={tier.cta}
              highlighted={tier.highlighted}
              onSelect={() => handleSelect(tier.tier)}
              loading={loadingTier === tier.tier}
            />
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase text-center mb-8">
            Common Questions
          </p>
          <div className="space-y-6">
            {[
              {
                q: "How does the AI skin scan work?",
                a: "Our AI analyses your face photo using advanced computer vision to detect skin metrics including acne, pore visibility, oiliness, dark spots, and skin tone evenness.",
              },
              {
                q: "Is my photo stored?",
                a: "No. Your photo is processed instantly to extract skin metrics, then immediately discarded. We never store facial images.",
              },
              {
                q: "What happens every week?",
                a: "Every Sunday you\u2019ll receive a notification to take a new scan. Our AI compares your current results with the previous week and generates a personalised progress report.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes. You can cancel your subscription at any time from the dashboard. You\u2019ll continue to have access until the end of your billing period.",
              },
            ].map((faq) => (
              <div key={faq.q} className="card-dark">
                <p className="font-mono text-xs text-cream mb-2">{faq.q}</p>
                <p className="font-mono text-xs text-muted-grey leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Email Prompt Modal */}
      {showEmailPrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <div className="card-dark max-w-sm w-full border-gold">
            <h3 className="font-heading text-xl text-cream mb-4">
              Enter your email
            </h3>
            <p className="font-mono text-xs text-muted-grey mb-6">
              We need your email to set up your subscription.
            </p>
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="input-field"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowEmailPrompt(false)}
                  className="btn-secondary flex-1 text-center"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 text-center">
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

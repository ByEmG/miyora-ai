"use client";

import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Scan",
    description:
      "Our AI analyses your skin using advanced facial recognition, detecting acne, pores, dark spots, oiliness, and more.",
  },
  {
    number: "02",
    title: "Analyse",
    description:
      "We combine your scan with local weather data, your lifestyle, and your skin profile to build a complete picture.",
  },
  {
    number: "03",
    title: "Consult",
    description:
      "Receive a dermatologist-level personalised skincare routine — crafted exclusively for you, delivered instantly.",
  },
];

const testimonials = [
  {
    quote:
      "Miyora told me things about my skin that three dermatologists missed. The weekly tracking is genuinely life-changing.",
    name: "Amara K.",
    detail: "London, 8 weeks tracked",
  },
  {
    quote:
      "I went from a 12-product routine to 3 targeted steps. My skin has never been clearer.",
    name: "James T.",
    detail: "Manchester, Premium member",
  },
  {
    quote:
      "The weather-adjusted recommendations are brilliant. My routine shifts with the seasons automatically.",
    name: "Priya S.",
    detail: "Birmingham, 14 weeks tracked",
  },
];

const pricingTiers = [
  {
    name: "Free",
    price: "£0",
    period: "",
    features: [
      "One AI skin scan",
      "Basic skincare recommendation",
      "Weather-adjusted advice",
    ],
    cta: "Begin Your Consultation",
    href: "/quiz",
    highlighted: false,
  },
  {
    name: "Essential",
    price: "£7.99",
    period: "/month",
    features: [
      "Unlimited AI skin scans",
      "Daily weather skin briefing",
      "Weekly progress reports",
      "Email report delivery",
    ],
    cta: "Subscribe to Essential",
    href: "/pricing",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "£14.99",
    period: "/month",
    features: [
      "Everything in Essential",
      "Full AI skin consultant",
      "Trend tracking & analytics",
      "Priority recommendations",
      "Product recommendations",
    ],
    cta: "Subscribe to Premium",
    href: "/pricing",
    highlighted: true,
  },
];

export default function LandingPage() {
  return (
    <main className="bg-black min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-gold/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between h-16">
          <Link href="/" className="font-heading text-gold text-xl tracking-[0.3em] font-light">
            MIYORA AI
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="font-mono text-xs text-muted-grey hover:text-cream tracking-wider transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="font-mono text-xs text-muted-grey hover:text-cream tracking-wider transition-colors">
              Pricing
            </a>
            <Link href="/quiz" className="btn-primary text-xs py-2 px-6">
              Start
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 pt-16">
        <p className="font-mono text-[10px] tracking-[0.4em] text-muted-grey uppercase mb-6">
          Intelligence-Driven Skincare
        </p>
        <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-cream font-light leading-[1.1] max-w-4xl mb-6">
          Your skin is unique.{" "}
          <span className="gold-gradient-text">Your routine should be too.</span>
        </h1>
        <p className="font-mono text-sm text-muted-grey max-w-xl mb-12 leading-relaxed">
          AI-powered skin analysis meets real-time weather intelligence.
          Receive a personalised skincare consultation crafted exclusively for
          you.
        </p>
        <Link href="/quiz" className="btn-primary">
          Begin Your Consultation
        </Link>
        <div className="mt-16 flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-gold/40" />
          <p className="font-mono text-[10px] text-muted-grey tracking-widest">
            FREE FIRST CONSULTATION
          </p>
          <div className="w-1 h-1 rounded-full bg-gold/40" />
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section-padding max-w-6xl mx-auto">
        <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase text-center mb-4">
          The Process
        </p>
        <h2 className="font-heading text-3xl md:text-5xl text-cream text-center font-light mb-16">
          Three steps to better skin
        </h2>
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {steps.map((step) => (
            <div key={step.number} className="card-dark text-center">
              <p className="font-heading text-5xl text-gold/20 mb-4">
                {step.number}
              </p>
              <h3 className="font-heading text-2xl text-cream mb-4">
                {step.title}
              </h3>
              <p className="font-mono text-xs text-muted-grey leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-md mx-auto px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      {/* Testimonials */}
      <section className="section-padding max-w-6xl mx-auto">
        <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase text-center mb-4">
          Trusted By
        </p>
        <h2 className="font-heading text-3xl md:text-5xl text-cream text-center font-light mb-16">
          What our members say
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.name} className="card-dark">
              <p className="font-mono text-xs text-cream/80 leading-relaxed mb-6 italic">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="border-t border-gold/10 pt-4">
                <p className="font-mono text-xs text-gold">{t.name}</p>
                <p className="font-mono text-[10px] text-muted-grey mt-1">
                  {t.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-md mx-auto px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      {/* Pricing */}
      <section id="pricing" className="section-padding max-w-6xl mx-auto">
        <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase text-center mb-4">
          Plans
        </p>
        <h2 className="font-heading text-3xl md:text-5xl text-cream text-center font-light mb-16">
          Choose your level of intelligence
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {pricingTiers.map((tier) => (
            <div
              key={tier.name}
              className={`card-dark flex flex-col ${
                tier.highlighted ? "border-gold" : ""
              }`}
            >
              {tier.highlighted && (
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Most Popular
                </p>
              )}
              <h3 className="font-heading text-2xl text-cream mb-2">
                {tier.name}
              </h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="font-heading text-4xl text-gold">
                  {tier.price}
                </span>
                {tier.period && (
                  <span className="font-mono text-xs text-muted-grey">
                    {tier.period}
                  </span>
                )}
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {tier.features.map((feature) => (
                  <li
                    key={feature}
                    className="font-mono text-xs text-cream/70 flex items-start gap-2"
                  >
                    <span className="text-gold mt-0.5">+</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={tier.href}
                className={
                  tier.highlighted ? "btn-primary text-center" : "btn-secondary text-center"
                }
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gold/10 py-12 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="font-heading text-lg text-gold tracking-[0.3em] font-light">
              MIYORA AI
            </p>
            <p className="font-mono text-[10px] text-muted-grey mt-1 tracking-wider">
              Intelligence-driven skincare &middot; London
            </p>
          </div>
          <div className="flex items-center gap-8">
            <Link
              href="/quiz"
              className="font-mono text-xs text-muted-grey hover:text-cream transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/pricing"
              className="font-mono text-xs text-muted-grey hover:text-cream transition-colors"
            >
              Pricing
            </Link>
            <a
              href="#"
              className="font-mono text-xs text-muted-grey hover:text-cream transition-colors"
            >
              Privacy
            </a>
            <a
              href="#"
              className="font-mono text-xs text-muted-grey hover:text-cream transition-colors"
            >
              Terms
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

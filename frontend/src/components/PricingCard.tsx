"use client";

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  highlighted: boolean;
  onSelect: () => void;
  loading?: boolean;
}

export default function PricingCard({
  name,
  price,
  period,
  features,
  cta,
  highlighted,
  onSelect,
  loading,
}: PricingCardProps) {
  return (
    <div
      className={`card-dark flex flex-col h-full ${
        highlighted ? "border-gold" : ""
      }`}
    >
      {highlighted && (
        <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
          Most Popular
        </p>
      )}

      <h3 className="font-heading text-2xl text-cream mb-2">{name}</h3>

      <div className="flex items-baseline gap-1 mb-6">
        <span className="font-heading text-4xl text-gold">{price}</span>
        {period && (
          <span className="font-mono text-xs text-muted-grey">{period}</span>
        )}
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {features.map((feature) => (
          <li
            key={feature}
            className="font-mono text-xs text-cream/70 flex items-start gap-2"
          >
            <span className="text-gold mt-0.5">+</span>
            {feature}
          </li>
        ))}
      </ul>

      <button
        onClick={onSelect}
        disabled={loading}
        className={`w-full text-center ${
          highlighted ? "btn-primary" : "btn-secondary"
        } ${loading ? "opacity-50 cursor-wait" : ""}`}
      >
        {loading ? "Processing..." : cta}
      </button>
    </div>
  );
}

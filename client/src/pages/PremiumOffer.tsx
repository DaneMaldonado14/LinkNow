import { Button } from "@/components/ui/button";
import { Check, Sparkles, Crown, Rocket, Zap } from "lucide-react";

interface PremiumOfferProps {
  onAccept: (tier: 'standard' | 'pro') => void;
  onSkip: () => void;
}

const TIERS = [
  {
    name: "Basic",
    icon: Sparkles,
    price: "Free",
    description: "Perfect for getting started",
    features: [
      "Unlimited Discovery",
      "Standard Messaging",
      "Basic Analytics",
      "Interest-Based Filtering"
    ],
    color: "from-muted-foreground/20 to-muted-foreground/10",
    iconColor: "text-muted-foreground",
    popular: false
  },
  {
    name: "Standard",
    icon: Crown,
    price: "$3.99",
    period: "/week",
    description: "Most popular choice",
    features: [
      "Unlimited Discovery",
      "Advanced Analytics",
      "Interest-Based Filtering",
      "Profile Boost",
      "Premium Badge",
      "Ad-Free Experience",
      "Rich Media Sharing",
      "Enhanced Insights"
    ],
    color: "from-primary to-chart-2",
    iconColor: "text-white",
    popular: true
  },
  {
    name: "Pro",
    icon: Rocket,
    price: "$14.99",
    period: "/month",
    description: "Same features, billed monthly",
    features: [
      "Unlimited Discovery",
      "Advanced Analytics",
      "Interest-Based Filtering",
      "Profile Boost",
      "Premium Badge",
      "Ad-Free Experience",
      "Rich Media Sharing",
      "Enhanced Insights"
    ],
    color: "from-chart-2 to-chart-3",
    iconColor: "text-white",
    popular: false
  }
];

export default function PremiumOffer({ onAccept, onSkip }: PremiumOfferProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 animate-gradient overflow-y-auto pb-24">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 animate-gradient mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Choose Your Plan
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Start with Basic and upgrade anytime. All plans include core LinkNow features.
          </p>
        </div>

        {/* Pricing Tiers */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {TIERS.map((tier, idx) => (
            <div
              key={tier.name}
              className={`relative bg-card border rounded-xl p-6 space-y-4 ${
                tier.popular 
                  ? 'border-primary ring-2 ring-primary/20 scale-105 shadow-xl' 
                  : 'border-card-border hover-elevate'
              }`}
              data-testid={`tier-${tier.name.toLowerCase()}`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-primary to-chart-2 animate-gradient rounded-full">
                  <span className="text-xs font-semibold text-white">Most Popular</span>
                </div>
              )}

              <div className="text-center space-y-2">
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br ${tier.color} animate-gradient`}>
                  <tier.icon className={`w-7 h-7 ${tier.iconColor}`} />
                </div>
                <h3 className="text-xl font-bold text-foreground">{tier.name}</h3>
                <p className="text-sm text-muted-foreground">{tier.description}</p>
              </div>

              <div className="text-center py-4">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-3xl font-bold text-foreground">{tier.price}</span>
                  {tier.period && <span className="text-muted-foreground">{tier.period}</span>}
                </div>
              </div>

              <div className="space-y-3">
                {tier.features.map((feature, featureIdx) => (
                  <div key={featureIdx} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              {idx === 1 && (
                <Button
                  onClick={() => onAccept('standard')}
                  className="w-full h-11 bg-gradient-to-r from-primary to-chart-2 animate-gradient hover:opacity-90 transition-opacity"
                  data-testid="button-select-standard"
                >
                  Start 7-Day Free Trial
                </Button>
              )}
              {idx === 2 && (
                <Button
                  onClick={() => onAccept('pro')}
                  variant="outline"
                  className="w-full h-11"
                  data-testid="button-select-pro"
                >
                  Start 7-Day Free Trial
                </Button>
              )}
              {idx === 0 && (
                <Button
                  onClick={onSkip}
                  variant="ghost"
                  className="w-full h-11"
                  data-testid="button-select-basic"
                >
                  Continue with Basic
                </Button>
              )}
            </div>
          ))}
        </div>

        {/* Info Banner */}
        <div className="mb-8 p-6 bg-gradient-to-r from-primary/10 to-chart-2/10 animate-gradient rounded-xl border border-primary/20">
          <div className="flex items-start gap-3">
            <Zap className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-foreground mb-1">
                Free During Beta
              </h3>
              <p className="text-sm text-muted-foreground">
                All premium features are completely free during our beta period.
                Upgrade now to lock in early access and exclusive benefits!
              </p>
            </div>
          </div>
        </div>

        {/* Skip Option */}
        <div className="text-center space-y-4">
          <Button
            onClick={onSkip}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-skip-all"
          >
            I'll decide later
          </Button>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            All plans include 24/7 support and regular feature updates • Cancel anytime • No hidden fees
          </p>
        </div>
      </div>
    </div>
  );
}

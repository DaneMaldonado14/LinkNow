import { Button } from "@/components/ui/button";
import { Check, Sparkles, Zap, Globe, Shield } from "lucide-react";

interface PremiumOfferProps {
  onAccept: () => void;
  onSkip: () => void;
}

export default function PremiumOffer({ onAccept, onSkip }: PremiumOfferProps) {
  const features = [
    {
      icon: Globe,
      title: "Extended Range",
      description: "Connect with users up to 100 miles away",
      color: "from-primary to-chart-2"
    },
    {
      icon: Zap,
      title: "Priority Connections",
      description: "Your profile appears first in discovery",
      color: "from-chart-2 to-chart-3"
    },
    {
      icon: Shield,
      title: "Advanced Privacy",
      description: "Control who can see your profile and when",
      color: "from-chart-3 to-primary"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-chart-2 mb-4">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Unlock Premium Features
          </h1>
          <p className="text-muted-foreground">
            Get the most out of LinkNow with exclusive premium benefits
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-card border border-card-border rounded-xl p-4 hover-elevate"
              data-testid={`premium-feature-${idx}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center flex-shrink-0`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
                <Check className="w-5 h-5 text-primary flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-2 border-primary/20 rounded-xl p-6 text-center space-y-2">
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-4xl font-bold text-foreground">$9.99</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Cancel anytime • 7-day free trial
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={onAccept}
            className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-chart-2 hover:opacity-90 transition-opacity"
            data-testid="button-accept-premium"
          >
            Start Free Trial
          </Button>
          <Button
            onClick={onSkip}
            variant="ghost"
            className="w-full h-12 text-base"
            data-testid="button-skip-premium"
          >
            Continue with Basic
          </Button>
        </div>

        {/* Fine Print */}
        <p className="text-xs text-center text-muted-foreground">
          By starting your trial, you agree to our subscription terms. You can cancel anytime before the trial ends.
        </p>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Check, Crown, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChooseYourPlanProps {
  onBack: () => void;
}

const PLANS = [
  {
    name: "Basic",
    price: "$0",
    period: "/month",
    description: "Perfect for getting started",
    features: [
      "500ft proximity range",
      "Basic discovery",
      "Standard messaging",
      "5 connections per day"
    ],
    popular: false,
    cta: "Current Plan",
    variant: "outline" as const
  },
  {
    name: "Premium",
    price: "$9.99",
    period: "/month",
    description: "Most popular choice",
    features: [
      "1000ft proximity range",
      "Unlimited discovery",
      "Advanced analytics",
      "Profile boost",
      "Premium badge",
      "Ad-free experience",
      "Rich media sharing",
      "Unlimited connections"
    ],
    popular: true,
    cta: "Upgrade to Premium",
    variant: "default" as const
  },
  {
    name: "Pro",
    price: "$19.99",
    period: "/month",
    description: "For power networkers",
    features: [
      "Everything in Premium",
      "Extended 2000ft range",
      "Priority support",
      "Advanced insights",
      "Custom profile themes",
      "Early feature access",
      "Verified badge"
    ],
    popular: false,
    cta: "Upgrade to Pro",
    variant: "secondary" as const
  }
];

export default function ChooseYourPlan({ onBack }: ChooseYourPlanProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const { toast } = useToast();

  const handleSelectPlan = (planName: string) => {
    if (planName === "Basic") {
      toast({
        title: "Current Plan",
        description: "You're already on the Basic plan",
      });
    } else {
      toast({
        title: "Coming Soon",
        description: `${planName} plan will be available soon - Free during beta!`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-plans"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">Choose Your Plan</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <Button
            variant={billingCycle === "monthly" ? "default" : "outline"}
            onClick={() => setBillingCycle("monthly")}
            data-testid="button-monthly"
          >
            Monthly
          </Button>
          <Button
            variant={billingCycle === "yearly" ? "default" : "outline"}
            onClick={() => setBillingCycle("yearly")}
            data-testid="button-yearly"
          >
            Yearly
            <span className="ml-2 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
              Save 20%
            </span>
          </Button>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan, idx) => (
            <Card
              key={idx}
              className={`relative p-6 ${
                plan.popular
                  ? "border-2 border-primary shadow-xl scale-105"
                  : ""
              }`}
              data-testid={`plan-card-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-chart-2 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                  <Crown className="w-4 h-4" />
                  Most Popular
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {plan.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex items-end justify-center gap-1">
                  <span className="text-4xl font-bold text-foreground">
                    {billingCycle === "yearly" && plan.price !== "$0"
                      ? `$${(parseFloat(plan.price.replace("$", "")) * 12 * 0.8).toFixed(2)}`
                      : plan.price}
                  </span>
                  <span className="text-muted-foreground mb-1">
                    {billingCycle === "yearly" ? "/year" : plan.period}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, featureIdx) => (
                  <li
                    key={featureIdx}
                    className="flex items-start gap-2 text-sm"
                    data-testid={`feature-${idx}-${featureIdx}`}
                  >
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.variant}
                className={`w-full ${
                  plan.popular
                    ? "bg-gradient-to-r from-primary to-chart-2"
                    : ""
                }`}
                onClick={() => handleSelectPlan(plan.name)}
                data-testid={`button-select-${plan.name.toLowerCase()}`}
              >
                {plan.cta}
              </Button>
            </Card>
          ))}
        </div>

        {/* Info Banner */}
        <div className="mt-8 p-6 bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-xl border border-primary/20">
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

        {/* FAQ or Additional Info */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>All plans include 24/7 support and regular feature updates</p>
          <p className="mt-2">Cancel anytime • No hidden fees</p>
        </div>
      </div>
    </div>
  );
}

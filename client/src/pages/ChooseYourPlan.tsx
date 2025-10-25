import { useState, useEffect } from "react";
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
    billingType: "monthly" as const,
    description: "Perfect for getting started",
    features: [
      "Unlimited Discovery",
      "Standard Messaging",
      "Basic Analytics",
      "Interest-Based Filtering"
    ],
    popular: false,
    cta: "Current Plan",
    variant: "outline" as const
  },
  {
    name: "Standard",
    price: "$3.99",
    period: "/week",
    billingType: "weekly" as const,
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
    popular: true,
    cta: "Upgrade to Standard",
    variant: "default" as const
  },
  {
    name: "Pro",
    price: "$14.99",
    period: "/month",
    billingType: "monthly" as const,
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
    popular: false,
    cta: "Upgrade to Pro",
    variant: "secondary" as const
  }
];

export default function ChooseYourPlan({ onBack }: ChooseYourPlanProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const { toast } = useToast();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectPlan = async (planName: string) => {
    const tierMap: Record<string, string> = {
      'Basic': 'basic',
      'Standard': 'standard',
      'Pro': 'pro'
    };
    
    const tier = tierMap[planName];
    const currentTier = localStorage.getItem('selectedTier') || 'basic';
    
    if (tier === currentTier) {
      toast({
        title: "Current Plan",
        description: `You're already on the ${planName} plan`,
      });
      return;
    }
    
    // Update tier in localStorage
    localStorage.setItem('selectedTier', tier);
    
    // If upgrading to premium, automatically enable Boost Profile
    if (tier !== 'basic') {
      try {
        const { apiRequest } = await import('@/lib/queryClient');
        await apiRequest("PATCH", "/api/profile/premium-features", {
          boostProfile: true,
          tier: tier
        });
      } catch (error) {
        console.error("Failed to enable boost profile:", error);
      }
    }
    
    toast({
      title: `${planName} Plan Activated`,
      description: tier === 'basic' 
        ? "You've switched to the Basic plan" 
        : "Your premium features are now active!",
    });
    
    // Reload to apply changes
    setTimeout(() => window.location.reload(), 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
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

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-11 md:gap-15">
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
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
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
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground mb-1">
                    {plan.period}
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
                    ? "bg-gradient-to-r from-primary to-chart-2 animate-gradient"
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
        <div className="mt-8 p-6 bg-gradient-to-r from-primary/10 to-chart-2/10 animate-gradient rounded-xl border border-primary/20">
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

        {/* I'll decide later button */}
        <div className="mt-6 flex justify-center">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground underline"
            data-testid="button-decide-later"
          >
            I'll decide later
          </Button>
        </div>
      </div>
    </div>
  );
}

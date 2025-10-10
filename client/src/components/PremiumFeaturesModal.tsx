import { X, Users, BarChart3, Zap, Star, Volume2, Image, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface PremiumFeaturesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

const PREMIUM_FEATURES = [
  {
    icon: Users,
    title: "Unlimited Discovery",
    description: "Connect with everyone nearby",
    color: "text-yellow-500"
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Get detailed insights about your profile performance and engagement",
    color: "text-yellow-500"
  },
  {
    icon: Zap,
    title: "Profile Boost",
    description: "Increase your profile visibility with priority positioning",
    color: "text-yellow-500"
  },
  {
    icon: Star,
    title: "Premium Badge",
    description: "Display your premium status with an exclusive golden badge",
    color: "text-yellow-500"
  },
  {
    icon: Volume2,
    title: "Ad-Free Experience",
    description: "Enjoy seamless networking without any interruptions",
    color: "text-yellow-500"
  },
  {
    icon: Image,
    title: "Rich Media Sharing",
    description: "Share photos, videos, and voice notes in your conversations",
    color: "text-yellow-500"
  },
  {
    icon: TrendingUp,
    title: "Enhanced Insights",
    description: "Upgraded insights into your networking success and engagement",
    color: "text-yellow-500"
  }
];

export default function PremiumFeaturesModal({ isOpen, onClose, onUpgrade }: PremiumFeaturesModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            data-testid="premium-backdrop"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg max-h-[90vh] mx-auto bg-card rounded-3xl shadow-2xl border border-card-border z-50 overflow-y-auto"
            data-testid="premium-modal"
          >
            {/* Header */}
            <div className="sticky top-0 bg-card border-b border-card-border p-6 z-10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-500 to-yellow-600 bg-clip-text text-transparent">
                  LinkNow Premium
                </h2>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  data-testid="button-close-premium"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-muted-foreground mt-2">
                You now have access to all premium features
              </p>
            </div>

            {/* Features List */}
            <div className="p-6 space-y-3">
              {PREMIUM_FEATURES.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border border-card-border hover-elevate transition-all"
                  data-testid={`premium-feature-${idx}`}
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{feature.title}</h3>
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    </div>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-card border-t border-card-border p-6">
              <Button
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-semibold py-6 rounded-full"
                onClick={onUpgrade}
                data-testid="button-upgrade-now"
              >
                Upgrade to Premium
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

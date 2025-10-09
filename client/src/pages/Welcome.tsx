import OnboardingScreen from "@/components/OnboardingScreen";
import { Compass } from "lucide-react";

interface WelcomeProps {
  onComplete: () => void;
}

export default function Welcome({ onComplete }: WelcomeProps) {
  return (
    <OnboardingScreen
      icon={<Compass className="w-16 h-16" />}
      title="LinkNow"
      description="Connect with people nearby in real-time. Perfect for conferences, events, and spontaneous networking."
      buttonText="Get Started"
      onNext={onComplete}
      step={1}
      totalSteps={3}
    />
  );
}

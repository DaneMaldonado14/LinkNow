import OnboardingScreen from "@/components/OnboardingScreen";
import { Zap } from "lucide-react";

interface WelcomeProps {
  onComplete: () => void;
}

export default function Welcome({ onComplete }: WelcomeProps) {
  return (
    <OnboardingScreen
      icon={<Zap className="w-16 h-16" />}
      title="LinkNow"
      description="Connect with people around you in real time. Network, chat, and make connections that matter."
      buttonText="Get Started"
      onNext={onComplete}
      step={1}
      totalSteps={3}
    />
  );
}

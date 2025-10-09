import OnboardingScreen from "@/components/OnboardingScreen";
import { MapPin } from "lucide-react";

interface LocationPermissionProps {
  onComplete: () => void;
}

export default function LocationPermission({ onComplete }: LocationPermissionProps) {
  return (
    <OnboardingScreen
      icon={<MapPin className="w-16 h-16" />}
      title="Enable Location"
      description="We need your location to find people nearby within 50-500 feet. Your location updates every 30 seconds for privacy."
      buttonText="Allow Location Access"
      onNext={onComplete}
      step={2}
      totalSteps={3}
    />
  );
}

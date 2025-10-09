import OnboardingScreen from '../OnboardingScreen';
import { MapPin } from 'lucide-react';

export default function OnboardingScreenExample() {
  return (
    <OnboardingScreen
      icon={<MapPin className="w-12 h-12" />}
      title="Find People Nearby"
      description="Connect with people within 50-500 feet. Perfect for conferences, events, and networking opportunities."
      buttonText="Enable Location"
      onNext={() => console.log('Next clicked')}
      step={1}
      totalSteps={3}
    />
  );
}

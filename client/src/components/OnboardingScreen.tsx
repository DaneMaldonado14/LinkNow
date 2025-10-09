import { Button } from "@/components/ui/button";

interface OnboardingScreenProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  onNext: () => void;
  step?: number;
  totalSteps?: number;
}

export default function OnboardingScreen({
  icon,
  title,
  description,
  buttonText,
  onNext,
  step,
  totalSteps
}: OnboardingScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-background via-card to-background p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,217,255,0.15),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(184,39,252,0.15),transparent_50%)]" />
      
      <div className="relative z-10 flex flex-col items-center max-w-md text-center space-y-8 animate-fade-in">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center text-white">
            {icon}
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <Button
          size="lg"
          className="w-full rounded-full text-lg py-6"
          onClick={() => {
            onNext();
            console.log(`Clicked: ${buttonText}`);
          }}
          data-testid="button-onboarding-next"
        >
          {buttonText}
        </Button>

        {step && totalSteps && (
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step - 1
                    ? 'w-8 bg-primary'
                    : 'w-1.5 bg-muted'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

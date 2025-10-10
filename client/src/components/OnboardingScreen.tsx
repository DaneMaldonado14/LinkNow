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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-card animate-gradient p-6 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,217,255,0.2),transparent_60%),radial-gradient(circle_at_70%_80%,rgba(184,39,252,0.2),transparent_60%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_0%,rgba(0,217,255,0.05)_50%,transparent_100%)] animate-pulse" />
      
      <div className="relative z-10 flex flex-col items-center max-w-md text-center space-y-10 animate-fade-in">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-chart-2 animate-gradient rounded-full blur-3xl opacity-30 animate-pulse" />
          <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-primary/30 to-chart-2/30 animate-gradient flex items-center justify-center backdrop-blur-sm border border-primary/20">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary to-chart-2 animate-gradient flex items-center justify-center text-white shadow-2xl">
              {icon}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-chart-2 to-primary bg-clip-text text-transparent animate-gradient">
            {title}
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed font-light">
            {description}
          </p>
        </div>

        <Button
          size="lg"
          className="w-full rounded-full text-lg py-7 bg-gradient-to-r from-primary to-chart-2 animate-gradient hover:opacity-90 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => {
            onNext();
            console.log(`Clicked: ${buttonText}`);
          }}
          data-testid="button-onboarding-next"
        >
          {buttonText}
        </Button>

        {step && totalSteps && (
          <div className="flex gap-2.5 pt-2">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === step - 1
                    ? 'w-10 bg-gradient-to-r from-primary to-chart-2 animate-gradient'
                    : 'w-2 bg-muted'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

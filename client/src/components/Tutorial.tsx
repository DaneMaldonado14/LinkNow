import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MapPin, Users, MessageCircle, UserPlus, Settings as SettingsIcon, Sparkles } from "lucide-react";

interface TutorialStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: "Welcome to LinkNow!",
    description: "Connect with people nearby in real-time. LinkNow uses GPS to show you users within 50 feet to 100 miles, making it perfect for events, conferences, and spontaneous networking.",
    icon: <Sparkles className="w-12 h-12 text-cyan-400" />,
  },
  {
    title: "Discover Nearby Users",
    description: "See who's around you right now! Browse profiles, check shared interests, and find people worth connecting with. Use filters to find exactly who you're looking for.",
    icon: <Users className="w-12 h-12 text-purple-400" />,
  },
  {
    title: "Explore the Map",
    description: "Switch to map view to see user locations visually. Click on markers to view profiles and see how close people are to you in real-time.",
    icon: <MapPin className="w-12 h-12 text-cyan-400" />,
  },
  {
    title: "Send Connection Requests",
    description: "Found someone interesting? Send them a connection request! Once accepted, you can start chatting and building your network.",
    icon: <UserPlus className="w-12 h-12 text-purple-400" />,
  },
  {
    title: "Chat in Real-Time",
    description: "Message your connections instantly with our real-time chat. Share ideas, plan meetups, or just say hi. All conversations are private and secure.",
    icon: <MessageCircle className="w-12 h-12 text-cyan-400" />,
  },
  {
    title: "Customize Your Profile",
    description: "Make a great first impression! Add photos, write a bio, list your interests, and link your social media. The better your profile, the more connections you'll make.",
    icon: <SettingsIcon className="w-12 h-12 text-purple-400" />,
  },
];

interface TutorialProps {
  open: boolean;
  onComplete: () => void;
}

export default function Tutorial({ open, onComplete }: TutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const progress = ((currentStep + 1) / tutorialSteps.length) * 100;
  const step = tutorialSteps[currentStep];

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent 
        className="max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {step.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex justify-center py-6">
            {step.icon}
          </div>

          <DialogDescription className="text-base text-center leading-relaxed">
            {step.description}
          </DialogDescription>

          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Step {currentStep + 1} of {tutorialSteps.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="flex gap-3 pt-2">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="flex-1"
                data-testid="button-tutorial-back"
              >
                Back
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="flex-1"
              data-testid="button-tutorial-skip"
            >
              Skip Tutorial
            </Button>
            <Button
              onClick={handleNext}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              data-testid="button-tutorial-next"
            >
              {currentStep < tutorialSteps.length - 1 ? "Next" : "Get Started"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

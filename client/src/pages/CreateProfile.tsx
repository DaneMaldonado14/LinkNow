import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Camera, Plus, X, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  MIN_DISTANCE_STEP, 
  MAX_DISTANCE_STEP, 
  stepToDistance, 
  distanceToStep, 
  getDistanceLabel 
} from "@/lib/distanceUtils";

interface CreateProfileProps {
  onComplete: () => void;
}

export default function CreateProfile({ onComplete }: CreateProfileProps) {
  const [step, setStep] = useState(1);
  
  // Step 1: Basic info
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  
  // Step 2: Preferences
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(99);
  const [maxDistance, setMaxDistance] = useState(500);
  const [distanceStep, setDistanceStep] = useState(distanceToStep(500));

  const handleDistanceChange = (step: number) => {
    setDistanceStep(step);
    setMaxDistance(stepToDistance(step));
  };
  
  const { toast } = useToast();

  const createProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      const res = await apiRequest("POST", "/api/profile", profileData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Created",
        description: "Welcome to LinkNow!",
      });
      onComplete();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create profile",
        variant: "destructive",
      });
    },
  });

  const addInterest = () => {
    if (currentInterest.trim() && !interests.includes(currentInterest.trim())) {
      setInterests([...interests, currentInterest.trim()]);
      setCurrentInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest));
  };

  const handleSubmit = () => {
    if (!name || !age || !bio) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const ageNum = parseInt(age);
    if (ageNum < 18) {
      toast({
        title: "Age Requirement",
        description: "You must be 18 or older to use LinkNow",
        variant: "destructive",
      });
      return;
    }

    createProfileMutation.mutate({
      name,
      age: ageNum,
      bio,
      interests,
      photo: '',
      minAge,
      maxAge,
      maxDistance,
      locationEnabled: true,
    });
  };

  return (
    <div className="min-h-screen bg-background overflow-y-auto pb-24">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <h1 className="relative text-2xl font-bold text-white text-center">
          {step === 1 ? "Create Your Profile" : "Set Preferences"}
        </h1>
        <div className="flex gap-2 justify-center mt-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === step - 1 ? 'w-8 bg-white' : idx < step - 1 ? 'w-1.5 bg-white' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-md mx-auto p-6 space-y-6 animate-fade-in">
        {step === 1 && (
          <>
            <div className="flex flex-col items-center space-y-4">
              <div className="relative group">
                <Avatar className="w-32 h-32 border-4 border-primary/20">
                  <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20">
                    <Camera className="w-12 h-12 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => console.log('Upload photo clicked')}
                  data-testid="button-upload-photo"
                  className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover-elevate active-elevate-2 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">Add a profile photo</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  data-testid="input-name"
                  className="bg-card border-card-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="text-foreground">Age (18+ only)</Label>
                <Input
                  id="age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  data-testid="input-age"
                  className="bg-card border-card-border"
                  min="18"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-foreground">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  data-testid="input-bio"
                  className="bg-card border-card-border resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interests" className="text-foreground">Interests</Label>
                <div className="flex gap-2">
                  <Input
                    id="interests"
                    value={currentInterest}
                    onChange={(e) => setCurrentInterest(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                    placeholder="Add an interest"
                    data-testid="input-interest"
                    className="bg-card border-card-border"
                  />
                  <Button
                    type="button"
                    onClick={addInterest}
                    data-testid="button-add-interest"
                    variant="secondary"
                  >
                    Add
                  </Button>
                </div>
                {interests.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {interests.map((interest, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="bg-primary/10 text-primary border-primary/20 pr-1"
                        data-testid={`badge-interest-${idx}`}
                      >
                        {interest}
                        <button
                          onClick={() => removeInterest(interest)}
                          className="ml-2 p-0.5 hover:bg-primary/20 rounded-full"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Button
              size="lg"
              className="w-full rounded-full text-lg py-6"
              onClick={() => setStep(2)}
              disabled={!name || !age || !bio || parseInt(age) < 18}
              data-testid="button-next-step"
            >
              Next: Set Preferences
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-foreground">Age Range Preference</Label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-12">{minAge}</span>
                  <Slider
                    value={[minAge]}
                    onValueChange={([value]) => setMinAge(value)}
                    min={18}
                    max={maxAge - 1}
                    step={1}
                    className="flex-1"
                    data-testid="slider-min-age"
                  />
                  <span className="text-sm text-foreground w-12">Min</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-12">{maxAge}</span>
                  <Slider
                    value={[maxAge]}
                    onValueChange={([value]) => setMaxAge(value)}
                    min={minAge + 1}
                    max={99}
                    step={1}
                    className="flex-1"
                    data-testid="slider-max-age"
                  />
                  <span className="text-sm text-foreground w-12">Max</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Show people aged {minAge} to {maxAge}
                </p>
              </div>

              <div className="space-y-3">
                <Label className="text-foreground">Maximum Distance</Label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground w-20">{getDistanceLabel(distanceStep)}</span>
                  <Slider
                    value={[distanceStep]}
                    onValueChange={([value]) => handleDistanceChange(value)}
                    min={MIN_DISTANCE_STEP}
                    max={MAX_DISTANCE_STEP}
                    step={1}
                    className="flex-1"
                    data-testid="slider-distance"
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>50 ft</span>
                  <span>100 mi</span>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full rounded-full text-lg py-6"
              onClick={handleSubmit}
              disabled={createProfileMutation.isPending}
              data-testid="button-complete-profile"
            >
              {createProfileMutation.isPending ? "Creating..." : "Complete Profile"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

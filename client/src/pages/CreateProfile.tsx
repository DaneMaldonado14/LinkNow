import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Plus, X, Check, Loader2, CheckCircle, XCircle, ChevronRight, FileText, Shield } from "lucide-react";
import { PhotoUploader } from "@/components/PhotoUploader";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { ALL_INTERESTS } from "@/components/FilterDialog";

interface CreateProfileProps {
  onComplete: () => void;
}

// Predefined interests list
const PREDEFINED_INTERESTS = [
  "Technology", "Music", "Art", "Sports", "Travel", "Food",
  "Photography", "Gaming", "Fitness", "Reading", "Movies", "Fashion",
  "Entrepreneurship", "Networking", "Startups", "Design", "Marketing",
  "Coffee", "Hiking", "Yoga", "Dancing", "Cooking", "Pets", "Volunteering"
];

export default function CreateProfile({ onComplete }: CreateProfileProps) {
  const [step, setStep] = useState(1);
  const { t, i18n } = useTranslation();
  
  // Step 1: Basic info
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [occupation, setOccupation] = useState("");
  const [education, setEducation] = useState("");
  const [company, setCompany] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [photoURL, setPhotoURL] = useState<string>("");
  
  // Step 2: Preferences
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(100);
  const [maxDistance, setMaxDistance] = useState(500);
  const [distanceStep, setDistanceStep] = useState(distanceToStep(500));
  const [visibilityMode, setVisibilityMode] = useState("Anyone");
  const [language, setLanguage] = useState("en");
  
  // Policy acceptance
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  
  // Dialog states for TOS and Privacy Policy
  const [showTOSDialog, setShowTOSDialog] = useState(false);
  const [showPrivacyDialog, setShowPrivacyDialog] = useState(false);
  
  // Handler to change language immediately when selected
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    i18n.changeLanguage(newLanguage);
  };

  const handleDistanceChange = (step: number) => {
    setDistanceStep(step);
    setMaxDistance(stepToDistance(step));
  };
  
  const { toast } = useToast();

  // Get verified phone and email from localStorage (set during phone verification)
  const verifiedPhoneNumber = localStorage.getItem('verifiedPhoneNumber');
  const verifiedEmail = localStorage.getItem('verifiedEmail');

  // Username validation with debouncing
  useEffect(() => {
    if (!username) {
      setUsernameAvailable(null);
      return;
    }

    // Validate username format first
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (username.length < 3 || username.length > 30 || !usernameRegex.test(username)) {
      setUsernameAvailable(false);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setCheckingUsername(true);
      try {
        const res = await fetch(`/api/profile/check-username/${username}`, {
          credentials: 'include'
        });
        const data = await res.json();
        setUsernameAvailable(data.available);
      } catch (error) {
        console.error("Error checking username:", error);
      } finally {
        setCheckingUsername(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [username]);

  const createProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      // Get userId from signup (required for initial profile creation)
      const userId = localStorage.getItem('pendingUserId');
      if (!userId) {
        throw new Error("No pending user ID found. Please sign up again.");
      }
      
      const res = await apiRequest("POST", "/api/profile/complete-signup", {
        ...profileData,
        userId,
      });
      return await res.json();
    },
    onSuccess: () => {
      // Clear all signup-related data from localStorage after successful profile creation
      localStorage.removeItem('pendingUserId');
      localStorage.removeItem('signupPhoneNumber');
      localStorage.removeItem('signupEmail');
      localStorage.removeItem('verifiedPhoneNumber');
      localStorage.removeItem('verifiedEmail');
      localStorage.removeItem('phoneVerificationSkipped');
      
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

  const handlePhotoUploadComplete = (photoPath: string) => {
    setPhotoURL(photoPath);
  };

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const addInterest = () => {
    if (currentInterest.trim() && !interests.includes(currentInterest.trim())) {
      setInterests([...interests, currentInterest.trim()]);
      setCurrentInterest("");
      setShowCustomInput(false);
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest));
  };

  const handleSubmit = () => {
    if (!name || !username || !age || !bio) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (!usernameAvailable) {
      toast({
        title: "Invalid Username",
        description: "Please choose a valid and available username",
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

    if (!termsAccepted || !privacyAccepted) {
      toast({
        title: "Policy Acceptance Required",
        description: "You must accept both the Terms of Service and Privacy Policy to create an account",
        variant: "destructive",
      });
      return;
    }

    createProfileMutation.mutate({
      name,
      username,
      occupation: occupation || undefined,
      education: education || undefined,
      company: company || undefined,
      age: ageNum,
      bio,
      interests,
      photo: photoURL || '',
      minAge,
      maxAge,
      maxDistance,
      visibilityMode,
      language,
      locationEnabled: true,
      // Include verified phone number and email from verification step
      phoneNumber: verifiedPhoneNumber || undefined,
      phoneVerified: verifiedPhoneNumber ? true : false,
      email: verifiedEmail || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background overflow-y-auto pb-24">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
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
                  {photoURL ? (
                    <AvatarImage src={photoURL} alt={name || "Profile"} />
                  ) : (
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20 animate-gradient">
                      <Camera className="w-12 h-12 text-muted-foreground" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="absolute bottom-0 right-0">
                  <PhotoUploader
                    onUploadComplete={handlePhotoUploadComplete}
                    buttonClassName="p-2 bg-primary text-primary-foreground rounded-full hover-elevate active-elevate-2 shadow-lg"
                    buttonContent={<Plus className="w-5 h-5" />}
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Upload your profile photo</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">Full Name *</Label>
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
                <Label htmlFor="username" className="text-foreground">Username *</Label>
                <div className="relative">
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase())}
                    placeholder="Choose a unique username"
                    data-testid="input-username"
                    className="bg-card border-card-border pr-10"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {checkingUsername && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                    {!checkingUsername && username && usernameAvailable === true && (
                      <CheckCircle className="w-4 h-4 text-green-500" data-testid="icon-username-available" />
                    )}
                    {!checkingUsername && username && usernameAvailable === false && (
                      <XCircle className="w-4 h-4 text-destructive" data-testid="icon-username-unavailable" />
                    )}
                  </div>
                </div>
                {username && usernameAvailable === false && (
                  <p className="text-xs text-destructive" data-testid="text-username-error">
                    Username is taken or invalid (3-30 chars, letters, numbers, underscores only)
                  </p>
                )}
                {username && usernameAvailable === true && (
                  <p className="text-xs text-green-500" data-testid="text-username-success">
                    Username is available!
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="text-foreground">Age (18+ only) *</Label>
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
                <Label htmlFor="occupation" className="text-foreground">Occupation</Label>
                <Input
                  id="occupation"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g., Software Engineer (optional)"
                  data-testid="input-occupation"
                  className="bg-card border-card-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education" className="text-foreground">Education</Label>
                <Input
                  id="education"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g., Computer Science (optional)"
                  data-testid="input-education"
                  className="bg-card border-card-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company" className="text-foreground">Company</Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Tech Corp (optional)"
                  data-testid="input-company"
                  className="bg-card border-card-border"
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

              <div className="space-y-3">
                <Label className="text-foreground">Interests (Select or add your own)</Label>
                
                {/* Predefined interests */}
                <div className="flex flex-wrap gap-2">
                  {PREDEFINED_INTERESTS.map((interest) => {
                    const isSelected = interests.includes(interest);
                    return (
                      <Badge
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white border-transparent'
                            : 'bg-card text-muted-foreground border-card-border hover-elevate'
                        }`}
                        data-testid={`interest-option-${interest.toLowerCase()}`}
                      >
                        {interest}
                        {isSelected && <Check className="w-3 h-3 ml-1" />}
                      </Badge>
                    );
                  })}
                  <Badge
                    variant="outline"
                    className="cursor-pointer transition-all border-primary text-primary hover:bg-primary/10"
                    onClick={() => setShowAllInterests(true)}
                    data-testid="badge-view-all-interests"
                  >
                    View All
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Badge>
                </div>

                {/* Selected interests (including custom ones) */}
                {interests.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Your selected interests:</p>
                    <div className="flex flex-wrap gap-2">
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
                  </div>
                )}

                {/* Custom interest input */}
                {!showCustomInput ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCustomInput(true)}
                    data-testid="button-add-custom-interest"
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Custom Interest
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      id="interests"
                      value={currentInterest}
                      onChange={(e) => setCurrentInterest(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                      placeholder="Type a custom interest"
                      data-testid="input-custom-interest"
                      className="bg-card border-card-border"
                      autoFocus
                    />
                    <Button
                      type="button"
                      onClick={addInterest}
                      data-testid="button-save-custom-interest"
                      variant="secondary"
                    >
                      Add
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setShowCustomInput(false);
                        setCurrentInterest("");
                      }}
                      variant="ghost"
                      size="icon"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <Button
              size="lg"
              className="w-full rounded-full text-lg py-6"
              onClick={() => setStep(2)}
              disabled={!name || !username || !usernameAvailable || !age || !bio || parseInt(age) < 18}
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
                    max={100}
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

              <div className="space-y-3">
                <Label className="text-foreground">Messaging Privacy</Label>
                <p className="text-sm text-muted-foreground">Control who can message you</p>
                <div className="space-y-2">
                  {["Anyone", "Friends"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setVisibilityMode(mode)}
                      data-testid={`button-visibility-${mode.toLowerCase().replace(' ', '-')}`}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                        visibilityMode === mode
                          ? 'border-primary bg-primary/10'
                          : 'border-card-border bg-card hover-elevate'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{mode}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {mode === "Anyone" && "Everyone nearby can message you"}
                            {mode === "Friends" && "Only your connections can message you"}
                          </p>
                        </div>
                        {visibilityMode === mode && (
                          <Check className="w-5 h-5 text-primary" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-foreground">{t('onboarding.profile.language')}</Label>
                <p className="text-sm text-muted-foreground">{t('onboarding.profile.languageSubtitle')}</p>
                <Select
                  value={language}
                  onValueChange={handleLanguageChange}
                >
                  <SelectTrigger data-testid="select-language-onboarding">
                    <SelectValue placeholder={t('onboarding.profile.languageSubtitle')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Español (Spanish)</SelectItem>
                    <SelectItem value="ht">Kreyòl Ayisyen (Haitian Creole)</SelectItem>
                    <SelectItem value="pt">Português (Portuguese)</SelectItem>
                    <SelectItem value="fr">Français (French)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Policy Acceptance */}
              <div className="space-y-3 pt-4 border-t border-border">
                <Label className="text-foreground text-base font-semibold">Legal Agreements</Label>
                <p className="text-sm text-muted-foreground">You must accept both to create your account</p>
                
                <div className="flex items-start space-x-3 p-4 rounded-lg bg-card border border-card-border">
                  <Checkbox
                    id="terms"
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                    data-testid="checkbox-terms"
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor="terms"
                      className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-primary" />
                      Terms of Service
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      I have read and agree to the{" "}
                      <button
                        type="button"
                        className="text-primary underline hover:text-primary/80"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowTOSDialog(true);
                        }}
                        data-testid="button-open-tos"
                      >
                        Terms of Service
                      </button>
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 rounded-lg bg-card border border-card-border">
                  <Checkbox
                    id="privacy"
                    checked={privacyAccepted}
                    onCheckedChange={(checked) => setPrivacyAccepted(checked as boolean)}
                    data-testid="checkbox-privacy"
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor="privacy"
                      className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-2"
                    >
                      <Shield className="w-4 h-4 text-primary" />
                      Privacy Policy
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      I understand and accept the{" "}
                      <button
                        type="button"
                        className="text-primary underline hover:text-primary/80"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPrivacyDialog(true);
                        }}
                        data-testid="button-open-privacy"
                      >
                        Privacy Policy
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full rounded-full text-lg py-6"
              onClick={handleSubmit}
              disabled={createProfileMutation.isPending || !termsAccepted || !privacyAccepted}
              data-testid="button-complete-profile"
            >
              {createProfileMutation.isPending ? t('onboarding.profile.creating') : t('onboarding.profile.completeProfile')}
            </Button>
          </>
        )}
      </div>

      {/* All Interests Dialog */}
      <Dialog open={showAllInterests} onOpenChange={setShowAllInterests}>
        <DialogContent className="max-w-sm max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">All Interests</DialogTitle>
          </DialogHeader>
          <div className="flex flex-wrap gap-2 p-4">
            {ALL_INTERESTS.map((interest) => (
              <Badge
                key={interest}
                variant={interests.includes(interest) ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  interests.includes(interest)
                    ? "bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white"
                    : ""
                }`}
                onClick={() => toggleInterest(interest)}
                data-testid={`badge-all-interest-${interest.toLowerCase()}`}
              >
                {interest}
              </Badge>
            ))}
          </div>
          <div className="flex justify-end gap-3 p-4 border-t">
            <Button
              variant="outline"
              onClick={() => setShowAllInterests(false)}
              data-testid="button-close-all-interests"
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Terms of Service Dialog */}
      <Dialog open={showTOSDialog} onOpenChange={setShowTOSDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Terms of Service
            </DialogTitle>
          </DialogHeader>
          <div className="prose dark:prose-invert max-w-none p-4 text-sm">
            <iframe
              src="/terms.html"
              className="w-full h-[60vh] border-0"
              title="Terms of Service"
            />
          </div>
          <div className="flex justify-end gap-3 p-4 border-t">
            <Button
              onClick={() => setShowTOSDialog(false)}
              data-testid="button-close-tos"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Policy Dialog */}
      <Dialog open={showPrivacyDialog} onOpenChange={setShowPrivacyDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Privacy Policy
            </DialogTitle>
          </DialogHeader>
          <div className="prose dark:prose-invert max-w-none p-4 text-sm">
            <iframe
              src="/privacy.html"
              className="w-full h-[60vh] border-0"
              title="Privacy Policy"
            />
          </div>
          <div className="flex justify-end gap-3 p-4 border-t">
            <Button
              onClick={() => setShowPrivacyDialog(false)}
              data-testid="button-close-privacy"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

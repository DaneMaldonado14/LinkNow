import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Shield, FileText, Lock } from "lucide-react";

interface ConsentProps {
  onAccept: () => void;
}

export default function Consent({ onAccept }: ConsentProps) {
  const [ageConsent, setAgeConsent] = useState(false);
  const [termsConsent, setTermsConsent] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);

  const canProceed = ageConsent && termsConsent && privacyConsent;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-6">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative text-center">
          <Shield className="w-16 h-16 text-white mx-auto mb-2" />
          <h1 className="text-3xl font-bold text-white">Welcome to LinkNow</h1>
          <p className="text-white/90 mt-2">Before you continue, please review and accept</p>
        </div>
      </div>

      <div className="flex-1 max-w-md mx-auto px-6 py-8 space-y-6">
        <div className="space-y-6">
          {/* Age Consent */}
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-card border border-card-border">
            <Checkbox
              id="age"
              checked={ageConsent}
              onCheckedChange={(checked) => setAgeConsent(checked as boolean)}
              data-testid="checkbox-age"
              className="mt-1"
            />
            <div className="flex-1">
              <Label
                htmlFor="age"
                className="text-base font-medium text-foreground cursor-pointer flex items-center gap-2"
              >
                <Shield className="w-5 h-5 text-primary" />
                Age Requirement
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                I confirm that I am <span className="font-semibold text-foreground">18 years or older</span> and legally able to use this service.
              </p>
            </div>
          </div>

          {/* Terms of Service */}
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-card border border-card-border">
            <Checkbox
              id="terms"
              checked={termsConsent}
              onCheckedChange={(checked) => setTermsConsent(checked as boolean)}
              data-testid="checkbox-terms"
              className="mt-1"
            />
            <div className="flex-1">
              <Label
                htmlFor="terms"
                className="text-base font-medium text-foreground cursor-pointer flex items-center gap-2"
              >
                <FileText className="w-5 h-5 text-primary" />
                Terms of Service
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                I have read and agree to the{" "}
                <a href="/terms" className="text-primary underline" target="_blank" rel="noopener noreferrer">
                  Terms of Service
                </a>
                .
              </p>
            </div>
          </div>

          {/* Privacy Policy */}
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-card border border-card-border">
            <Checkbox
              id="privacy"
              checked={privacyConsent}
              onCheckedChange={(checked) => setPrivacyConsent(checked as boolean)}
              data-testid="checkbox-privacy"
              className="mt-1"
            />
            <div className="flex-1">
              <Label
                htmlFor="privacy"
                className="text-base font-medium text-foreground cursor-pointer flex items-center gap-2"
              >
                <Lock className="w-5 h-5 text-primary" />
                Privacy Policy
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                I understand and accept the{" "}
                <a href="/privacy" className="text-primary underline" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4">
          <Button
            size="lg"
            className="w-full rounded-full text-lg py-6"
            onClick={onAccept}
            disabled={!canProceed}
            data-testid="button-accept-continue"
          >
            Accept & Continue
          </Button>

          {!canProceed && (
            <p className="text-sm text-center text-muted-foreground">
              Please accept all terms to continue
            </p>
          )}
        </div>

        <div className="text-xs text-center text-muted-foreground pt-4 space-y-2">
          <p>By continuing, you agree to our community guidelines and data processing practices.</p>
          <p>Your privacy and safety are our top priorities.</p>
        </div>
      </div>
    </div>
  );
}

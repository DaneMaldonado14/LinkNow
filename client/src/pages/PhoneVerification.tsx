import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Phone, Mail, ArrowRight, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PhoneVerificationProps {
  onComplete: () => void;
}

export default function PhoneVerification({ onComplete }: PhoneVerificationProps) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [verified, setVerified] = useState(false);
  
  const { toast } = useToast();

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Check if phone number exists mutation
  const checkPhoneMutation = useMutation({
    mutationFn: async (): Promise<{ exists: boolean; available: boolean }> => {
      const res = await apiRequest("POST", "/api/verification/check-phone", { phoneNumber });
      return res.json();
    },
    onSuccess: (data: { exists: boolean; available: boolean }) => {
      if (data.exists) {
        toast({
          title: "Account already exists",
          description: "This phone number is already registered. Please log in to your existing account instead.",
          variant: "destructive",
        });
      } else {
        // Phone number is available, proceed to send verification code
        sendCodeMutation.mutate();
      }
    },
    onError: (error: any) => {
      const message = error.message || "Failed to check phone number. Please try again.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  // Send verification code mutation
  const sendCodeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/verification/send", { phoneNumber });
    },
    onSuccess: () => {
      setCodeSent(true);
      setCountdown(60); // 1 minute cooldown
      toast({
        title: "Code sent!",
        description: `A 6-digit code has been sent to ${phoneNumber}`,
      });
    },
    onError: (error: any) => {
      const message = error.message || "Failed to send code. Please try again.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  // Verify code mutation
  const verifyCodeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/verification/verify", { 
        phoneNumber, 
        code,
        email: email.trim() || undefined 
      });
    },
    onSuccess: () => {
      setVerified(true);
      
      // Store verified phone and optional email in localStorage
      // These will be used when creating the profile
      localStorage.setItem('verifiedPhoneNumber', phoneNumber);
      if (email.trim()) {
        localStorage.setItem('verifiedEmail', email);
      }
      
      toast({
        title: "Phone verified!",
        description: "Your phone number has been successfully verified.",
      });
      
      // Proceed to next step after a short delay
      setTimeout(() => onComplete(), 1500);
    },
    onError: () => {
      toast({
        title: "Verification failed",
        description: "Invalid or expired code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate phone number format (E.164)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      toast({
        title: "Invalid phone number",
        description: "Please use format: +1234567890",
        variant: "destructive",
      });
      return;
    }
    
    // First check if phone number exists
    checkPhoneMutation.mutate();
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (code.length !== 6) {
      toast({
        title: "Invalid code",
        description: "Please enter the 6-digit code sent to your phone.",
        variant: "destructive",
      });
      return;
    }
    
    verifyCodeMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Phone className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Verify Your Phone
          </h1>
          <p className="text-muted-foreground">
            {codeSent 
              ? "Enter the 6-digit code sent to your phone"
              : "We'll send you a verification code"}
          </p>
        </div>

        {/* Form */}
        <div className="bg-card rounded-2xl p-6 space-y-6 shadow-lg border border-border">
          {!codeSent ? (
            // Phone number input
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-foreground">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  data-testid="input-phone"
                  type="tel"
                  placeholder="+1234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="text-base"
                  required
                  disabled={checkPhoneMutation.isPending || sendCodeMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  Include country code (e.g., +1 for US)
                </p>
              </div>

              <Button
                data-testid="button-send-code"
                type="submit"
                className="w-full"
                size="lg"
                disabled={checkPhoneMutation.isPending || sendCodeMutation.isPending || !phoneNumber}
              >
                {checkPhoneMutation.isPending || sendCodeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {checkPhoneMutation.isPending ? "Checking..." : "Sending..."}
                  </>
                ) : (
                  <>
                    Send Code
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>

              {/* Temporary skip button for A2P 10DLC registration period */}
              <Button
                data-testid="button-skip-verification"
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  localStorage.setItem('phoneVerificationSkipped', 'true');
                  toast({
                    title: "Verification skipped",
                    description: "You can verify your phone later in settings.",
                  });
                  onComplete();
                }}
                className="w-full"
              >
                Skip for now
              </Button>
            </form>
          ) : verified ? (
            // Success state
            <div className="text-center py-8 space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                Phone Verified!
              </h3>
              <p className="text-muted-foreground">
                Redirecting to profile setup...
              </p>
            </div>
          ) : (
            // Code verification
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-foreground">
                  Verification Code
                </Label>
                <Input
                  id="code"
                  data-testid="input-code"
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-base text-center text-2xl tracking-widest font-mono"
                  maxLength={6}
                  required
                  disabled={verifyCodeMutation.isPending}
                  autoFocus
                />
                <p className="text-xs text-muted-foreground text-center">
                  Sent to {phoneNumber}
                </p>
              </div>

              {/* Optional email field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email (Optional)
                </Label>
                <Input
                  id="email"
                  data-testid="input-email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-base"
                  disabled={verifyCodeMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  Add an email for account recovery
                </p>
              </div>

              <Button
                data-testid="button-verify"
                type="submit"
                className="w-full"
                size="lg"
                disabled={verifyCodeMutation.isPending || code.length !== 6}
              >
                {verifyCodeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Continue"
                )}
              </Button>

              {/* Resend code */}
              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Resend code in {countdown}s
                  </p>
                ) : (
                  <Button
                    data-testid="button-resend"
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => sendCodeMutation.mutate()}
                    disabled={sendCodeMutation.isPending}
                  >
                    Resend code
                  </Button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Help text */}
        <p className="text-center text-xs text-muted-foreground">
          We'll never share your phone number or email with anyone else.
        </p>
      </div>
    </div>
  );
}

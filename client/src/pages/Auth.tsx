import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { LogIn, UserPlus, Lock, Mail, Phone } from "lucide-react";

interface AuthProps {
  onSuccess: () => void;
}

export default function Auth({ onSuccess }: AuthProps) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  
  const { toast } = useToast();

  // Signup mutation - creates account with temporary incomplete session
  const signupMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/signup", {
        email: email.trim() || undefined,
        password,
        phoneNumber,
      });
      return res.json();
    },
    onSuccess: (data: any) => {
      // Store signup data for convenience (session is created on server)
      localStorage.setItem('signupPhoneNumber', data.phoneNumber);
      if (data.email) {
        localStorage.setItem('signupEmail', data.email);
      }
      // Mark that user started signup - used to detect refresh and show Auth page
      localStorage.setItem('phoneVerified', 'false');
      localStorage.setItem('profileCreated', 'false');
      
      toast({
        title: "Account created!",
        description: "Please complete your profile to continue.",
      });
      
      // Proceed to onboarding with temporary incomplete session
      // If they refresh, onboardingActive flag is cleared and session is destroyed
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Signup failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Login mutation - simple password authentication (no SMS verification)
  const loginMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/auth/login", {
        emailOrPhone: email,
        password,
      });
    },
    onSuccess: () => {
      toast({
        title: "Welcome back!",
        description: "Login successful.",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isSignup) {
      // Validate signup - phone and password required, email optional
      if (!password || !phoneNumber) {
        toast({
          title: "Missing fields",
          description: "Please fill in phone number and password.",
          variant: "destructive",
        });
        return;
      }

      if (password.length < 8) {
        toast({
          title: "Weak password",
          description: "Password must be at least 8 characters.",
          variant: "destructive",
        });
        return;
      }

      // Validate phone number format
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phoneNumber)) {
        toast({
          title: "Invalid phone number",
          description: "Please enter a valid phone number (E.164 format, e.g., +1234567890).",
          variant: "destructive",
        });
        return;
      }

      signupMutation.mutate();
    } else {
      // Validate login
      if (!email || !password) {
        toast({
          title: "Missing fields",
          description: "Please enter your email/phone and password.",
          variant: "destructive",
        });
        return;
      }

      loginMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 animate-gradient px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient bg-clip-text text-transparent">
            LinkNow
          </h1>
          <p className="text-muted-foreground">
            {isSignup ? "Create your account" : "Welcome back"}
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup ? (
              <>
                {/* Phone Number (first for signup) */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1234567890"
                      className="pl-10"
                      data-testid="input-phone"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Include country code (e.g., +1 for US)
                  </p>
                </div>

                {/* Password (second for signup) */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="pl-10"
                      data-testid="input-password"
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                {/* Email (optional, last for signup) */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    Email
                    <span className="text-xs text-muted-foreground">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com (optional)"
                      className="pl-10"
                      data-testid="input-email"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    For account recovery
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* Email / Phone input for login */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Email or Phone
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email or phone number"
                      className="pl-10"
                      data-testid="input-email"
                      required
                    />
                  </div>
                </div>

                {/* Password input for login */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="pl-10"
                      data-testid="input-password"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-chart-2 animate-gradient"
              disabled={signupMutation.isPending || loginMutation.isPending}
              data-testid={isSignup ? "button-signup" : "button-login"}
            >
              {signupMutation.isPending || loginMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isSignup ? "Creating account..." : "Logging in..."}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {isSignup ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                  <span>{isSignup ? "Sign Up" : "Log In"}</span>
                </div>
              )}
            </Button>
          </form>

          {/* Forgot password (login only) */}
          {!isSignup && (
            <div className="mt-4 text-center">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => {
                  toast({
                    title: "Coming soon",
                    description: "Password reset feature will be available soon.",
                  });
                }}
                data-testid="button-forgot-password"
              >
                Forgot password?
              </button>
            </div>
          )}

          {/* Toggle between login and signup */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                className="text-primary font-semibold hover:underline"
                onClick={() => setIsSignup(!isSignup)}
                data-testid={isSignup ? "button-toggle-login" : "button-toggle-signup"}
              >
                {isSignup ? "Log in" : "Sign up"}
              </button>
            </p>
          </div>
        </div>

        <p className="text-xs text-center text-muted-foreground mt-6">
          By continuing, you agree to LinkNow's{" "}
          <a href="/terms.html" className="text-primary hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="/privacy.html" className="text-primary hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}

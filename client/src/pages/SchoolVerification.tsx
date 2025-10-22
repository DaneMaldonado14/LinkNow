import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";

export default function SchoolVerification() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [schoolName, setSchoolName] = useState("");

  const sendCodeMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await apiRequest("POST", "/api/school/verify/send", { email });
      return res;
    },
    onSuccess: (data: any) => {
      setSchoolName(data.schoolName);
      setStep("code");
      toast({
        title: "Code Sent",
        description: `Verification code sent to ${email}. Check your spam/junk folder if you don't see it!`,
        duration: 8000,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send verification code",
      });
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/school/verify/confirm", { email, code });
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Verified!",
        description: "Your student email has been verified successfully",
      });
      navigate("/settings");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Invalid verification code",
      });
    },
  });

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith(".edu")) {
      toast({
        variant: "destructive",
        title: "Invalid Email",
        description: "Email must end with .edu",
      });
      return;
    }
    sendCodeMutation.mutate(email);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast({
        variant: "destructive",
        title: "Invalid Code",
        description: "Code must be 6 digits",
      });
      return;
    }
    verifyCodeMutation.mutate();
  };

  return (
    <div className="h-full overflow-auto bg-background">
      <div className="max-w-lg mx-auto p-6 pt-20">
        <Button
          variant="ghost"
          onClick={() => navigate("/settings")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Settings
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>Student Verification</CardTitle>
                <CardDescription>
                  Verify your .edu email to show you're a student
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {step === "email" ? (
              <form onSubmit={handleSendCode} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">School Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.name@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                      data-testid="input-school-email"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Must be a .edu email address from your school
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={sendCodeMutation.isPending}
                  data-testid="button-send-code"
                >
                  {sendCodeMutation.isPending ? "Sending..." : "Send Verification Code"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div className="space-y-2">
                  <Label>School</Label>
                  <div className="p-3 bg-muted rounded-md">
                    <p className="font-medium">{schoolName}</p>
                    <p className="text-sm text-muted-foreground">{email}</p>
                  </div>
                </div>

                <div className="p-3 bg-chart-1/10 border border-chart-1/30 rounded-md" data-testid="warning-check-spam">
                  <p className="text-sm font-medium text-chart-1 mb-1">Check Your Inbox</p>
                  <p className="text-xs text-muted-foreground">
                    We sent a 6-digit code to your email. <strong>Check your spam/junk folder</strong> if you don't see it in your inbox.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="code">Verification Code</Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    maxLength={6}
                    required
                    data-testid="input-verification-code"
                  />
                  <p className="text-xs text-muted-foreground">
                    Check your {email} for the verification code
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep("email")}
                    className="flex-1"
                    data-testid="button-change-email"
                  >
                    Change Email
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={verifyCodeMutation.isPending}
                    data-testid="button-verify-code"
                  >
                    {verifyCodeMutation.isPending ? "Verifying..." : "Verify"}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Why verify your student email?
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Show you're a verified student on your profile</li>
            <li>• Connect with other students from your school</li>
            <li>• Build trust in the LinkNow community</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

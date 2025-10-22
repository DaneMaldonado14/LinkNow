import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Mail, ShieldCheck, Trash2, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface SchoolVerificationProps {
  onBack: () => void;
}

export default function SchoolVerification({ onBack }: SchoolVerificationProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  // Get current profile to check verification status
  const { data: profile } = useQuery({
    queryKey: ["/api/profile"],
  });

  const profileData = profile as any;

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
        description: `Verification code sent to ${email}`,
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
      onBack();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Invalid verification code",
      });
    },
  });

  const deleteVerificationMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/school/verify");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Verification Removed",
        description: "Your student verification has been removed",
      });
      setStep("email");
      setEmail("");
      setCode("");
      setSchoolName("");
      setIsChangingEmail(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to remove verification",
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

  const handleChangeEmail = () => {
    // Check if 14 days have passed since last change
    if (profileData?.lastSchoolEmailChange) {
      const lastChange = new Date(profileData.lastSchoolEmailChange);
      const daysSinceChange = Math.floor((Date.now() - lastChange.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceChange < 14) {
        const daysRemaining = 14 - daysSinceChange;
        toast({
          variant: "destructive",
          title: "Cannot Change Yet",
          description: `You can change your student email in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}`,
        });
        return;
      }
    }
    
    // Allow change - set flag to show email form
    setIsChangingEmail(true);
    setStep("email");
    setEmail("");
  };

  // Check if user is already verified
  const isVerified = profileData?.isStudentVerified;
  const canChange = !profileData?.lastSchoolEmailChange || 
    Math.floor((Date.now() - new Date(profileData.lastSchoolEmailChange).getTime()) / (1000 * 60 * 60 * 24)) >= 14;

  return (
    <div className="h-full overflow-auto bg-background">
      <div className="max-w-lg mx-auto p-6 pt-20">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4 z-50 relative"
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
            {isVerified && step === "email" && !isChangingEmail ? (
              <div className="space-y-4">
                <div className="p-4 bg-chart-3/10 border border-chart-3/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-chart-3 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Verified Student</p>
                      <p className="text-sm text-muted-foreground mt-1">{profileData.schoolName}</p>
                      <p className="text-xs text-muted-foreground">{profileData.schoolEmail}</p>
                    </div>
                  </div>
                </div>

                {!canChange && profileData?.lastSchoolEmailChange && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-500 mt-0.5" />
                      <p className="text-xs text-amber-600 dark:text-amber-500">
                        You can change your student email again on{" "}
                        {new Date(new Date(profileData.lastSchoolEmailChange).getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="secondary"
                        className="flex-1"
                        disabled={!canChange}
                        data-testid="button-change-school-email"
                      >
                        Change Email
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Change Student Email?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to change your student email? This will remove your current verification and you'll need to verify your new email.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleChangeEmail}>
                          Yes, Change Email
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        data-testid="button-delete-verification"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Student Verification?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove your verified student badge and school information from your profile. You can verify again later.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteVerificationMutation.mutate()}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Remove Verification
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ) : step === "email" ? (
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

        {step === "code" && (
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg" data-testid="text-check-spam">
            <p className="text-sm font-medium text-amber-600 dark:text-amber-500 text-center">
              Don't see the email? Check your spam or junk folder.
            </p>
          </div>
        )}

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

import { useState } from "react";
import { ArrowLeft, Phone, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PersonalDetailsProps {
  onBack: () => void;
  onPasswordSecurity?: () => void;
}

export default function PersonalDetails({ onBack, onPasswordSecurity }: PersonalDetailsProps) {
  const { toast } = useToast();
  const [showPhoneDialog, setShowPhoneDialog] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");

  // Get user and profile data
  const { data: user } = useQuery({
    queryKey: ['/api/auth/user'],
  });

  const { data: profile } = useQuery({
    queryKey: ['/api/profile'],
  });

  // Update phone mutation
  const updatePhoneMutation = useMutation({
    mutationFn: async (data: { phoneNumber: string; password: string }) => {
      return await apiRequest("PATCH", "/api/profile/phone", data);
    },
    onSuccess: () => {
      toast({
        title: "Phone number updated",
        description: "Your phone number has been updated successfully",
      });
      setShowPhoneDialog(false);
      setNewPhone("");
      setPassword("");
      setPhoneError("");
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
    },
    onError: (error: any) => {
      setPhoneError(error.message || "Failed to update phone number");
    },
  });

  // Update email mutation
  const updateEmailMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      return await apiRequest("PATCH", "/api/profile/email", data);
    },
    onSuccess: () => {
      toast({
        title: "Email updated",
        description: "Your email has been updated successfully",
      });
      setShowEmailDialog(false);
      setNewEmail("");
      setPassword("");
      setEmailError("");
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: any) => {
      setEmailError(error.message || "Failed to update email");
    },
  });

  const handlePhoneSubmit = () => {
    if (!newPhone || !password) {
      setPhoneError("Phone number and password are required");
      return;
    }
    updatePhoneMutation.mutate({ phoneNumber: newPhone, password });
  };

  const handleEmailSubmit = () => {
    if (!newEmail || !password) {
      setEmailError("Email and password are required");
      return;
    }
    updateEmailMutation.mutate({ email: newEmail, password });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient shadow-lg">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
        <div className="relative p-4">
          <div className="flex items-center gap-3 mb-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={onBack}
              data-testid="button-back"
              className="text-white/90"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Personal Details</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        {/* Phone Number */}
        <div 
          className="bg-card p-4 rounded-lg border border-border cursor-pointer hover-elevate active-elevate-2"
          onClick={() => {
            setShowPhoneDialog(true);
            setNewPhone(profile?.phoneNumber || "");
          }}
          data-testid="card-phone-number"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Phone Number</p>
                <p className="text-base font-semibold text-foreground">
                  {profile?.phoneNumber || "Not set"}
                </p>
              </div>
            </div>
            <Button size="sm" variant="ghost" data-testid="button-edit-phone">
              Edit
            </Button>
          </div>
        </div>

        {/* Email */}
        <div 
          className="bg-card p-4 rounded-lg border border-border cursor-pointer hover-elevate active-elevate-2"
          onClick={() => {
            setShowEmailDialog(true);
            setNewEmail(user?.email || "");
          }}
          data-testid="card-email"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Email</p>
                <p className="text-base font-semibold text-foreground">
                  {user?.email || "Not set"}
                </p>
              </div>
            </div>
            <Button size="sm" variant="ghost" data-testid="button-edit-email">
              {user?.email ? "Edit" : "Add"}
            </Button>
          </div>
        </div>

        {/* Password & Security */}
        <div 
          className="bg-card p-4 rounded-lg border border-border cursor-pointer hover-elevate active-elevate-2"
          onClick={onPasswordSecurity}
          data-testid="card-security"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Lock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-base font-semibold text-foreground">Password & Security</p>
                <p className="text-sm text-muted-foreground">Change password, enable 2FA</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" data-testid="button-view-security">
              View
            </Button>
          </div>
        </div>
      </div>

      {/* Phone Update Dialog */}
      <Dialog open={showPhoneDialog} onOpenChange={setShowPhoneDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-update-phone">
          <DialogHeader>
            <DialogTitle>Update Phone Number</DialogTitle>
            <DialogDescription>
              Enter your new phone number and password to confirm the change.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={newPhone}
                onChange={(e) => {
                  setNewPhone(e.target.value);
                  setPhoneError("");
                }}
                data-testid="input-new-phone"
              />
            </div>
            
            <div>
              <Label htmlFor="password-phone">Password (for verification)</Label>
              <Input
                id="password-phone"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPhoneError("");
                }}
                data-testid="input-password-phone"
              />
            </div>

            {phoneError && (
              <p className="text-sm text-destructive" data-testid="error-phone">{phoneError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPhoneDialog(false);
                setPassword("");
                setPhoneError("");
              }}
              data-testid="button-cancel-phone"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePhoneSubmit}
              disabled={updatePhoneMutation.isPending}
              data-testid="button-save-phone"
            >
              {updatePhoneMutation.isPending ? "Updating..." : "Update Phone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Update Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-update-email">
          <DialogHeader>
            <DialogTitle>{user?.email ? "Update Email" : "Add Email"}</DialogTitle>
            <DialogDescription>
              Enter your {user?.email ? "new" : ""} email and password to confirm the change.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  setEmailError("");
                }}
                data-testid="input-new-email"
              />
            </div>
            
            <div>
              <Label htmlFor="password-email">Password (for verification)</Label>
              <Input
                id="password-email"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setEmailError("");
                }}
                data-testid="input-password-email"
              />
            </div>

            {emailError && (
              <p className="text-sm text-destructive" data-testid="error-email">{emailError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowEmailDialog(false);
                setPassword("");
                setEmailError("");
              }}
              data-testid="button-cancel-email"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEmailSubmit}
              disabled={updateEmailMutation.isPending}
              data-testid="button-save-email"
            >
              {updateEmailMutation.isPending ? "Updating..." : user?.email ? "Update Email" : "Add Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

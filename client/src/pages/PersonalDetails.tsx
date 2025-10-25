import { useState } from "react";
import { ArrowLeft, Phone, Mail, Lock, Calendar, Trash2 } from "lucide-react";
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
  const [phoneStep, setPhoneStep] = useState(1); // 1: enter phone, 2: enter password
  const [emailStep, setEmailStep] = useState(1); // 1: enter email, 2: enter password
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showBirthdayDialog, setShowBirthdayDialog] = useState(false);
  const [newBirthday, setNewBirthday] = useState("");
  const [birthdayError, setBirthdayError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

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
      setPhoneStep(1);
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
      setEmailStep(1);
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: any) => {
      setEmailError(error.message || "Failed to update email");
    },
  });

  const handlePhoneNext = async () => {
    if (!newPhone) {
      setPhoneError("Phone number is required");
      return;
    }
    
    // Check if phone number is already in use
    try {
      const response = await apiRequest("POST", "/api/profile/check-phone", { phoneNumber: newPhone });
      const data = await response.json();
      if (!data.available) {
        setPhoneError("This phone number is already being used");
        return;
      }
      // Move to password step
      setPhoneError("");
      setPhoneStep(2);
    } catch (error: any) {
      setPhoneError(error.message || "Failed to validate phone number");
    }
  };

  const handlePhoneSubmit = () => {
    if (!password) {
      setPhoneError("Password is required");
      return;
    }
    updatePhoneMutation.mutate({ phoneNumber: newPhone, password });
  };

  const handleEmailNext = async () => {
    if (!newEmail) {
      setEmailError("Email is required");
      return;
    }
    
    // Check if email is already in use
    try {
      const response = await apiRequest("POST", "/api/profile/check-email", { email: newEmail });
      const data = await response.json();
      if (!data.available) {
        setEmailError("This email is already being used");
        return;
      }
      // Move to password step
      setEmailError("");
      setEmailStep(2);
    } catch (error: any) {
      setEmailError(error.message || "Failed to validate email");
    }
  };

  const handleEmailSubmit = () => {
    if (!password) {
      setEmailError("Password is required");
      return;
    }
    updateEmailMutation.mutate({ email: newEmail, password });
  };

  // Update birthday mutation
  const updateBirthdayMutation = useMutation({
    mutationFn: async (data: { dateOfBirth: string }) => {
      return await apiRequest("PATCH", "/api/profile/birthday", data);
    },
    onSuccess: () => {
      toast({
        title: "Birthday updated",
        description: "Your birthday has been updated successfully",
      });
      setShowBirthdayDialog(false);
      setNewBirthday("");
      setBirthdayError("");
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
    },
    onError: (error: any) => {
      setBirthdayError(error.message || "Failed to update birthday");
    },
  });

  const handleBirthdaySubmit = () => {
    if (!newBirthday) {
      setBirthdayError("Birthday is required");
      return;
    }
    
    // Validate date format
    const birthDate = new Date(newBirthday);
    if (isNaN(birthDate.getTime())) {
      setBirthdayError("Invalid date format");
      return;
    }
    
    // Check if date is in the future
    const today = new Date();
    if (birthDate > today) {
      setBirthdayError("Birthday cannot be in the future");
      return;
    }
    
    // Check if user is 18+
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    let actualAge = age;
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      actualAge = age - 1;
    }
    
    if (actualAge < 18) {
      setBirthdayError("You must be at least 18 years old");
      return;
    }
    
    updateBirthdayMutation.mutate({ dateOfBirth: newBirthday });
  };

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async (data: { password: string }) => {
      return await apiRequest("DELETE", "/api/profile/delete", data);
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account has been deleted successfully",
      });
      window.location.href = '/';
    },
    onError: (error: any) => {
      setDeleteError(error.message || "Failed to delete account");
    },
  });

  const handleDeleteAccount = () => {
    if (!deletePassword) {
      setDeleteError("Password is required");
      return;
    }
    deleteAccountMutation.mutate({ password: deletePassword });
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

        {/* Birthday */}
        <div 
          className="bg-card p-4 rounded-lg border border-border cursor-pointer hover-elevate active-elevate-2"
          onClick={() => {
            setShowBirthdayDialog(true);
            setNewBirthday(profile?.dateOfBirth || "");
          }}
          data-testid="card-birthday"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Birthday</p>
                <p className="text-base font-semibold text-foreground">
                  {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : "Not set"}
                </p>
              </div>
            </div>
            <Button size="sm" variant="ghost" data-testid="button-edit-birthday">
              {profile?.dateOfBirth ? "Edit" : "Add"}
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

        {/* Delete Account */}
        <div 
          className="bg-destructive/10 p-4 rounded-lg border border-destructive/20 cursor-pointer hover-elevate active-elevate-2"
          onClick={() => setShowDeleteDialog(true)}
          data-testid="card-delete-account"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-destructive/20 rounded-lg">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-base font-semibold text-destructive">Delete Account</p>
                <p className="text-sm text-muted-foreground">Permanently delete your account and data</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" className="text-destructive" data-testid="button-delete-account">
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Phone Update Dialog */}
      <Dialog open={showPhoneDialog} onOpenChange={(open) => {
        setShowPhoneDialog(open);
        if (!open) {
          setPhoneStep(1);
          setNewPhone("");
          setPassword("");
          setPhoneError("");
        }
      }}>
        <DialogContent className="max-w-md" data-testid="dialog-update-phone">
          <DialogHeader>
            <DialogTitle>Update Phone Number</DialogTitle>
            <DialogDescription>
              {phoneStep === 1 ? "Enter your new phone number" : "Verify with your account password"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {phoneStep === 1 ? (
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
            ) : (
              <div>
                <Label htmlFor="password-phone">Account Password</Label>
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
            )}

            {phoneError && (
              <p className="text-sm text-destructive" data-testid="error-phone">{phoneError}</p>
            )}
          </div>

          <DialogFooter>
            {phoneStep === 2 && (
              <Button
                variant="outline"
                onClick={() => {
                  setPhoneStep(1);
                  setPassword("");
                  setPhoneError("");
                }}
                data-testid="button-back-phone"
              >
                Back
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                setShowPhoneDialog(false);
                setPhoneStep(1);
                setNewPhone("");
                setPassword("");
                setPhoneError("");
              }}
              data-testid="button-cancel-phone"
            >
              Cancel
            </Button>
            <Button
              onClick={phoneStep === 1 ? handlePhoneNext : handlePhoneSubmit}
              disabled={updatePhoneMutation.isPending}
              data-testid="button-save-phone"
            >
              {updatePhoneMutation.isPending ? "Updating..." : phoneStep === 1 ? "Next" : "Update Phone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Update Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={(open) => {
        setShowEmailDialog(open);
        if (!open) {
          setEmailStep(1);
          setNewEmail("");
          setPassword("");
          setEmailError("");
        }
      }}>
        <DialogContent className="max-w-md" data-testid="dialog-update-email">
          <DialogHeader>
            <DialogTitle>{user?.email ? "Update Email" : "Add Email"}</DialogTitle>
            <DialogDescription>
              {emailStep === 1 ? `Enter your ${user?.email ? "new" : ""} email address` : "Verify with your account password"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {emailStep === 1 ? (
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
            ) : (
              <div>
                <Label htmlFor="password-email">Account Password</Label>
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
            )}

            {emailError && (
              <p className="text-sm text-destructive" data-testid="error-email">{emailError}</p>
            )}
          </div>

          <DialogFooter>
            {emailStep === 2 && (
              <Button
                variant="outline"
                onClick={() => {
                  setEmailStep(1);
                  setPassword("");
                  setEmailError("");
                }}
                data-testid="button-back-email"
              >
                Back
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => {
                setShowEmailDialog(false);
                setEmailStep(1);
                setNewEmail("");
                setPassword("");
                setEmailError("");
              }}
              data-testid="button-cancel-email"
            >
              Cancel
            </Button>
            <Button
              onClick={emailStep === 1 ? handleEmailNext : handleEmailSubmit}
              disabled={updateEmailMutation.isPending}
              data-testid="button-save-email"
            >
              {updateEmailMutation.isPending ? "Updating..." : emailStep === 1 ? "Next" : (user?.email ? "Update Email" : "Add Email")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Birthday Update Dialog */}
      <Dialog open={showBirthdayDialog} onOpenChange={(open) => {
        setShowBirthdayDialog(open);
        if (!open) {
          setNewBirthday("");
          setBirthdayError("");
        }
      }}>
        <DialogContent className="max-w-md" data-testid="dialog-update-birthday">
          <DialogHeader>
            <DialogTitle>{profile?.dateOfBirth ? "Update Birthday" : "Add Birthday"}</DialogTitle>
            <DialogDescription>
              You must be at least 18 years old to use LinkNow.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="birthday">Date of Birth</Label>
              <Input
                id="birthday"
                type="date"
                value={newBirthday}
                onChange={(e) => {
                  setNewBirthday(e.target.value);
                  setBirthdayError("");
                }}
                data-testid="input-birthday"
              />
            </div>

            {birthdayError && (
              <p className="text-sm text-destructive" data-testid="error-birthday">{birthdayError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowBirthdayDialog(false);
                setNewBirthday("");
                setBirthdayError("");
              }}
              data-testid="button-cancel-birthday"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBirthdaySubmit}
              disabled={updateBirthdayMutation.isPending}
              data-testid="button-save-birthday"
            >
              {updateBirthdayMutation.isPending ? "Updating..." : (profile?.dateOfBirth ? "Update Birthday" : "Add Birthday")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={(open) => {
        setShowDeleteDialog(open);
        if (!open) {
          setDeletePassword("");
          setDeleteError("");
        }
      }}>
        <DialogContent className="max-w-md" data-testid="dialog-delete-account">
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete Account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account and all associated data.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="delete-password">Confirm Password</Label>
              <Input
                id="delete-password"
                type="password"
                placeholder="Enter your password to confirm"
                value={deletePassword}
                onChange={(e) => {
                  setDeletePassword(e.target.value);
                  setDeleteError("");
                }}
                data-testid="input-delete-password"
              />
            </div>

            {deleteError && (
              <p className="text-sm text-destructive" data-testid="error-delete">{deleteError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setDeletePassword("");
                setDeleteError("");
              }}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteAccountMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

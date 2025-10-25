import { useState } from "react";
import { ArrowLeft, Lock, Shield, Smartphone, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PasswordSecurityProps {
  onBack: () => void;
}

export default function PasswordSecurity({ onBack }: PasswordSecurityProps) {
  const { toast } = useToast();
  
  // Password change state
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // 2FA state
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [show2FADisable, setShow2FADisable] = useState(false);
  const [twoFASecret, setTwoFASecret] = useState("");
  const [twoFAQR, setTwoFAQR] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [twoFAError, setTwoFAError] = useState("");

  // Get 2FA status
  const { data: twoFAStatus } = useQuery({
    queryKey: ['/api/auth/2fa/status'],
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
      return await apiRequest("PATCH", "/api/auth/change-password", data);
    },
    onSuccess: () => {
      toast({
        title: "Password changed",
        description: "Your password has been updated successfully",
      });
      setShowPasswordDialog(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
    },
    onError: (error: any) => {
      setPasswordError(error.message || "Failed to change password");
    },
  });

  // Setup 2FA mutation
  const setup2FAMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/auth/2fa/setup", {});
    },
    onSuccess: (data: any) => {
      setTwoFASecret(data.secret);
      setTwoFAQR(data.qrCode);
      setShow2FASetup(true);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to setup two-factor authentication",
        variant: "destructive",
      });
    },
  });

  // Enable 2FA mutation
  const enable2FAMutation = useMutation({
    mutationFn: async (data: { secret: string; token: string; method: string }) => {
      return await apiRequest("POST", "/api/auth/2fa/enable", data);
    },
    onSuccess: () => {
      toast({
        title: "2FA Enabled",
        description: "Two-factor authentication has been enabled successfully",
      });
      setShow2FASetup(false);
      setVerificationCode("");
      setTwoFAError("");
      queryClient.invalidateQueries({ queryKey: ['/api/auth/2fa/status'] });
    },
    onError: (error: any) => {
      setTwoFAError(error.message || "Invalid verification code");
    },
  });

  // Disable 2FA mutation
  const disable2FAMutation = useMutation({
    mutationFn: async (data: { password: string }) => {
      return await apiRequest("POST", "/api/auth/2fa/disable", data);
    },
    onSuccess: () => {
      toast({
        title: "2FA Disabled",
        description: "Two-factor authentication has been disabled",
      });
      setShow2FADisable(false);
      setDisablePassword("");
      queryClient.invalidateQueries({ queryKey: ['/api/auth/2fa/status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to disable 2FA",
        variant: "destructive",
      });
    },
  });

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long");
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword, confirmPassword });
  };

  const handleEnable2FA = () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setTwoFAError("Please enter a valid 6-digit code");
      return;
    }
    enable2FAMutation.mutate({ secret: twoFASecret, token: verificationCode, method: "app" });
  };

  const handleDisable2FA = () => {
    if (!disablePassword) {
      return;
    }
    disable2FAMutation.mutate({ password: disablePassword });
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
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Password & Security</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        {/* Change Password Card */}
        <Card data-testid="card-change-password">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Lock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your account password</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setShowPasswordDialog(true)}
              variant="outline"
              className="w-full"
              data-testid="button-change-password"
            >
              Change Password
            </Button>
          </CardContent>
        </Card>

        {/* Two-Factor Authentication Card */}
        <Card data-testid="card-2fa">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle>Two-Factor Authentication</CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Authenticator App</p>
                  <p className="text-sm text-muted-foreground">
                    {twoFAStatus?.enabled ? "Enabled" : "Use an app to generate codes"}
                  </p>
                </div>
              </div>
              <Switch
                checked={twoFAStatus?.enabled || false}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setup2FAMutation.mutate();
                  } else {
                    setShow2FADisable(true);
                  }
                }}
                data-testid="switch-2fa"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-change-password">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordError("");
                }}
                data-testid="input-current-password"
              />
            </div>
            
            <div>
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="Enter new password (min 8 characters)"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError("");
                }}
                data-testid="input-new-password"
              />
            </div>

            <div>
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setPasswordError("");
                }}
                data-testid="input-confirm-password"
              />
            </div>

            {passwordError && (
              <p className="text-sm text-destructive" data-testid="error-password">{passwordError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPasswordDialog(false);
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setPasswordError("");
              }}
              data-testid="button-cancel-password"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePasswordChange}
              disabled={changePasswordMutation.isPending}
              data-testid="button-save-password"
            >
              {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2FA Setup Dialog */}
      <Dialog open={show2FASetup} onOpenChange={setShow2FASetup}>
        <DialogContent className="max-w-md" data-testid="dialog-setup-2fa">
          <DialogHeader>
            <DialogTitle>Enable Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* QR Code */}
            {twoFAQR && (
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <img src={twoFAQR} alt="2FA QR Code" className="w-48 h-48" data-testid="img-qr-code" />
              </div>
            )}

            {/* Manual Entry */}
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Or enter this code manually:</p>
              <p className="text-sm font-mono font-semibold text-foreground break-all" data-testid="text-secret-code">
                {twoFASecret}
              </p>
            </div>

            {/* Verification Code Input */}
            <div>
              <Label htmlFor="verification-code">Verification Code</Label>
              <Input
                id="verification-code"
                type="text"
                placeholder="Enter 6-digit code"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => {
                  setVerificationCode(e.target.value.replace(/\D/g, ''));
                  setTwoFAError("");
                }}
                data-testid="input-2fa-code"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the 6-digit code from your authenticator app
              </p>
            </div>

            {twoFAError && (
              <p className="text-sm text-destructive" data-testid="error-2fa">{twoFAError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShow2FASetup(false);
                setVerificationCode("");
                setTwoFAError("");
              }}
              data-testid="button-cancel-2fa"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEnable2FA}
              disabled={enable2FAMutation.isPending || verificationCode.length !== 6}
              data-testid="button-enable-2fa"
            >
              {enable2FAMutation.isPending ? "Enabling..." : "Enable 2FA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2FA Disable Dialog */}
      <Dialog open={show2FADisable} onOpenChange={setShow2FADisable}>
        <DialogContent className="max-w-md" data-testid="dialog-disable-2fa">
          <DialogHeader>
            <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              Enter your password to disable two-factor authentication.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="disable-password">Password</Label>
              <Input
                id="disable-password"
                type="password"
                placeholder="Enter your password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                data-testid="input-disable-2fa-password"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShow2FADisable(false);
                setDisablePassword("");
              }}
              data-testid="button-cancel-disable-2fa"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDisable2FA}
              disabled={disable2FAMutation.isPending || !disablePassword}
              variant="destructive"
              data-testid="button-confirm-disable-2fa"
            >
              {disable2FAMutation.isPending ? "Disabling..." : "Disable 2FA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

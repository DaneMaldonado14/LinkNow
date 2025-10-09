import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, User, Bell, MapPin, Shield, LogOut } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "@/hooks/useLocation";

interface SettingsProps {
  onBack: () => void;
}

export default function Settings({ onBack }: SettingsProps) {
  const { toast } = useToast();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["/api/profile"],
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: any) => {
      const res = await apiRequest("PATCH", "/api/profile", updates);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Settings Updated",
        description: "Your preferences have been saved",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  const profileData = profile as any;

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-settings"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-primary" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={onBack}
              data-testid="button-edit-profile-settings"
            >
              Edit Profile
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5 text-primary" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="location-enabled" className="text-foreground">Enable Location</Label>
                <p className="text-sm text-muted-foreground">Allow app to access your location</p>
              </div>
              <Switch
                id="location-enabled"
                checked={profileData?.locationEnabled ?? false}
                onCheckedChange={(checked) => {
                  updateProfileMutation.mutate({ locationEnabled: checked });
                }}
                data-testid="switch-location"
              />
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">
                Updates every 30 seconds • Range: 50-500ft
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications-enabled" className="text-foreground">Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive all notifications</p>
              </div>
              <Switch
                id="notifications-enabled"
                checked={profileData?.notificationsEnabled ?? true}
                onCheckedChange={(checked) => {
                  updateProfileMutation.mutate({ notificationsEnabled: checked });
                }}
                data-testid="switch-notifications"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="message-notifications" className="text-foreground">Messages</Label>
              <Switch
                id="message-notifications"
                checked={profileData?.messageNotificationsEnabled ?? true}
                onCheckedChange={(checked) => {
                  updateProfileMutation.mutate({ messageNotificationsEnabled: checked });
                }}
                data-testid="switch-messages"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="connection-requests" className="text-foreground">Connection Requests</Label>
              <Switch
                id="connection-requests"
                checked={profileData?.connectionNotificationsEnabled ?? true}
                onCheckedChange={(checked) => {
                  updateProfileMutation.mutate({ connectionNotificationsEnabled: checked });
                }}
                data-testid="switch-connections"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="nearby-users" className="text-foreground">Nearby Users</Label>
              <Switch
                id="nearby-users"
                checked={profileData?.nearbyNotificationsEnabled ?? true}
                onCheckedChange={(checked) => {
                  updateProfileMutation.mutate({ nearbyNotificationsEnabled: checked });
                }}
                data-testid="switch-nearby"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5 text-primary" />
              Privacy & Safety
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => toast({ title: "Coming Soon", description: "Blocked users feature is coming soon" })}
              data-testid="button-blocked-users"
            >
              Blocked Users
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => toast({ title: "Coming Soon", description: "Privacy settings coming soon" })}
              data-testid="button-privacy"
            >
              Privacy Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground pt-4 pb-8">
          LinkNow v1.0.0
        </div>
      </div>
    </div>
  );
}

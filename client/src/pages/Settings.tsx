import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, User, Bell, MapPin, Shield, LogOut } from "lucide-react";
import { useState } from "react";

interface SettingsProps {
  onBack: () => void;
}

export default function Settings({ onBack }: SettingsProps) {
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [connectionRequests, setConnectionRequests] = useState(true);
  const [nearbyUsers, setNearbyUsers] = useState(true);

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
              onClick={() => console.log('Edit profile')}
              data-testid="button-edit-profile-settings"
            >
              Edit Profile
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => console.log('Change password')}
              data-testid="button-change-password"
            >
              Change Password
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
                checked={locationEnabled}
                onCheckedChange={(checked) => {
                  setLocationEnabled(checked);
                  console.log('Location enabled:', checked);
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
                checked={notificationsEnabled}
                onCheckedChange={(checked) => {
                  setNotificationsEnabled(checked);
                  console.log('Notifications enabled:', checked);
                }}
                data-testid="switch-notifications"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="message-notifications" className="text-foreground">Messages</Label>
              <Switch
                id="message-notifications"
                checked={messageNotifications}
                onCheckedChange={(checked) => {
                  setMessageNotifications(checked);
                  console.log('Message notifications:', checked);
                }}
                data-testid="switch-messages"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="connection-requests" className="text-foreground">Connection Requests</Label>
              <Switch
                id="connection-requests"
                checked={connectionRequests}
                onCheckedChange={(checked) => {
                  setConnectionRequests(checked);
                  console.log('Connection requests:', checked);
                }}
                data-testid="switch-connections"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="nearby-users" className="text-foreground">Nearby Users</Label>
              <Switch
                id="nearby-users"
                checked={nearbyUsers}
                onCheckedChange={(checked) => {
                  setNearbyUsers(checked);
                  console.log('Nearby users:', checked);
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
              onClick={() => console.log('Blocked users')}
              data-testid="button-blocked-users"
            >
              Blocked Users
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => console.log('Privacy settings')}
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
              onClick={() => console.log('Logout')}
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

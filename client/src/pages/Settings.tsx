import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  ArrowLeft, User, Bell, MapPin, Shield, LogOut, 
  Palette, Globe, Crown, HelpCircle, FileText, Trash2, Bookmark, MessageCircleOff, MessageSquarePlus,
  GraduationCap, ShieldCheck, Settings as SettingsIcon, Send
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/useTheme";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import FeedbackDialog from "@/components/FeedbackDialog";

interface SettingsProps {
  onBack: () => void;
  onEditProfile?: () => void;
  onUpgrade?: () => void;
  onSavedProfiles?: () => void;
  onBlockedUsers?: () => void;
  onDeletedChats?: () => void;
  onFAQ?: () => void;
  onContactSupport?: () => void;
  onSafetyCenter?: () => void;
  onTermsOfService?: () => void;
  onPrivacyPolicy?: () => void;
  onCommunityGuidelines?: () => void;
  onSchoolVerification?: () => void;
  onAdminPanel?: () => void;
}

export default function Settings({ onBack, onEditProfile, onUpgrade, onSavedProfiles, onBlockedUsers, onDeletedChats, onFAQ, onContactSupport, onSafetyCenter, onTermsOfService, onPrivacyPolicy, onCommunityGuidelines, onSchoolVerification, onAdminPanel }: SettingsProps) {
  const { toast } = useToast();
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportCategory, setReportCategory] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { isVisible: headerVisible } = useScrollDirection(scrollContainerRef);

  // Save scroll position before navigating away
  const handleNavigateAway = (callback: (() => void) | undefined) => {
    if (scrollContainerRef.current) {
      sessionStorage.setItem('settingsScrollPosition', scrollContainerRef.current.scrollTop.toString());
    }
    if (callback) callback();
  };

  // Restore scroll position on mount
  useEffect(() => {
    const savedPosition = sessionStorage.getItem('settingsScrollPosition');
    if (scrollContainerRef.current && savedPosition) {
      scrollContainerRef.current.scrollTop = parseInt(savedPosition, 10);
    }
  }, []);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["/api/profile"],
  });

  const { data: userRole } = useQuery({
    queryKey: ["/api/admin/check-role"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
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

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", "/api/user", {});
    },
    onSuccess: () => {
      // Clear all local storage
      localStorage.clear();
      // Redirect to landing page
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive",
      });
    },
  });

  const handleDeleteAccount = () => {
    setShowDeleteDialog(false);
    deleteAccountMutation.mutate();
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      // Clear all onboarding flags
      localStorage.clear();
      // Redirect to landing page
      window.location.href = "/";
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    }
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
    <div ref={scrollContainerRef} className="h-screen overflow-y-auto bg-background pb-20">
      <div className={`sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4 transition-transform duration-300 ${headerVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => handleNavigateAway(onBack)}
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
            {userRole === 'admin' && (
              <Button
                variant="default"
                className="w-full justify-start bg-gradient-to-r from-primary to-chart-2"
                onClick={() => handleNavigateAway(onAdminPanel)}
                data-testid="button-admin-panel"
              >
                <SettingsIcon className="w-5 h-5 mr-2" />
                Admin Panel
              </Button>
            )}
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onEditProfile)}
              data-testid="button-edit-profile-settings"
            >
              Edit Profile
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onSavedProfiles)}
              data-testid="button-saved-profiles"
            >
              <Bookmark className="w-5 h-5 mr-2" />
              Saved Profiles
            </Button>
            <div className="pt-2 border-t">
              <Button
                variant="secondary"
                className="w-full justify-start"
                onClick={() => handleNavigateAway(onSchoolVerification)}
                data-testid="button-add-school-account"
              >
                <GraduationCap className="w-5 h-5 mr-2" />
                {profileData?.isStudentVerified ? (
                  <span className="flex items-center gap-2">
                    School Account
                    <ShieldCheck className="w-4 h-4 text-primary" />
                  </span>
                ) : (
                  "Add School Account"
                )}
              </Button>
              {profileData?.isStudentVerified && (
                <p className="text-xs text-muted-foreground mt-2 ml-7">
                  Verified: {profileData.schoolName} ({profileData.schoolEmail})
                </p>
              )}
            </div>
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
                <p className="text-sm text-muted-foreground">Share and see others nearby</p>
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
            {profileData?.locationEnabled && (
              <div className="space-y-2">
                <Label className="text-foreground">Auto-Hide Profile <span className="text-xs text-primary font-semibold">PRIVACY MODE</span></Label>
                <p className="text-sm text-muted-foreground">Hide your profile after a period of inactivity</p>
                <Select
                  value={profileData?.autoHideProfile ?? "never"}
                  onValueChange={(value) => {
                    updateProfileMutation.mutate({ autoHideProfile: value });
                  }}
                >
                  <SelectTrigger data-testid="select-auto-hide-profile">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15min">15 minutes</SelectItem>
                    <SelectItem value="30min">30 minutes</SelectItem>
                    <SelectItem value="1hr">1 hour</SelectItem>
                    <SelectItem value="2hr">2 hours</SelectItem>
                    <SelectItem value="4hr">4 hours</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5 text-primary" />
              Privacy & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onBlockedUsers)}
              data-testid="button-blocked-users"
            >
              Blocked Users
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onDeletedChats)}
              data-testid="button-deleted-chats"
            >
              <MessageCircleOff className="w-5 h-5 mr-2" />
              Deleted Conversations
            </Button>
            <div className="space-y-2">
              <Label className="text-foreground">Messaging Privacy</Label>
              <p className="text-sm text-muted-foreground">Control who can message you</p>
              <div className="space-y-2">
                {["Anyone", "Friends"].map((mode) => (
                  <Button
                    key={mode}
                    variant={profileData?.visibilityMode === mode ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => updateProfileMutation.mutate({ visibilityMode: mode })}
                    data-testid={`button-visibility-settings-${mode.toLowerCase().replace(' ', '-')}`}
                  >
                    {mode}
                  </Button>
                ))}
              </div>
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
              <Palette className="w-5 h-5 text-primary" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">Theme</Label>
              <div className="flex gap-2">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setTheme('light')}
                  data-testid="button-theme-light"
                >
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setTheme('dark')}
                  data-testid="button-theme-dark"
                >
                  Dark
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Globe className="w-5 h-5 text-primary" />
              Language & Region
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">{t('settings.language')}</Label>
              <p className="text-sm text-muted-foreground">{t('onboarding.profile.languageSubtitle')}</p>
              <Select
                value={profileData?.language ?? "en"}
                onValueChange={(value) => {
                  i18n.changeLanguage(value);
                  updateProfileMutation.mutate({ language: value });
                }}
              >
                <SelectTrigger data-testid="select-language">
                  <SelectValue placeholder={t('onboarding.profile.languageSubtitle')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español (Spanish)</SelectItem>
                  <SelectItem value="ht">Kreyòl Ayisyen (Haitian Creole)</SelectItem>
                  <SelectItem value="pt">Português (Portuguese)</SelectItem>
                  <SelectItem value="fr">Français (French)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-yellow-600/5 animate-gradient">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Crown className="w-5 h-5 text-yellow-500" />
              {(() => {
                const tier = localStorage.getItem('selectedTier') || 'basic';
                return tier === 'basic' ? 'Premium Plans' : 'Subscription';
              })()}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(() => {
              const tier = localStorage.getItem('selectedTier') || 'basic';
              
              if (tier === 'basic') {
                return (
                  <>
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Unlock advanced features and enhanced connectivity:
                      </p>
                      <ul className="text-sm text-muted-foreground space-y-1 pl-4">
                        <li>• Unlimited Discovery</li>
                        <li>• Advanced Analytics</li>
                        <li>• Interest-Based Filtering</li>
                        <li>• Profile Boost</li>
                        <li>• Premium Badge</li>
                        <li>• Ad-Free Experience</li>
                        <li>• Rich Media Sharing</li>
                        <li>• Enhanced Insights</li>
                      </ul>
                    </div>
                    
                    <div className="space-y-3 pt-2">
                      <p className="text-sm font-medium text-foreground">Premium Features:</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 bg-card/30 rounded-lg">
                          <div className="flex-1">
                            <Label htmlFor="boost-profile" className="text-sm font-medium">Boost Profile</Label>
                            <p className="text-xs text-muted-foreground">Appear at the top of discovery lists</p>
                          </div>
                          <Switch
                            id="boost-profile"
                            checked={profile?.boostProfile || false}
                            onCheckedChange={async (checked) => {
                              try {
                                await apiRequest("PATCH", "/api/profile/premium-features", {
                                  boostProfile: checked
                                });
                                queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
                                toast({
                                  title: checked ? "Profile Boosted" : "Boost Disabled",
                                  description: checked 
                                    ? "Your profile will now appear at the top of discovery lists" 
                                    : "Your profile boost has been disabled",
                                });
                              } catch (error: any) {
                                if (error.requiresUpgrade) {
                                  toast({
                                    title: "Premium Required",
                                    description: "Upgrade to Standard or Pro to boost your profile",
                                    action: (
                                      <Button size="sm" onClick={() => handleNavigateAway(onUpgrade)}>
                                        Upgrade
                                      </Button>
                                    ),
                                  });
                                } else {
                                  toast({
                                    title: "Error",
                                    description: "Failed to update boost status",
                                    variant: "destructive",
                                  });
                                }
                              }
                            }}
                            data-testid="switch-boost-profile"
                          />
                        </div>
                        
                        <div className="flex items-center justify-between p-2 bg-card/30 rounded-lg">
                          <div className="flex-1">
                            <Label htmlFor="show-premium-badge" className="text-sm font-medium">Show Premium Badge</Label>
                            <p className="text-xs text-muted-foreground">Display premium badge on your profile</p>
                          </div>
                          <Switch
                            id="show-premium-badge"
                            checked={profile?.showPremiumBadge || false}
                            onCheckedChange={async (checked) => {
                              try {
                                await apiRequest("PATCH", "/api/profile/premium-features", {
                                  showPremiumBadge: checked
                                });
                                queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
                                toast({
                                  title: checked ? "Badge Enabled" : "Badge Disabled",
                                  description: checked 
                                    ? "Your premium badge is now visible to other users" 
                                    : "Your premium badge has been hidden",
                                });
                              } catch (error: any) {
                                if (error.requiresUpgrade) {
                                  toast({
                                    title: "Premium Required",
                                    description: "Upgrade to Standard or Pro to display your premium badge",
                                    action: (
                                      <Button size="sm" onClick={() => handleNavigateAway(onUpgrade)}>
                                        Upgrade
                                      </Button>
                                    ),
                                  });
                                } else {
                                  toast({
                                    title: "Error",
                                    description: "Failed to update badge status",
                                    variant: "destructive",
                                  });
                                }
                              }
                            }}
                            data-testid="switch-show-premium-badge"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 animate-gradient text-black font-semibold"
                      onClick={() => handleNavigateAway(onUpgrade)}
                      data-testid="button-upgrade-premium"
                    >
                      <Crown className="w-5 h-5 mr-2" />
                      Upgrade to Premium
                    </Button>
                    <p className="text-xs text-center text-muted-foreground">
                      Free during beta period
                    </p>
                  </>
                );
              } else {
                const tierNames: Record<string, string> = {
                  standard: 'Standard',
                  pro: 'Pro'
                };
                const tierName = tierNames[tier] || 'Standard';
                
                return (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-yellow-500/20">
                        <div>
                          <p className="text-sm font-medium text-foreground">Current Plan</p>
                          <p className="text-lg font-bold text-yellow-500">{tierName}</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 animate-gradient flex items-center justify-center">
                          <Crown className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Plan Benefits:</p>
                        <ul className="text-sm text-muted-foreground space-y-1 pl-4">
                          <li>✓ Unlimited Discovery</li>
                          <li>✓ Advanced Analytics</li>
                          <li>✓ Interest-Based Filtering</li>
                          <li>✓ Profile Boost</li>
                          <li>✓ Premium Badge</li>
                          <li>✓ Ad-Free Experience</li>
                          <li>✓ Rich Media Sharing</li>
                          <li>✓ Enhanced Insights</li>
                        </ul>
                      </div>
                      
                      <div className="space-y-3 pt-2">
                        <p className="text-sm font-medium text-foreground">Premium Features:</p>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between p-2 bg-card/30 rounded-lg">
                            <div className="flex-1">
                              <Label htmlFor="boost-profile" className="text-sm font-medium">Boost Profile</Label>
                              <p className="text-xs text-muted-foreground">Appear at the top of discovery lists</p>
                            </div>
                            <Switch
                              id="boost-profile"
                              checked={profile?.boostProfile || false}
                              onCheckedChange={async (checked) => {
                                try {
                                  await apiRequest("PATCH", "/api/profile/premium-features", {
                                    boostProfile: checked
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
                                  toast({
                                    title: checked ? "Profile Boosted" : "Boost Disabled",
                                    description: checked 
                                      ? "Your profile will now appear at the top of discovery lists" 
                                      : "Your profile boost has been disabled",
                                  });
                                } catch (error: any) {
                                  if (error.requiresUpgrade) {
                                    toast({
                                      title: "Premium Required",
                                      description: "Upgrade to Standard or Pro to boost your profile",
                                      action: (
                                        <Button size="sm" onClick={() => handleNavigateAway(onUpgrade)}>
                                          Upgrade
                                        </Button>
                                      ),
                                    });
                                  } else {
                                    toast({
                                      title: "Error",
                                      description: "Failed to update boost status",
                                      variant: "destructive",
                                    });
                                  }
                                }
                              }}
                              data-testid="switch-boost-profile"
                            />
                          </div>
                          
                          <div className="flex items-center justify-between p-2 bg-card/30 rounded-lg">
                            <div className="flex-1">
                              <Label htmlFor="show-premium-badge" className="text-sm font-medium">Show Premium Badge</Label>
                              <p className="text-xs text-muted-foreground">Display premium badge on your profile</p>
                            </div>
                            <Switch
                              id="show-premium-badge"
                              checked={profile?.showPremiumBadge || false}
                              onCheckedChange={async (checked) => {
                                try {
                                  await apiRequest("PATCH", "/api/profile/premium-features", {
                                    showPremiumBadge: checked
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
                                  toast({
                                    title: checked ? "Badge Enabled" : "Badge Disabled",
                                    description: checked 
                                      ? "Your premium badge is now visible to other users" 
                                      : "Your premium badge has been hidden",
                                  });
                                } catch (error: any) {
                                  if (error.requiresUpgrade) {
                                    toast({
                                      title: "Premium Required",
                                      description: "Upgrade to Standard or Pro to display your premium badge",
                                      action: (
                                        <Button size="sm" onClick={() => handleNavigateAway(onUpgrade)}>
                                          Upgrade
                                        </Button>
                                      ),
                                    });
                                  } else {
                                    toast({
                                      title: "Error",
                                      description: "Failed to update badge status",
                                      variant: "destructive",
                                    });
                                  }
                                }
                              }}
                              data-testid="switch-show-premium-badge"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-2 space-y-2">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleNavigateAway(onUpgrade)}
                        data-testid="button-change-plan"
                      >
                        {tier === 'standard' ? 'Upgrade to Pro' : 'View All Plans'}
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="w-full text-destructive hover:text-destructive border-destructive/30 hover:border-destructive/50"
                        onClick={() => {
                          const confirmed = window.confirm(
                            `Are you sure you want to cancel your ${tierName} subscription? You'll lose access to premium features.`
                          );
                          if (confirmed) {
                            localStorage.setItem('selectedTier', 'basic');
                            toast({
                              title: "Subscription Cancelled",
                              description: `Your ${tierName} plan has been cancelled. You're now on the Basic plan.`,
                            });
                            window.location.reload();
                          }
                        }}
                        data-testid="button-cancel-subscription"
                      >
                        Cancel Subscription
                      </Button>
                    </div>
                    
                    <p className="text-xs text-center text-muted-foreground">
                      Free during beta period
                    </p>
                  </>
                );
              }
            })()}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <HelpCircle className="w-5 h-5 text-primary" />
              Help & Support
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onFAQ)}
              data-testid="button-help-center"
            >
              Help Center
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onContactSupport)}
              data-testid="button-contact-support"
            >
              Contact Support
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onSafetyCenter)}
              data-testid="button-safety-center"
            >
              Safety Center
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => setShowReportDialog(true)}
              data-testid="button-report-problem"
            >
              Report a Problem
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => setShowFeedbackDialog(true)}
              data-testid="button-send-feedback"
            >
              Send Feedback
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5 text-primary" />
              Legal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onTermsOfService)}
              data-testid="button-terms"
            >
              Terms of Service
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onPrivacyPolicy)}
              data-testid="button-privacy-policy"
            >
              Privacy Policy
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => handleNavigateAway(onCommunityGuidelines)}
              data-testid="button-community-guidelines"
            >
              Community Guidelines
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trash2 className="w-5 h-5 text-destructive" />
              Account Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="destructive"
              className="w-full justify-start"
              onClick={() => setShowDeleteDialog(true)}
              disabled={deleteAccountMutation.isPending}
              data-testid="button-delete-account"
            >
              <Trash2 className="w-5 h-5 mr-2" />
              {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
            </Button>
          </CardContent>
        </Card>

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your account
                and remove all your data including your profile, connections, messages, and location history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteAccount}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="button-confirm-delete"
              >
                Delete Account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Card>
          <CardContent className="pt-6">
            <Button
              variant="secondary"
              className="w-full border-2"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground pt-4 pb-8 space-y-1">
          <p>LinkNow v1.0.0 Beta</p>
          <p>Made with ❤️ for meaningful connections</p>
        </div>
      </div>

      {/* Report a Problem Dialog */}
      <AlertDialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <AlertDialogContent className="bg-card border-card-border max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg">Report a Problem</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Help us improve by describing the issue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="report-category" className="text-sm">Category</Label>
              <Select value={reportCategory} onValueChange={setReportCategory}>
                <SelectTrigger id="report-category" data-testid="select-report-category" className="h-9">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bug">Bug or Error</SelectItem>
                  <SelectItem value="performance">Performance Issue</SelectItem>
                  <SelectItem value="feature">Feature Request</SelectItem>
                  <SelectItem value="account">Account Issue</SelectItem>
                  <SelectItem value="privacy">Privacy Concern</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-description" className="text-sm">Description</Label>
              <Textarea
                id="report-description"
                placeholder="Describe the issue..."
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                className="min-h-[80px] resize-none text-sm"
                data-testid="textarea-report-description"
              />
            </div>
          </div>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              onClick={() => {
                setReportCategory("");
                setReportDescription("");
              }}
              data-testid="button-cancel-report"
              className="m-0"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                toast({
                  title: "Report Submitted",
                  description: "Thank you for helping us improve LinkNow.",
                });
                setReportCategory("");
                setReportDescription("");
                setShowReportDialog(false);
              }}
              disabled={!reportCategory || !reportDescription.trim()}
              data-testid="button-submit-report"
            >
              Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Send Feedback Dialog */}
      <FeedbackDialog 
        open={showFeedbackDialog}
        onOpenChange={setShowFeedbackDialog}
      />
    </div>
  );
}

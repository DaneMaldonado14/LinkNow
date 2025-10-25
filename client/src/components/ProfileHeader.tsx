import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StudentVerificationDialog from "@/components/StudentVerificationDialog";
import { Settings, MapPin, Instagram, Linkedin, Twitter, GraduationCap, ShieldCheck, Menu, Home, MessageCircle, Users, Settings as SettingsIcon, BarChart3, Crown, HelpCircle, Flag, UserPlus, LogOut } from "lucide-react";
import { SiGithub } from "react-icons/si";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

interface ProfileHeaderProps {
  name: string;
  age: number;
  photo?: string;
  bio: string;
  location?: string;
  interests: string[];
  connections: number;
  isOnline?: boolean;
  isOwnProfile?: boolean;
  isStudentVerified?: boolean;
  schoolName?: string;
  onEditProfile?: () => void;
  onSettings?: () => void;
  onAnalytics?: () => void;
  onConnectionsClick?: () => void;
  onNavigate?: (page: 'discover' | 'messages' | 'connections' | 'settings') => void;
  onPremium?: () => void;
  onHelp?: () => void;
  onContactSupport?: () => void;
  onFriendRequests?: () => void;
  onLogout?: () => void;
  socialLinks?: {
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

export default function ProfileHeader({
  name,
  age,
  photo,
  bio,
  location,
  interests,
  connections,
  isOnline = false,
  isOwnProfile = false,
  isStudentVerified = false,
  schoolName,
  onEditProfile,
  onSettings,
  onAnalytics,
  onConnectionsClick,
  onNavigate,
  socialLinks = {},
  onPremium,
  onHelp,
  onContactSupport,
  onFriendRequests,
  onLogout
}: ProfileHeaderProps) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
  const [showStudentDialog, setShowStudentDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  return (
    <div className="relative">
      <div className="h-32 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-end justify-between -mt-16 mb-4">
          <div className="relative">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src={photo} alt={name} />
              <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-primary/20 to-chart-2/20 animate-gradient">
                {initials}
              </AvatarFallback>
            </Avatar>
            {isOnline && (
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-chart-3 rounded-full border-4 border-background" />
            )}
          </div>

          {isOwnProfile && (
            <div className="mb-2 flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onEditProfile?.();
                  console.log('Edit profile clicked');
                }}
                data-testid="button-edit-profile"
              >
                Edit Profile
              </Button>
              {onNavigate && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="secondary" data-testid="button-menu-profile">
                      <Menu className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56" data-testid="menu-profile">
                    <DropdownMenuItem onClick={() => onNavigate('settings')} data-testid="menu-item-settings" className="gap-2 cursor-pointer">
                      <SettingsIcon className="w-4 h-4" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onNavigate('discover')} data-testid="menu-item-discover" className="gap-2 cursor-pointer">
                      <Home className="w-4 h-4" />
                      Discover
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onNavigate('connections')} data-testid="menu-item-connections" className="gap-2 cursor-pointer">
                      <Users className="w-4 h-4" />
                      Connections
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onNavigate('messages')} data-testid="menu-item-messages" className="gap-2 cursor-pointer">
                      <MessageCircle className="w-4 h-4" />
                      Messages
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled className="gap-2 cursor-default opacity-50">
                      <Users className="w-4 h-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onFriendRequests?.()} data-testid="menu-item-friend-requests" className="gap-2 cursor-pointer">
                      <UserPlus className="w-4 h-4" />
                      Friend Requests
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onAnalytics?.()} data-testid="menu-item-analytics" className="gap-2 cursor-pointer">
                      <BarChart3 className="w-4 h-4" />
                      Analytics
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onHelp?.()} data-testid="menu-item-help" className="gap-2 cursor-pointer">
                      <HelpCircle className="w-4 h-4" />
                      Help Center
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onPremium?.()} data-testid="menu-item-premium" className="gap-2 cursor-pointer shine-effect-text">
                      <Crown className="w-4 h-4 text-yellow-500" />
                      <span className="text-yellow-500">Premium</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onContactSupport?.()} data-testid="menu-item-report" className="gap-2 cursor-pointer">
                      <Flag className="w-4 h-4" />
                      Report a Problem
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => setShowLogoutDialog(true)} 
                      data-testid="menu-item-logout" 
                      className="gap-2 cursor-pointer !text-red-500 focus:!text-red-500 hover:!text-red-500 focus:bg-red-500/10 hover:bg-red-500/10"
                    >
                      <LogOut className="w-4 h-4 !text-red-500" />
                      <span className="!text-red-500">Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              {name}
              {isStudentVerified && (
                <button
                  onClick={() => setShowStudentDialog(true)}
                  className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg"
                  aria-label="View student verification details"
                  data-testid="badge-student-verified"
                >
                  <Badge 
                    variant="secondary" 
                    className="text-xs flex items-center gap-1 bg-chart-3/20 text-chart-3 border-chart-3/30 cursor-pointer hover-elevate active-elevate-2"
                  >
                    <GraduationCap className="w-3 h-3" />
                    Student
                    <ShieldCheck className="w-3 h-3" />
                  </Badge>
                </button>
              )}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{age} years old</p>
            {isStudentVerified && schoolName && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <GraduationCap className="w-4 h-4" />
                {schoolName}
              </p>
            )}
            {location && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" />
                {location}
              </p>
            )}
          </div>

          <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{bio}</p>

          <div className="flex items-center gap-4">
            <div 
              className={isOwnProfile && onConnectionsClick ? "cursor-pointer hover-elevate active-elevate-2 p-2 rounded-lg -m-2" : ""}
              onClick={isOwnProfile && onConnectionsClick ? onConnectionsClick : undefined}
              data-testid="button-connections-count"
            >
              <p className="text-lg font-bold text-foreground">{connections}</p>
              <p className="text-xs text-muted-foreground">Connections</p>
            </div>
          </div>

          {interests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {interests.map((interest, idx) => (
                <Badge 
                  key={idx} 
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20"
                >
                  {interest}
                </Badge>
              ))}
            </div>
          )}

          {onAnalytics && isOwnProfile && (
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white font-semibold"
              onClick={onAnalytics}
              data-testid="button-view-analytics"
            >
              View Analytics
            </Button>
          )}

          {Object.keys(socialLinks).length > 0 && (
            <div className="flex gap-3 pt-2">
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                  data-testid="link-instagram"
                >
                  <Instagram className="w-5 h-5 text-foreground" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                  data-testid="link-linkedin"
                >
                  <Linkedin className="w-5 h-5 text-foreground" />
                </a>
              )}
              {socialLinks.twitter && (
                <a
                  href={socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                  data-testid="link-twitter"
                >
                  <Twitter className="w-5 h-5 text-foreground" />
                </a>
              )}
              {socialLinks.github && (
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                  data-testid="link-github"
                >
                  <SiGithub className="w-5 h-5 text-foreground" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <StudentVerificationDialog
        open={showStudentDialog}
        onOpenChange={setShowStudentDialog}
        schoolName={schoolName}
      />

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent data-testid="dialog-logout-confirmation">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be logged out of your account. You can log back in anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-logout">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowLogoutDialog(false);
                onLogout?.();
              }}
              className="bg-red-500 hover:bg-red-600 text-white"
              data-testid="button-confirm-logout"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

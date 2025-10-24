import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ProfileHeader from "@/components/ProfileHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser } from "@shared/schema";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Briefcase, GraduationCap, Building2, MapPin, Calendar, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProfileProps {
  onSettings?: () => void;
  onAnalytics?: () => void;
  onUpgrade?: () => void;
  onEditProfile?: () => void;
  onConnections?: () => void;
  onNavigate?: (page: 'discover' | 'messages' | 'connections' | 'settings') => void;
  onPremium?: () => void;
  onHelp?: () => void;
  onContactSupport?: () => void;
  onFriendRequests?: () => void;
  onLogout?: () => void;
}

export default function Profile({ onSettings, onAnalytics, onUpgrade, onEditProfile, onConnections, onNavigate, onPremium, onHelp, onContactSupport, onFriendRequests, onLogout }: ProfileProps) {
  const { user } = useAuth();
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  
  const { data: connections = [] } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections"],
  });

  const totalConnections = connections.length;

  const profile = (user as any)?.profile;

  if (!profile) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  const socialLinks = {
    instagram: profile.instagramUrl || undefined,
    linkedin: profile.linkedinUrl || undefined,
    twitter: profile.twitterUrl || undefined,
    github: profile.githubUrl || undefined,
  };

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <ProfileHeader
        name={profile.name}
        age={profile.age}
        bio={profile.bio}
        interests={profile.interests}
        connections={totalConnections}
        isOnline={true}
        isOwnProfile={true}
        isStudentVerified={profile.isStudentVerified || false}
        schoolName={profile.schoolName || undefined}
        onEditProfile={onEditProfile || (() => console.log('Edit profile'))}
        onSettings={onSettings}
        onAnalytics={onAnalytics}
        onConnectionsClick={onConnections}
        onNavigate={onNavigate}
        socialLinks={socialLinks}
        photo={profile.photo || undefined}
        onPremium={onPremium}
        onHelp={onHelp}
        onContactSupport={onContactSupport}
        onFriendRequests={onFriendRequests}
        onLogout={onLogout}
      />

      <div className="p-4">
        <div className="space-y-4">
        {profile.photos && profile.photos.filter((photoPath: string) => photoPath && photoPath.trim() !== '').length > 0 && (
          <Card className="p-4 bg-card border-card-border -mt-2">
            <h2 className="text-lg font-semibold text-foreground mb-3">Profile Photos</h2>
            <div className="grid grid-cols-3 gap-3">
              {profile.photos
                .filter((photoPath: string) => photoPath && photoPath.trim() !== '')
                .map((photoPath: string, index: number) => (
                <div 
                  key={index} 
                  className="relative aspect-square cursor-pointer hover-elevate active-elevate-2 rounded-md overflow-hidden"
                  onClick={() => setSelectedPhotoIndex(index)}
                >
                  <img
                    src={photoPath}
                    alt={`Photo ${index + 1}`}
                    className="w-full h-full object-cover border-2 border-border"
                    data-testid={`own-photo-${index}`}
                  />
                </div>
              ))}
              <Button
                variant="outline"
                className="aspect-square w-full h-full flex items-center justify-center border-2 border-dashed hover:border-primary hover:bg-primary/5"
                onClick={onEditProfile}
                data-testid="button-add-photo"
              >
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl text-primary">+</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Add Photo</p>
                </div>
              </Button>
            </div>
          </Card>
        )}
        {(profile.occupation || profile.education || profile.company || profile.location) && (
          <Card className="p-4 bg-card border-card-border">
            <h2 className="text-lg font-semibold text-foreground mb-3">Professional Info</h2>
            <div className="space-y-2.5">
              {profile.occupation && (
                <div className="flex items-start gap-3" data-testid="text-occupation">
                  <Briefcase className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{profile.occupation}</p>
                  </div>
                </div>
              )}
              {profile.education && (
                <div className="flex items-start gap-3" data-testid="text-education">
                  <GraduationCap className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{profile.education}</p>
                  </div>
                </div>
              )}
              {profile.company && (
                <div className="flex items-start gap-3" data-testid="text-company">
                  <Building2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{profile.company}</p>
                  </div>
                </div>
              )}
              {profile.location && (
                <div className="flex items-start gap-3" data-testid="text-location">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{profile.location}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        <Card className="p-4 bg-card border-card-border">
          <h2 className="text-lg font-semibold text-foreground mb-3">Account Information</h2>
          <div className="space-y-2.5">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Member since</p>
                <p className="text-sm text-foreground" data-testid="text-member-since">
                  {(user as any)?.createdAt ? formatDistanceToNow(new Date((user as any).createdAt), { addSuffix: true }) : 'Recently joined'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-chart-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Account Status</p>
                <p className="text-sm text-foreground font-medium" data-testid="text-account-status">
                  Active
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Briefcase className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="text-sm text-foreground font-medium" data-testid="text-plan">
                  {(localStorage.getItem('selectedTier') || 'basic').charAt(0).toUpperCase() + (localStorage.getItem('selectedTier') || 'basic').slice(1)}
                </p>
              </div>
            </div>
            {profile.isStudentVerified && profile.schoolName && (
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-chart-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Verified Student</p>
                  <p className="text-sm text-foreground font-medium flex items-center gap-1" data-testid="text-verified-student">
                    {profile.schoolName}
                    <CheckCircle2 className="w-4 h-4 text-chart-3" />
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
        </div>
      </div>

      {/* Photo Viewer Dialog */}
      <Dialog open={selectedPhotoIndex !== null} onOpenChange={() => setSelectedPhotoIndex(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black/95 border-none">
          <DialogTitle className="sr-only">Photo Viewer</DialogTitle>
          {selectedPhotoIndex !== null && profile.photos && (
            <div className="relative">
              <img
                src={profile.photos[selectedPhotoIndex]}
                alt={`Photo ${selectedPhotoIndex + 1}`}
                className="w-full h-auto max-h-[80vh] object-contain"
              />
              {profile.photos.length > 1 && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                    onClick={() => setSelectedPhotoIndex((selectedPhotoIndex - 1 + profile.photos.length) % profile.photos.length)}
                    data-testid="button-photo-prev"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                    onClick={() => setSelectedPhotoIndex((selectedPhotoIndex + 1) % profile.photos.length)}
                    data-testid="button-photo-next"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 px-3 py-1 rounded-full text-white text-sm">
                    {selectedPhotoIndex + 1} / {profile.photos.length}
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

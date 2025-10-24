import { useQuery } from "@tanstack/react-query";
import ProfileHeader from "@/components/ProfileHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Briefcase, GraduationCap, Building2, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ProfileProps {
  onSettings?: () => void;
  onAnalytics?: () => void;
  onUpgrade?: () => void;
  onEditProfile?: () => void;
  onConnections?: () => void;
  onNavigate?: (page: 'discover' | 'messages' | 'connections' | 'settings') => void;
}

export default function Profile({ onSettings, onAnalytics, onUpgrade, onEditProfile, onConnections, onNavigate }: ProfileProps) {
  const { user } = useAuth();
  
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
      />

      <div className="p-4">
        <div className="space-y-4">
        {profile.photos && profile.photos.length > 0 && (
          <Card className="p-4 bg-card border-card-border">
            <h2 className="text-lg font-semibold text-foreground mb-3">Photos</h2>
            <div className="grid grid-cols-3 gap-3">
              {profile.photos.map((photoPath: string, index: number) => (
                <div key={index} className="relative aspect-square">
                  <img
                    src={photoPath}
                    alt={`Photo ${index + 1}`}
                    className="w-full h-full object-cover rounded-md border-2 border-border"
                    data-testid={`own-photo-${index}`}
                  />
                </div>
              ))}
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
    </div>
  );
}

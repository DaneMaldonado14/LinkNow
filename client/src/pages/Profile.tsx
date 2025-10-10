import { useQuery } from "@tanstack/react-query";
import ProfileHeader from "@/components/ProfileHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser } from "@shared/schema";

interface ProfileProps {
  onSettings?: () => void;
  onAnalytics?: () => void;
  onUpgrade?: () => void;
  onEditProfile?: () => void;
}

export default function Profile({ onSettings, onAnalytics, onUpgrade, onEditProfile }: ProfileProps) {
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
        location="Location not available"
        interests={profile.interests}
        connections={totalConnections}
        isOnline={true}
        isOwnProfile={true}
        onEditProfile={onEditProfile || (() => console.log('Edit profile'))}
        onSettings={onSettings}
        socialLinks={socialLinks}
        photo={profile.photo || undefined}
      />

      <div className="p-4 space-y-4">
        {onAnalytics && (
          <Button
            className="w-full bg-gradient-to-r from-primary to-chart-2 text-white font-semibold"
            onClick={onAnalytics}
            data-testid="button-view-analytics"
          >
            View Analytics
          </Button>
        )}
      </div>
    </div>
  );
}

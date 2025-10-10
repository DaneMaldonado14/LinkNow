import { useQuery } from "@tanstack/react-query";
import ProfileHeader from "@/components/ProfileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser } from "@shared/schema";

interface ProfileProps {
  onSettings?: () => void;
  onAnalytics?: () => void;
  onUpgrade?: () => void;
}

export default function Profile({ onSettings, onAnalytics, onUpgrade }: ProfileProps) {
  const { user } = useAuth();
  
  const { data: connections = [] } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections"],
  });

  // Get recent connections (last 3)
  const recentConnections = connections
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)
    .map(conn => ({
      name: conn.user.profile?.name || '',
      time: formatTimeAgo(new Date(conn.createdAt))
    }));

  const totalConnections = connections.length;
  
  // Calculate stats (you may want to fetch these from backend)
  const thisMonthConnections = connections.filter(conn => {
    const connDate = new Date(conn.createdAt);
    const now = new Date();
    return connDate.getMonth() === now.getMonth() && 
           connDate.getFullYear() === now.getFullYear();
  }).length;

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
        onEditProfile={() => console.log('Edit profile')}
        onSettings={onSettings}
        socialLinks={socialLinks}
        photo={profile.photo || undefined}
      />

      <div className="p-4 space-y-4">
        {onAnalytics && (
          <Button
            className="w-full"
            variant="secondary"
            onClick={onAnalytics}
            data-testid="button-view-analytics"
          >
            View Analytics
          </Button>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="w-5 h-5 text-primary" />
              Recent Connections
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentConnections.length > 0 ? (
              recentConnections.map((connection, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover-elevate cursor-pointer"
                  onClick={() => console.log('View connection:', connection.name)}
                  data-testid={`card-recent-${idx}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                      {connection.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{connection.name}</p>
                      <p className="text-xs text-muted-foreground">{connection.time}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent connections</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              Activity Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-primary/10 text-center">
              <p className="text-2xl font-bold text-primary">{totalConnections}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Connections</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-2/10 text-center">
              <p className="text-2xl font-bold text-chart-2">{thisMonthConnections}</p>
              <p className="text-xs text-muted-foreground mt-1">This Month</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-3/10 text-center">
              <p className="text-2xl font-bold text-chart-3">0</p>
              <p className="text-xs text-muted-foreground mt-1">Total Events</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-4/10 text-center">
              <p className="text-2xl font-bold text-chart-4">0</p>
              <p className="text-xs text-muted-foreground mt-1">Messages Sent</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return `${diffDays} days ago`;
}

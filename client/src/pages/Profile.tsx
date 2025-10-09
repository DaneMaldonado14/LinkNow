import ProfileHeader from "@/components/ProfileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Clock } from "lucide-react";

interface ProfileProps {
  onSettings?: () => void;
}

export default function Profile({ onSettings }: ProfileProps) {
  const mockRecentConnections = [
    { name: 'Sarah Johnson', time: '2 hours ago' },
    { name: 'Mike Chen', time: '5 hours ago' },
    { name: 'Emma Davis', time: '1 day ago' },
  ];

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <ProfileHeader
        name="Alex Thompson"
        age={29}
        bio="Full-stack developer passionate about building great products. Love connecting with fellow tech enthusiasts at conferences and events!"
        location="San Francisco, CA"
        interests={["Tech", "Coffee", "Hiking", "Photography", "Music"]}
        connections={127}
        isOnline={true}
        isOwnProfile={true}
        onEditProfile={() => console.log('Edit profile')}
        onSettings={onSettings}
        socialLinks={{
          instagram: "https://instagram.com",
          linkedin: "https://linkedin.com",
          twitter: "https://twitter.com",
          github: "https://github.com"
        }}
      />

      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="w-5 h-5 text-primary" />
              Recent Connections
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockRecentConnections.map((connection, idx) => (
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
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5 text-primary" />
              Activity Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-primary/10 text-center">
              <p className="text-2xl font-bold text-primary">127</p>
              <p className="text-xs text-muted-foreground mt-1">Total Connections</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-2/10 text-center">
              <p className="text-2xl font-bold text-chart-2">43</p>
              <p className="text-xs text-muted-foreground mt-1">This Month</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-3/10 text-center">
              <p className="text-2xl font-bold text-chart-3">89</p>
              <p className="text-xs text-muted-foreground mt-1">Total Events</p>
            </div>
            <div className="p-4 rounded-lg bg-chart-4/10 text-center">
              <p className="text-2xl font-bold text-chart-4">234</p>
              <p className="text-xs text-muted-foreground mt-1">Messages Sent</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

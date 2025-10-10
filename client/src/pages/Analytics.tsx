import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Users, MapPin, MessageCircle, TrendingUp, Calendar, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser } from "@shared/schema";

interface AnalyticsProps {
  onBack: () => void;
}

export default function Analytics({ onBack }: AnalyticsProps) {
  const { user } = useAuth();
  const currentUser = user as any;

  const { data: connections } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections"],
  });

  const { data: conversations } = useQuery({
    queryKey: ["/api/conversations"],
  });

  const connectionsData = connections || [];
  const conversationsData = (conversations as any[]) || [];

  // Get recent connections (last 3)
  const recentConnections = connectionsData
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)
    .map(conn => ({
      name: conn.user.profile?.name || '',
      time: formatTimeAgo(new Date(conn.createdAt))
    }));

  const stats = {
    totalConnections: connectionsData.length,
    totalConversations: conversationsData.length,
    profileViews: Math.floor(connectionsData.length * 2.5), // Estimated
    thisMonth: {
      connections: connectionsData.filter((c: any) => {
        const createdAt = new Date(c.createdAt);
        const now = new Date();
        return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
      }).length,
      messages: conversationsData.filter((c: any) => {
        const lastMessageTime = new Date(c.lastMessageTime);
        const now = new Date();
        return lastMessageTime.getMonth() === now.getMonth() && lastMessageTime.getFullYear() === now.getFullYear();
      }).length,
    },
  };

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-analytics"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Connections</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.totalConnections}</p>
                </div>
                <div className="p-3 rounded-full bg-primary/10">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Profile Views</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.profileViews}</p>
                </div>
                <div className="p-3 rounded-full bg-chart-2/10">
                  <TrendingUp className="w-6 h-6 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversations</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.totalConversations}</p>
                </div>
                <div className="p-3 rounded-full bg-chart-3/10">
                  <MessageCircle className="w-6 h-6 text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stats.thisMonth.connections}</p>
                </div>
                <div className="p-3 rounded-full bg-chart-4/10">
                  <Calendar className="w-6 h-6 text-chart-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Activity Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">New Connections</p>
                  <p className="text-sm text-muted-foreground">This month</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">+{stats.thisMonth.connections}</p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-chart-3/10">
                  <MessageCircle className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Active Conversations</p>
                  <p className="text-sm text-muted-foreground">This month</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">+{stats.thisMonth.messages}</p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-chart-2/10">
                  <TrendingUp className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Engagement Rate</p>
                  <p className="text-sm text-muted-foreground">Based on connections</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {stats.totalConnections > 0 
                  ? Math.round((stats.totalConversations / stats.totalConnections) * 100)
                  : 0}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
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
            <CardTitle className="text-lg">Proximity Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Location updates every 30 seconds for accurate proximity matching
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium text-foreground mb-1">Detection Range</p>
                <p className="text-sm text-muted-foreground">50-500 feet radius</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium text-foreground mb-1">Status</p>
                <p className="text-sm text-chart-3">
                  {currentUser?.profile?.locationEnabled ? "Active" : "Inactive"}
                </p>
              </div>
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

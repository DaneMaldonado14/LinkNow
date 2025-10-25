import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import ConnectionCard from "@/components/ConnectionCard";
import SearchBar from "@/components/SearchBar";
import UserPopup from "@/components/UserPopup";
import ReportDialog from "@/components/ReportDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ConnectionWithUser, UserWithProfile } from "@shared/schema";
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
import { Menu, Home, MessageCircle, User, Users, Settings as SettingsIcon, BarChart3, Crown, HelpCircle, Flag, UserPlus, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ConnectionsProps {
  onUserClick?: (userId: string) => void;
  onMessageClick?: (userId: string, userName: string) => void;
  onNavigate?: (page: 'discover' | 'messages' | 'profile' | 'settings') => void;
  onAnalytics?: () => void;
  onPremium?: () => void;
  onHelp?: () => void;
  onContactSupport?: () => void;
  onFriendRequests?: () => void;
  onLogout?: () => void;
  defaultTab?: 'all' | 'pending' | 'sent';
}

export default function Connections({ onUserClick, onMessageClick, onNavigate, onAnalytics, onPremium, onHelp, onContactSupport, onFriendRequests, onLogout, defaultTab = 'all' }: ConnectionsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(null);
  const [unfriendConfirm, setUnfriendConfirm] = useState<{ userId: string; name: string } | null>(null);
  const [reportUser, setReportUser] = useState<{ userId: string; userName: string } | null>(null);
  const { toast } = useToast();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data: acceptedConnections = [], isLoading: isLoadingAccepted } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections"],
  });

  const { data: pendingReceived = [], isLoading: isLoadingPending } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections/pending-received"],
  });

  const { data: pendingSent = [], isLoading: isLoadingSent } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections/pending-sent"],
  });

  const updateConnectionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiRequest("PATCH", `/api/connections/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update connection",
        variant: "destructive",
      });
    },
  });

  const unfriendMutation = useMutation({
    mutationFn: async ({ userId, name }: { userId: string; name: string }) => {
      await apiRequest("DELETE", `/api/connections/${userId}`);
      return { userId, name };
    },
    onSuccess: ({ userId, name }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${userId}`] });
      toast({
        title: "Connection Removed",
        description: `You are no longer connected with ${name}.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove connection",
        variant: "destructive",
      });
    },
  });

  const blockUserMutation = useMutation({
    mutationFn: async ({ userId, name }: { userId: string; name: string }) => {
      await apiRequest("POST", `/api/blocked-users/${userId}`, {});
      return { userId, name };
    },
    onSuccess: ({ userId, name }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${userId}`] });
      toast({
        title: "User Blocked",
        description: `${name} has been blocked and removed from your connections.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to block user",
        variant: "destructive",
      });
    },
  });

  const handleAccept = (connectionId: number) => {
    updateConnectionMutation.mutate({ id: connectionId, status: "accepted" });
    toast({
      title: "Success",
      description: "Connection accepted",
    });
  };

  const handleDecline = (connectionId: number) => {
    updateConnectionMutation.mutate({ id: connectionId, status: "declined" });
    toast({
      title: "Connection declined",
    });
  };

  const handleUnfriend = (userId: string, name: string) => {
    setUnfriendConfirm({ userId, name });
  };

  const confirmUnfriend = () => {
    if (unfriendConfirm) {
      unfriendMutation.mutate({ userId: unfriendConfirm.userId, name: unfriendConfirm.name });
      setUnfriendConfirm(null);
    }
  };

  // Map connections to match ConnectionCard props
  const mapConnection = (conn: ConnectionWithUser, status: 'connected' | 'pending-received' | 'pending-sent') => ({
    id: conn.user.id,
    connectionId: conn.id,
    name: conn.user.profile?.name || '',
    photo: conn.user.profile?.photo || '',
    bio: conn.user.profile?.bio || '',
    distance: conn.user.distance,
    status,
    isOnline: conn.user.isOnline || false,
  });

  const mappedAccepted = acceptedConnections.map(conn => mapConnection(conn, 'connected'));
  const mappedPendingReceived = pendingReceived.map(conn => mapConnection(conn, 'pending-received'));
  const mappedPendingSent = pendingSent.map(conn => mapConnection(conn, 'pending-sent'));

  const filterConnections = <T extends { name: string; bio?: string }>(connections: T[]) => 
    connections.filter(conn =>
      conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conn.bio?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const isLoading = isLoadingAccepted || isLoadingPending || isLoadingSent;

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center justify-between">
          <div className="w-10" />
          <div className="text-center flex-1">
            <h2 className="text-sm font-semibold text-white/70 drop-shadow mb-1">LinkNow</h2>
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Connections</h1>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="text-white/90" data-testid="button-menu-connections">
                <Menu className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" data-testid="menu-connections">
              <DropdownMenuItem onClick={() => onNavigate?.('settings')} data-testid="menu-item-settings" className="gap-2 cursor-pointer">
                <SettingsIcon className="w-4 h-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate?.('discover')} data-testid="menu-item-discover" className="gap-2 cursor-pointer">
                <Home className="w-4 h-4" />
                Discover
              </DropdownMenuItem>
              <DropdownMenuItem disabled className="gap-2 cursor-default opacity-50">
                <Users className="w-4 h-4" />
                Connections
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate?.('messages')} data-testid="menu-item-messages" className="gap-2 cursor-pointer">
                <MessageCircle className="w-4 h-4" />
                Messages
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate?.('profile')} data-testid="menu-item-profile" className="gap-2 cursor-pointer">
                <User className="w-4 h-4" />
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
              <DropdownMenuItem onClick={() => onLogout?.()} data-testid="menu-item-logout" className="gap-2 cursor-pointer !text-red-500 focus:!text-red-500 hover:!text-red-500 focus:bg-red-500/10 hover:bg-red-500/10">
                <LogOut className="w-4 h-4 !text-red-500" />
                <span className="!text-red-500">Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search connections..."
      />

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading connections...</p>
          </div>
        ) : (
          <Tabs defaultValue={defaultTab} className="w-full">
            <div className="sticky top-0 bg-background border-b border-border z-10">
              <TabsList className="w-full grid grid-cols-3 h-12 rounded-none bg-transparent">
                <TabsTrigger value="all" data-testid="tab-all">
                  All ({mappedAccepted.length})
                </TabsTrigger>
                <TabsTrigger value="pending" data-testid="tab-pending">
                  Requests ({mappedPendingReceived.length})
                </TabsTrigger>
                <TabsTrigger value="sent" data-testid="tab-sent">
                  Sent ({mappedPendingSent.length})
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all" className="mt-0 p-4 space-y-3">
              {filterConnections(mappedAccepted).map((connection) => {
                const fullConnection = acceptedConnections.find(c => c.user.id === connection.id);
                return (
                  <ConnectionCard
                    key={connection.id}
                    {...connection}
                    onClick={() => fullConnection && setSelectedUser(fullConnection.user)}
                    onMessage={() => onMessageClick?.(connection.id, connection.name)}
                    onReport={() => setReportUser({ userId: connection.id, userName: connection.name })}
                    onBlock={() => blockUserMutation.mutate({ userId: connection.id, name: connection.name })}
                    onUnfriend={() => handleUnfriend(connection.id, connection.name)}
                  />
                );
              })}
            </TabsContent>

            <TabsContent value="pending" className="mt-0 p-4 space-y-3">
              {filterConnections(mappedPendingReceived).map((connection) => {
                const fullConnection = pendingReceived.find(c => c.user.id === connection.id);
                return (
                  <ConnectionCard
                    key={connection.id}
                    {...connection}
                    onClick={() => fullConnection && setSelectedUser(fullConnection.user)}
                    onAccept={() => handleAccept(connection.connectionId)}
                    onDecline={() => handleDecline(connection.connectionId)}
                  />
                );
              })}
            </TabsContent>

            <TabsContent value="sent" className="mt-0 p-4 space-y-3">
              {filterConnections(mappedPendingSent).map((connection) => {
                const fullConnection = pendingSent.find(c => c.user.id === connection.id);
                return (
                  <ConnectionCard
                    key={connection.id}
                    {...connection}
                    onClick={() => fullConnection && setSelectedUser(fullConnection.user)}
                  />
                );
              })}
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* User Popup Modal */}
      {selectedUser && (
        <UserPopup
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          user={{
            id: selectedUser.id,
            name: selectedUser.profile?.name || '',
            age: selectedUser.profile?.age || 0,
            bio: selectedUser.profile?.bio || '',
            interests: selectedUser.profile?.interests || [],
            photo: selectedUser.profile?.photo || '',
            mutualConnections: selectedUser.mutualConnections,
            engagementScore: selectedUser.profile?.engagementScore,
          }}
          onMessage={() => {
            if (selectedUser.profile) {
              onMessageClick?.(selectedUser.id, selectedUser.profile.name);
            }
            setSelectedUser(null);
          }}
          onAddFriend={() => {
            setSelectedUser(null);
          }}
        />
      )}

      {/* Unfriend Confirmation Dialog */}
      <AlertDialog open={!!unfriendConfirm} onOpenChange={(open) => !open && setUnfriendConfirm(null)}>
        <AlertDialogContent className="bg-card border-card-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Connection?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unfriend {unfriendConfirm?.name}? You'll need to send a new connection request to reconnect.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unfriend">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmUnfriend}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-unfriend"
            >
              Unfriend
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Report User Dialog */}
      {reportUser && (
        <ReportDialog
          userId={reportUser.userId}
          userName={reportUser.userName}
          open={!!reportUser}
          onOpenChange={(open) => !open && setReportUser(null)}
        />
      )}
    </div>
  );
}

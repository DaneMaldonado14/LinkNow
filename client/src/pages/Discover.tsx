import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import UserCard from "@/components/UserCard";
import SearchBar from "@/components/SearchBar";
import ProximityMap from "@/components/ProximityMap";
import UserPopup from "@/components/UserPopup";
import FilterDialog, { type FilterOptions } from "@/components/FilterDialog";
import SkeletonLoader from "@/components/SkeletonLoader";
import { Button } from "@/components/ui/button";
import { Map, Grid3x3, RefreshCw, UserPlus, Clock, Settings, Users } from "lucide-react";
import { formatProximityDistance } from "@/lib/distanceUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserWithProfile, Profile } from "@shared/schema";

interface DiscoverProps {
  onMessageClick?: (userId: string, userName: string) => void;
  onSettingsClick?: () => void;
}

export default function Discover({ onMessageClick, onSettingsClick }: DiscoverProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    maxDistance: 500,
    ageRange: [18, 65],
    interests: [],
  });
  const { toast } = useToast();

  // Load user's profile to get saved distance preference
  const { data: userProfile } = useQuery<Profile>({
    queryKey: ["/api/profile"],
  });

  // Initialize filters from user's profile when it loads
  useEffect(() => {
    if (userProfile) {
      setFilters(prev => ({
        ...prev,
        maxDistance: userProfile.maxDistance || 500,
        ageRange: [userProfile.minAge || 18, userProfile.maxAge || 65],
      }));
    }
  }, [userProfile]);

  const { data: nearbyUsers = [], isLoading, error } = useQuery<UserWithProfile[]>({
    queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`],
  });

  const { data: connections } = useQuery({
    queryKey: ["/api/connections"],
  });

  const connectionsData = (connections as any[]) || [];

  // Auto-refresh every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`] });
    }, 45000);

    return () => clearInterval(interval);
  }, [filters.maxDistance]);

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      await apiRequest("PATCH", "/api/profile", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  const addConnectionMutation = useMutation({
    mutationFn: async (receiverId: string) => {
      const res = await apiRequest("POST", "/api/connections", { receiverId });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Connection Request Sent",
        description: "Your connection request has been sent",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      // Invalidate connection check for this specific user
      if (selectedUser) {
        queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${selectedUser.id}`] });
      }
      setSelectedUser(null);
    },
    onError: (error: Error) => {
      // Parse the error message from the backend
      let errorMessage = "Failed to send connection request";
      
      // Error format from apiRequest is "STATUS: message"
      const errorText = error.message;
      if (errorText.includes("Connection already exists")) {
        errorMessage = "You already have a connection with this user";
      } else if (errorText.includes(":")) {
        // Extract message after status code
        const parts = errorText.split(":");
        if (parts.length > 1) {
          errorMessage = parts.slice(1).join(":").trim();
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Show error toast when query fails
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch nearby users",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleMapUserClick = (userId: string) => {
    const user = nearbyUsers.find(u => u.id === userId);
    if (user) {
      setSelectedUser(user);
    }
  };

  const filteredUsers = nearbyUsers.filter(user => {
    const profile = user.profile;
    if (!profile) return false;
    
    // Search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || (
      profile.name.toLowerCase().includes(searchLower) ||
      profile.bio.toLowerCase().includes(searchLower) ||
      profile.interests.some(interest => interest.toLowerCase().includes(searchLower))
    );

    // Distance filter
    const matchesDistance = !user.distance || user.distance <= filters.maxDistance;

    // Age filter
    const matchesAge = profile.age >= filters.ageRange[0] && profile.age <= filters.ageRange[1];

    // Interests filter
    const matchesInterests = filters.interests.length === 0 || 
      filters.interests.some(filterInterest => 
        profile.interests.some(userInterest => 
          userInterest.toLowerCase().includes(filterInterest.toLowerCase())
        )
      );

    return matchesSearch && matchesDistance && matchesAge && matchesInterests;
  });

  // Map users to match component props
  const mappedUsers = filteredUsers.map(user => ({
    id: user.id,
    name: user.profile?.name || '',
    age: user.profile?.age || 0,
    distance: user.distance || 0,
    bio: user.profile?.bio || '',
    interests: user.profile?.interests || [],
    isOnline: user.isOnline || false,
    latitude: 0,
    longitude: 0,
    photo: user.profile?.photo || ''
  }));

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient shadow-lg">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
        <div className="relative p-4">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Discover</h1>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => queryClient.invalidateQueries({ queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`] })}
                data-testid="button-refresh-users"
                className="text-white/90"
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onSettingsClick?.()}
                data-testid="button-settings-discover"
                className="text-white/90"
              >
                <Settings className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('grid')}
                data-testid="button-view-grid"
                className={viewMode === 'grid' ? '' : 'text-white/90'}
              >
                <Grid3x3 className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'map' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('map')}
                data-testid="button-view-map"
                className={viewMode === 'map' ? '' : 'text-white/90'}
              >
                <Map className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onFilter={() => setFilterOpen(true)}
        placeholder="Search by name, interests..."
      />

      <FilterDialog
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        currentFilters={filters}
        onApply={(newFilters) => {
          setFilters(newFilters);
          // Save the new maxDistance preference to the user's profile
          updateProfileMutation.mutate({
            maxDistance: newFilters.maxDistance,
            minAge: newFilters.ageRange[0],
            maxAge: newFilters.ageRange[1],
          });
          toast({
            title: "Filters Applied",
            description: `Showing users within ${newFilters.maxDistance}ft`,
          });
        }}
      />

      <div className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <SkeletonLoader type="card" count={4} />
        ) : viewMode === 'grid' ? (
          <div className="space-y-4">
            {mappedUsers.length === 0 ? (
              <div className="px-4 space-y-4">
                <div className="bg-card rounded-xl p-6 border border-card-border shadow-lg flex items-center justify-center">
                  <p className="text-muted-foreground">No nearby users found</p>
                </div>
                {/* Nearby Stats */}
                <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Proximity Overview
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-2xl font-bold text-foreground">0</p>
                      <p className="text-xs text-muted-foreground">Within Range</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-2xl font-bold text-foreground">-</p>
                      <p className="text-xs text-muted-foreground">Closest User</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 p-4">
                {mappedUsers.map(user => (
                  <UserCard
                    key={user.id}
                    {...user}
                    onClick={() => {
                      const fullUser = nearbyUsers.find(u => u.id === user.id);
                      if (fullUser) {
                        setSelectedUser(fullUser);
                      }
                    }}
                  />
                ))}
              </div>
            )}

            {/* Friend Requests Section - Grid View */}
            <div className="px-4">
              <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary drop-shadow-sm" />
                  Friend Requests
                </h3>
                <div className="space-y-2">
                  {connectionsData.filter((c: any) => c.status === 'pending').length > 0 ? (
                    connectionsData
                      .filter((c: any) => c.status === 'pending')
                      .slice(0, 3)
                      .map((connection: any, idx: number) => {
                        const userName = connection.requester?.profile?.name || connection.receiver?.profile?.name || 'Unknown';
                        return (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate cursor-pointer"
                            data-testid={`friend-request-${idx}`}
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                              {userName.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-foreground text-sm">
                                {userName}
                              </p>
                              <p className="text-xs text-muted-foreground">Wants to connect</p>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No pending requests</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recently Clicked Section - Grid View */}
            <div className="px-4 pb-4">
              <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary drop-shadow-sm" />
                  Recently Clicked
                </h3>
                <div className="space-y-2">
                  {mappedUsers.slice(0, 3).map((user, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate cursor-pointer"
                      onClick={() => {
                        const fullUser = nearbyUsers.find(u => u.id === user.id);
                        if (fullUser) setSelectedUser(fullUser);
                      }}
                      data-testid={`recently-clicked-${idx}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{formatProximityDistance(user.distance)} away</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full p-4 space-y-4 overflow-y-auto">
            <div className="h-96">
              <ProximityMap
                currentLocation={{ latitude: 0, longitude: 0 }}
                nearbyUsers={mappedUsers}
                onUserClick={handleMapUserClick}
                onRecenter={() => console.log('Recenter map')}
              />
            </div>

            {/* Nearby Stats */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Proximity Overview
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-secondary/30 rounded-lg p-3">
                  <p className="text-2xl font-bold text-foreground">{mappedUsers.length}</p>
                  <p className="text-xs text-muted-foreground">Within Range</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-3">
                  <p className="text-2xl font-bold text-foreground">
                    {mappedUsers.length > 0 ? formatProximityDistance(Math.min(...mappedUsers.map(u => u.distance))) : '-'}
                  </p>
                  <p className="text-xs text-muted-foreground">Closest User</p>
                </div>
              </div>
            </div>

            {/* Friend Requests Section */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary drop-shadow-sm" />
                Friend Requests
              </h3>
              <div className="space-y-2">
                {connectionsData.filter((c: any) => c.status === 'pending').length > 0 ? (
                  connectionsData
                    .filter((c: any) => c.status === 'pending')
                    .slice(0, 3)
                    .map((connection: any, idx: number) => {
                      const userName = connection.requester?.profile?.name || connection.receiver?.profile?.name || 'Unknown';
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate cursor-pointer"
                          data-testid={`friend-request-${idx}`}
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                            {userName.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground text-sm">
                              {userName}
                            </p>
                            <p className="text-xs text-muted-foreground">Wants to connect</p>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">No pending requests</p>
                )}
              </div>
            </div>

            {/* Recently Clicked Section */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary drop-shadow-sm" />
                Recently Clicked
              </h3>
              <div className="space-y-2">
                {mappedUsers.slice(0, 3).map((user, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate cursor-pointer"
                    onClick={() => {
                      const fullUser = nearbyUsers.find(u => u.id === user.id);
                      if (fullUser) setSelectedUser(fullUser);
                    }}
                    data-testid={`recently-clicked-${idx}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{formatProximityDistance(user.distance)} away</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
            distance: selectedUser.distance,
            mutualConnections: selectedUser.mutualConnections,
            engagementScore: selectedUser.profile?.engagementScore,
          }}
          onMessage={() => {
            if (onMessageClick && selectedUser) {
              onMessageClick(selectedUser.id, selectedUser.profile?.name || 'User');
              setSelectedUser(null);
            }
          }}
          onAddFriend={() => {
            addConnectionMutation.mutate(selectedUser.id);
          }}
        />
      )}
    </div>
  );
}

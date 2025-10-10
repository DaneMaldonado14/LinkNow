import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import UserCard from "@/components/UserCard";
import SearchBar from "@/components/SearchBar";
import ProximityMap from "@/components/ProximityMap";
import UserPopup from "@/components/UserPopup";
import FilterDialog, { type FilterOptions } from "@/components/FilterDialog";
import { Button } from "@/components/ui/button";
import { Map, Grid3x3, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserWithProfile } from "@shared/schema";

interface DiscoverProps {
  onUserClick?: (userId: string) => void;
}

export default function Discover({ onUserClick }: DiscoverProps) {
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

  const { data: nearbyUsers = [], isLoading, error } = useQuery<UserWithProfile[]>({
    queryKey: ["/api/nearby?maxDistance=500"],
  });

  // Auto-refresh every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/nearby?maxDistance=500"] });
    }, 45000);

    return () => clearInterval(interval);
  }, []);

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
      setSelectedUser(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send connection request",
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
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative p-4">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold text-white">Discover</h1>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/nearby?maxDistance=500"] })}
                data-testid="button-refresh-users"
                className="text-white/80 hover:text-white"
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('grid')}
                data-testid="button-view-grid"
                className={viewMode === 'grid' ? '' : 'text-white/80 hover:text-white'}
              >
                <Grid3x3 className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'map' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('map')}
                data-testid="button-view-map"
                className={viewMode === 'map' ? '' : 'text-white/80 hover:text-white'}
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
          toast({
            title: "Filters Applied",
            description: `Showing users within ${newFilters.maxDistance}ft`,
          });
        }}
      />

      <div className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading nearby users...</p>
          </div>
        ) : mappedUsers.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">No nearby users found</p>
          </div>
        ) : viewMode === 'grid' ? (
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
        ) : (
          <div className="h-full p-4">
            <ProximityMap
              currentLocation={{ latitude: 0, longitude: 0 }}
              nearbyUsers={mappedUsers}
              onUserClick={handleMapUserClick}
              onRecenter={() => console.log('Recenter map')}
            />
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
          }}
          onMessage={() => {
            setSelectedUser(null);
            // TODO: Navigate to chat with this user
          }}
          onAddFriend={() => {
            addConnectionMutation.mutate(selectedUser.id);
          }}
        />
      )}
    </div>
  );
}

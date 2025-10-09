import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import UserCard from "@/components/UserCard";
import SearchBar from "@/components/SearchBar";
import ProximityMap from "@/components/ProximityMap";
import { Button } from "@/components/ui/button";
import { Map, Grid3x3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { UserWithProfile } from "@shared/schema";

interface DiscoverProps {
  onUserClick?: (userId: string) => void;
}

export default function Discover({ onUserClick }: DiscoverProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const { toast } = useToast();

  const { data: nearbyUsers = [], isLoading, error } = useQuery<UserWithProfile[]>({
    queryKey: ["/api/nearby?maxDistance=500"],
  });

  if (error) {
    toast({
      title: "Error",
      description: "Failed to fetch nearby users",
      variant: "destructive",
    });
  }

  const filteredUsers = nearbyUsers.filter(user => {
    const profile = user.profile;
    if (!profile) return false;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      profile.name.toLowerCase().includes(searchLower) ||
      profile.bio.toLowerCase().includes(searchLower) ||
      profile.interests.some(interest => interest.toLowerCase().includes(searchLower))
    );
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
        onFilter={() => console.log('Filter clicked')}
        placeholder="Search by name, interests..."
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
                onClick={() => onUserClick?.(user.id)}
              />
            ))}
          </div>
        ) : (
          <div className="h-full p-4">
            <ProximityMap
              currentLocation={{ latitude: 0, longitude: 0 }}
              nearbyUsers={mappedUsers}
              onUserClick={(id) => onUserClick?.(id)}
              onRecenter={() => console.log('Recenter map')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

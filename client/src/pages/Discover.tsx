import { useState } from "react";
import UserCard from "@/components/UserCard";
import SearchBar from "@/components/SearchBar";
import ProximityMap from "@/components/ProximityMap";
import { Button } from "@/components/ui/button";
import { Map, Grid3x3 } from "lucide-react";

interface DiscoverProps {
  onUserClick?: (userId: string) => void;
}

export default function Discover({ onUserClick }: DiscoverProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const mockUsers = [
    {
      id: '1',
      name: 'Sarah Johnson',
      age: 28,
      distance: 125,
      bio: 'Product designer passionate about creating beautiful experiences',
      interests: ['Design', 'Coffee', 'Travel'],
      isOnline: true,
      latitude: 0,
      longitude: 0
    },
    {
      id: '2',
      name: 'Mike Chen',
      age: 32,
      distance: 280,
      bio: 'Tech entrepreneur building the future',
      interests: ['Startups', 'AI', 'Music'],
      isOnline: true,
      latitude: 0,
      longitude: 0
    },
    {
      id: '3',
      name: 'Emma Davis',
      age: 26,
      distance: 350,
      bio: 'Marketing specialist & content creator',
      interests: ['Marketing', 'Photography', 'Fitness'],
      latitude: 0,
      longitude: 0
    },
    {
      id: '4',
      name: 'John Smith',
      age: 30,
      distance: 180,
      bio: 'Software engineer at a startup',
      interests: ['Coding', 'Gaming', 'Hiking'],
      isOnline: true,
      latitude: 0,
      longitude: 0
    },
    {
      id: '5',
      name: 'Lisa Martinez',
      age: 29,
      distance: 420,
      bio: 'Data scientist exploring ML & AI',
      interests: ['AI', 'Data', 'Running'],
      latitude: 0,
      longitude: 0
    },
    {
      id: '6',
      name: 'Alex Kim',
      age: 27,
      distance: 310,
      bio: 'UX researcher making products people love',
      interests: ['UX', 'Research', 'Books'],
      isOnline: true,
      latitude: 0,
      longitude: 0
    },
  ];

  const filteredUsers = mockUsers.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.interests.some(interest => interest.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-4 p-4">
            {filteredUsers.map(user => (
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
              nearbyUsers={filteredUsers}
              onUserClick={(id) => onUserClick?.(id)}
              onRecenter={() => console.log('Recenter map')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

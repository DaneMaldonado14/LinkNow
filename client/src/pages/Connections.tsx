import { useState } from "react";
import ConnectionCard from "@/components/ConnectionCard";
import SearchBar from "@/components/SearchBar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ConnectionsProps {
  onUserClick?: (userId: string) => void;
  onMessageClick?: (userId: string, userName: string) => void;
}

export default function Connections({ onUserClick, onMessageClick }: ConnectionsProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const mockConnections = [
    {
      id: '1',
      name: 'Sarah Johnson',
      bio: 'Product designer at TechCo',
      distance: 125,
      status: 'connected' as const,
      isOnline: true
    },
    {
      id: '2',
      name: 'Mike Chen',
      bio: 'Software engineer building cool stuff',
      distance: 280,
      status: 'connected' as const,
      isOnline: true
    },
    {
      id: '3',
      name: 'Emma Davis',
      bio: 'Marketing specialist',
      status: 'connected' as const,
      isOnline: false
    },
  ];

  const mockPendingReceived = [
    {
      id: '4',
      name: 'Alex Kim',
      bio: 'UX researcher at DesignCo',
      distance: 310,
      status: 'pending-received' as const,
      isOnline: true
    },
    {
      id: '5',
      name: 'Chris Taylor',
      bio: 'Startup founder',
      distance: 245,
      status: 'pending-received' as const,
      isOnline: false
    },
  ];

  const mockPendingSent = [
    {
      id: '6',
      name: 'Jessica Lee',
      bio: 'Content creator',
      distance: 390,
      status: 'pending-sent' as const,
      isOnline: true
    },
  ];

  const filterConnections = <T extends { name: string; bio?: string }>(connections: T[]) => 
    connections.filter(conn =>
      conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conn.bio?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <h1 className="relative text-2xl font-bold text-white text-center">Connections</h1>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search connections..."
      />

      <div className="flex-1 overflow-y-auto pb-20">
        <Tabs defaultValue="all" className="w-full">
          <div className="sticky top-0 bg-background border-b border-border z-10">
            <TabsList className="w-full grid grid-cols-3 h-12 rounded-none bg-transparent">
              <TabsTrigger value="all" data-testid="tab-all">
                All ({mockConnections.length})
              </TabsTrigger>
              <TabsTrigger value="pending" data-testid="tab-pending">
                Requests ({mockPendingReceived.length})
              </TabsTrigger>
              <TabsTrigger value="sent" data-testid="tab-sent">
                Sent ({mockPendingSent.length})
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="all" className="mt-0 p-4 space-y-3">
            {filterConnections(mockConnections).map(connection => (
              <ConnectionCard
                key={connection.id}
                {...connection}
                onClick={() => onUserClick?.(connection.id)}
                onMessage={() => onMessageClick?.(connection.id, connection.name)}
              />
            ))}
          </TabsContent>

          <TabsContent value="pending" className="mt-0 p-4 space-y-3">
            {filterConnections(mockPendingReceived).map(connection => (
              <ConnectionCard
                key={connection.id}
                {...connection}
                onClick={() => onUserClick?.(connection.id)}
                onAccept={() => console.log('Accept:', connection.name)}
                onDecline={() => console.log('Decline:', connection.name)}
              />
            ))}
          </TabsContent>

          <TabsContent value="sent" className="mt-0 p-4 space-y-3">
            {filterConnections(mockPendingSent).map(connection => (
              <ConnectionCard
                key={connection.id}
                {...connection}
                onClick={() => onUserClick?.(connection.id)}
              />
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

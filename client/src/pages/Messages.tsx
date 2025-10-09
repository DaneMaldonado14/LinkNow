import { useState } from "react";
import ChatPreview from "@/components/ChatPreview";
import SearchBar from "@/components/SearchBar";

interface MessagesProps {
  onChatClick?: (userId: string, userName: string) => void;
}

export default function Messages({ onChatClick }: MessagesProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const mockChats = [
    {
      id: '1',
      userName: 'Sarah Johnson',
      lastMessage: 'Hey! Are you at the conference?',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      unreadCount: 2,
      isOnline: true
    },
    {
      id: '2',
      userName: 'Mike Chen',
      lastMessage: 'Great meeting you today!',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      unreadCount: 0,
      isOnline: true
    },
    {
      id: '3',
      userName: 'Emma Davis',
      lastMessage: "Let's grab coffee tomorrow?",
      timestamp: new Date(Date.now() - 120 * 60 * 1000),
      unreadCount: 1,
      isOnline: true
    },
    {
      id: '4',
      userName: 'John Smith',
      lastMessage: 'Thanks for the tip!',
      timestamp: new Date(Date.now() - 240 * 60 * 1000),
      unreadCount: 0,
      isOnline: false
    },
    {
      id: '5',
      userName: 'Lisa Martinez',
      lastMessage: 'See you at the next event 👋',
      timestamp: new Date(Date.now() - 480 * 60 * 1000),
      unreadCount: 0,
      isOnline: false
    },
  ];

  const filteredChats = mockChats.filter(chat =>
    chat.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary p-4">
        <div className="absolute inset-0 bg-black/20" />
        <h1 className="relative text-2xl font-bold text-white text-center">Messages</h1>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search conversations..."
      />

      <div className="flex-1 overflow-y-auto pb-20">
        {filteredChats.length > 0 ? (
          <div>
            {filteredChats.map(chat => (
              <ChatPreview
                key={chat.id}
                {...chat}
                onClick={() => onChatClick?.(chat.id, chat.userName)}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">No conversations found</p>
          </div>
        )}
      </div>
    </div>
  );
}

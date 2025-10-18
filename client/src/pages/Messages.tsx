import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ChatPreview from "@/components/ChatPreview";
import SearchBar from "@/components/SearchBar";
import { useToast } from "@/hooks/use-toast";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import { apiRequest } from "@/lib/queryClient";
import type { ConversationPreview } from "@shared/schema";

interface MessagesProps {
  onChatClick?: (userId: string, userName: string) => void;
}

export default function Messages({ onChatClick }: MessagesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { isVisible: headerVisible } = useScrollDirection(scrollContainerRef);

  const { data: conversations = [], isLoading, error } = useQuery<ConversationPreview[]>({
    queryKey: ["/api/conversations"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("DELETE", `/api/conversations/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "Conversation deleted",
        description: "This conversation has been removed",
      });
    },
  });

  const pinMutation = useMutation({
    mutationFn: async ({ userId, isPinned }: { userId: string; isPinned: boolean }) => {
      const endpoint = isPinned ? "unpin" : "pin";
      await apiRequest("POST", `/api/conversations/${userId}/${endpoint}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  const muteMutation = useMutation({
    mutationFn: async ({ userId, isMuted }: { userId: string; isMuted: boolean }) => {
      const endpoint = isMuted ? "unmute" : "mute";
      await apiRequest("POST", `/api/conversations/${userId}/${endpoint}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: variables.isMuted ? "Notifications unmuted" : "Notifications muted",
        description: variables.isMuted ? "You'll receive notifications from this chat" : "You won't receive notifications from this chat",
      });
    },
  });

  const handleDelete = (userId: string) => {
    deleteMutation.mutate(userId);
  };

  const handleTogglePin = (userId: string, isPinned: boolean) => {
    pinMutation.mutate({ userId, isPinned });
  };

  const handleToggleMute = (userId: string, isMuted: boolean) => {
    muteMutation.mutate({ userId, isMuted });
  };

  if (error) {
    toast({
      title: "Error",
      description: "Failed to fetch conversations",
      variant: "destructive",
    });
  }

  const filteredChats = conversations.filter(chat =>
    chat.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Map to match ChatPreview props
  const mappedChats = filteredChats.map(chat => ({
    id: chat.userId,
    userName: chat.userName,
    userPhoto: chat.userPhoto,
    lastMessage: chat.lastMessage,
    timestamp: new Date(chat.lastMessageTime),
    unreadCount: chat.unreadCount,
    isOnline: chat.isOnline,
    isPinned: chat.isPinned,
    isMuted: chat.isMuted
  }));

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className={`sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4 transition-transform duration-300 ${headerVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="absolute inset-0 bg-black/20" />
        <h1 className="relative text-2xl font-bold text-white text-center">Messages</h1>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search conversations..."
      />

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading conversations...</p>
          </div>
        ) : mappedChats.length > 0 ? (
          <div>
            {mappedChats.map(chat => (
              <ChatPreview
                key={chat.id}
                {...chat}
                onClick={() => onChatClick?.(chat.id, chat.userName)}
                onDelete={handleDelete}
                onTogglePin={(id) => handleTogglePin(id, chat.isPinned || false)}
                onToggleMute={(id) => handleToggleMute(id, chat.isMuted || false)}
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

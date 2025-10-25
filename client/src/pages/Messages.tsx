import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ChatPreview from "@/components/ChatPreview";
import SearchBar from "@/components/SearchBar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { ConversationPreview, MessageRequestWithUser } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, X, Menu, Home, Users, User, Settings as SettingsIcon, BarChart3, Crown, HelpCircle, Flag, UserPlus, LogOut, MessageCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MessagesProps {
  onChatClick?: (userId: string, userName: string) => void;
  onNavigate?: (page: 'discover' | 'connections' | 'profile' | 'settings') => void;
  onAnalytics?: () => void;
  onPremium?: () => void;
  onHelp?: () => void;
  onContactSupport?: () => void;
  onFriendRequests?: () => void;
  onLogout?: () => void;
}

export default function Messages({ onChatClick, onNavigate, onAnalytics, onPremium, onHelp, onContactSupport, onFriendRequests, onLogout }: MessagesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("messages");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [], isLoading, error } = useQuery<ConversationPreview[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: messageRequests = [], isLoading: requestsLoading } = useQuery<MessageRequestWithUser[]>({
    queryKey: ["/api/message-requests/received"],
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

  const acceptRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      await apiRequest("POST", `/api/message-requests/${requestId}/accept`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-requests/received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "Request accepted",
        description: "You can now chat with this user",
      });
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      await apiRequest("POST", `/api/message-requests/${requestId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/message-requests/received"] });
      toast({
        title: "Request rejected",
        description: "The message request has been declined",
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
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center justify-between">
          <div className="w-10" />
          <div className="text-center flex-1">
            <h2 className="text-sm font-semibold text-white/70 drop-shadow mb-1">LinkNow</h2>
            <h1 className="text-2xl font-bold text-white drop-shadow-lg">Messages</h1>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="text-white/90" data-testid="button-menu-messages">
                <Menu className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" data-testid="menu-messages">
              <DropdownMenuItem onClick={() => onNavigate?.('settings')} data-testid="menu-item-settings" className="gap-2 cursor-pointer">
                <SettingsIcon className="w-4 h-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate?.('discover')} data-testid="menu-item-discover" className="gap-2 cursor-pointer">
                <Home className="w-4 h-4" />
                Discover
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate?.('connections')} data-testid="menu-item-connections" className="gap-2 cursor-pointer">
                <Users className="w-4 h-4" />
                Connections
              </DropdownMenuItem>
              <DropdownMenuItem disabled className="gap-2 cursor-default opacity-50">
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mt-2" data-testid="tabs-messages">
          <TabsTrigger value="messages" data-testid="tab-messages">
            Messages
          </TabsTrigger>
          <TabsTrigger value="requests" data-testid="tab-requests">
            Requests {messageRequests.length > 0 && `(${messageRequests.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="flex-1 flex flex-col m-0">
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
        </TabsContent>

        <TabsContent value="requests" className="flex-1 overflow-y-auto pb-20 m-0">
          {requestsLoading ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground">Loading requests...</p>
            </div>
          ) : messageRequests.length > 0 ? (
            <div className="p-4 space-y-3">
              {messageRequests.map(request => (
                <Card key={request.id} className="p-4" data-testid={`request-${request.id}`}>
                  <div className="flex items-start gap-3">
                    <Avatar className="w-12 h-12" data-testid={`avatar-${request.sender.id}`}>
                      <AvatarImage src={request.sender.photo} />
                      <AvatarFallback>{request.sender.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-foreground" data-testid={`text-sender-${request.sender.id}`}>
                          {request.sender.name}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-time-${request.id}`}>
                          {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3 break-words" data-testid={`text-message-${request.id}`}>
                        {request.message}
                      </p>
                      
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => acceptRequestMutation.mutate(request.id)}
                          disabled={acceptRequestMutation.isPending}
                          data-testid={`button-accept-${request.id}`}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectRequestMutation.mutate(request.id)}
                          disabled={rejectRequestMutation.isPending}
                          data-testid={`button-reject-${request.id}`}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Decline
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground" data-testid="text-no-requests">No message requests</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

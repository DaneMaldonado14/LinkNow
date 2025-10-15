import { useQuery, useMutation } from "@tanstack/react-query";
import ChatPreview from "@/components/ChatPreview";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ConversationPreview } from "@shared/schema";

interface DeletedChatsProps {
  onBack: () => void;
}

export default function DeletedChats({ onBack }: DeletedChatsProps) {
  const { toast } = useToast();

  const { data: deletedConversations = [], isLoading } = useQuery<ConversationPreview[]>({
    queryKey: ["/api/conversations/deleted"],
  });

  const restoreMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("POST", `/api/conversations/${userId}/restore`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations/deleted"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "Conversation restored",
        description: "This conversation has been moved back to your messages",
      });
    },
  });

  const handleRestore = (userId: string) => {
    restoreMutation.mutate(userId);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-deleted-chats"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">Deleted Conversations</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading deleted conversations...</p>
          </div>
        ) : deletedConversations.length > 0 ? (
          <div>
            {deletedConversations.map(chat => (
              <div key={chat.userId} className="relative">
                <ChatPreview
                  id={chat.userId}
                  userName={chat.userName}
                  userPhoto={chat.userPhoto}
                  lastMessage={chat.lastMessage}
                  timestamp={new Date(chat.lastMessageTime)}
                  unreadCount={0}
                  isOnline={chat.isOnline}
                  isPinned={false}
                  isMuted={false}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleRestore(chat.userId)}
                    data-testid={`button-restore-${chat.userId}`}
                  >
                    Restore
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
            <p className="text-muted-foreground text-lg mb-2">No deleted conversations</p>
            <p className="text-sm text-muted-foreground">Deleted conversations will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

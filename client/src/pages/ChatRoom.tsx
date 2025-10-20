import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import MessageBubble from "@/components/MessageBubble";
import ReportDialog from "@/components/ReportDialog";
import { ArrowLeft, Send, MoreVertical, Flag, Shield, UserMinus, BellOff, Check, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Message } from "@shared/schema";

interface ChatRoomProps {
  userId: string;
  userName: string;
  onBack: () => void;
}

export default function ChatRoom({ userId, userName, onBack }: ChatRoomProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [showUnfriendConfirm, setShowUnfriendConfirm] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showChatSettings, setShowChatSettings] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const currentUser = user as any;
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch existing messages
  const { data: conversationData } = useQuery({
    queryKey: ["/api/messages", userId],
  });

  // Fetch conversation metadata
  const { data: metadata } = useQuery<{ isPinned: boolean; isMuted: boolean; sendReadReceipts: boolean; isDeleted: boolean }>({
    queryKey: [`/api/conversations/${userId}/metadata`],
  });

  // Update read receipts mutation
  const updateReadReceiptsMutation = useMutation({
    mutationFn: async (sendReadReceipts: boolean) => {
      await apiRequest("PATCH", `/api/conversations/${userId}/read-receipts`, { sendReadReceipts });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${userId}/metadata`] });
      toast({
        title: "Settings Updated",
        description: "Read receipts preference has been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  // Mute conversation mutation
  const muteMutation = useMutation({
    mutationFn: async () => {
      if (metadata?.isMuted) {
        await apiRequest("POST", `/api/conversations/${userId}/unmute`, {});
      } else {
        await apiRequest("POST", `/api/conversations/${userId}/mute`, {});
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${userId}/metadata`] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: metadata?.isMuted ? "Notifications Enabled" : "Notifications Muted",
        description: metadata?.isMuted ? "You'll now receive notifications from this chat." : "You won't receive notifications from this chat.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update notification settings",
        variant: "destructive",
      });
    },
  });

  // Unfriend mutation
  const unfriendMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/connections/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${userId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      toast({
        title: "Connection Removed",
        description: `You are no longer connected with ${userName}.`,
      });
      onBack();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove connection",
        variant: "destructive",
      });
    },
  });

  // Delete conversation mutation
  const deleteConversationMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/conversations/${userId}/delete`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${userId}/metadata`] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages", userId] });
      toast({
        title: "Conversation Deleted",
        description: "This conversation has been removed from your messages.",
      });
      onBack();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    },
  });

  // Block user mutation
  const blockUserMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/blocked-users/${userId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      queryClient.invalidateQueries({ queryKey: [`/api/blocked-users/check/${userId}`] });
      toast({
        title: "User Blocked",
        description: `${userName} has been blocked.`,
      });
      onBack();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to block user",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (conversationData) {
      // conversationData is already an array of messages
      const msgs = Array.isArray(conversationData) ? conversationData : [];
      setMessages(msgs.map((msg: Message) => ({
        id: msg.id.toString(),
        message: msg.content,
        timestamp: new Date(msg.createdAt),
        isSent: msg.senderId === currentUser?.id,
        status: msg.read ? 'read' as const : 'delivered' as const,
      })));
    }
  }, [conversationData, currentUser?.id]);

  // WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      // Authenticate
      ws.send(JSON.stringify({ 
        type: 'auth', 
        userId: currentUser?.id 
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'message' && data.senderId === userId) {
          // New message from this user
          setMessages(prev => [...prev, {
            id: data.id?.toString() || Date.now().toString(),
            message: data.content,
            timestamp: new Date(data.timestamp),
            isSent: false,
            status: 'delivered' as const,
          }]);
        } else if (data.type === 'message_sent') {
          // Server confirmation - replace optimistic message with real one
          setMessages(prev => {
            // Remove the most recent optimistic message and replace with real message
            const optimisticIndex = prev.findIndex(msg => msg.id.startsWith('optimistic-'));
            if (optimisticIndex !== -1) {
              const updatedMessages = [...prev];
              updatedMessages[optimisticIndex] = {
                id: data.id?.toString() || Date.now().toString(),
                message: updatedMessages[optimisticIndex].message,
                timestamp: new Date(data.timestamp),
                isSent: true,
                status: 'delivered' as const,
              };
              return updatedMessages;
            }
            return prev;
          });
        } else if (data.type === 'error') {
          // Handle error messages (e.g., blocked user)
          // Remove the most recent optimistic message that failed
          setMessages(prev => {
            const optimisticIndex = prev.findIndex(msg => msg.id.startsWith('optimistic-'));
            if (optimisticIndex !== -1) {
              return prev.filter((_, index) => index !== optimisticIndex);
            }
            return prev;
          });
          
          toast({
            title: "Cannot send message",
            description: data.message || "An error occurred",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      ws.close();
    };
  }, [currentUser?.id, userId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (message.trim() && wsRef.current?.readyState === WebSocket.OPEN) {
      const now = Date.now();
      const newMessage = {
        type: 'message',
        receiverId: userId,
        content: message.trim(),
      };

      wsRef.current.send(JSON.stringify(newMessage));

      // Optimistically add message to UI with timestamp in ID for tracking
      const optimisticId = `optimistic-${now}`;
      
      setMessages(prev => [...prev, {
        id: optimisticId,
        message: message.trim(),
        timestamp: new Date(now),
        isSent: true,
        status: 'sent' as const,
      }]);

      setMessage("");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-card border-b border-card-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <Avatar className="w-10 h-10">
            <AvatarImage src="" alt={userName} />
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20">
              {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div 
            className="flex-1 cursor-pointer hover-elevate active-elevate-2 rounded-md p-2 -m-2" 
            onClick={() => setShowChatSettings(true)}
            data-testid="button-chat-user-info"
          >
            <h2 className="font-semibold text-foreground">{userName}</h2>
            <p className="text-xs text-chart-3">Online</p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                data-testid="button-more"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setShowUnfriendConfirm(true)}
                disabled={unfriendMutation.isPending}
                data-testid="menu-item-unfriend"
              >
                <UserMinus className="w-4 h-4 mr-2" />
                Unfriend
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleteConversationMutation.isPending}
                data-testid="menu-item-delete-conversation"
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Conversation
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setShowReportDialog(true)}
                data-testid="menu-item-report-user"
                className="text-destructive focus:text-destructive"
              >
                <Flag className="w-4 h-4 mr-2" />
                Report User
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => blockUserMutation.mutate()}
                disabled={blockUserMutation.isPending}
                data-testid="menu-item-block-user"
                className="text-destructive focus:text-destructive"
              >
                <Shield className="w-4 h-4 mr-2" />
                Block User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble key={msg.id} {...msg} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="sticky bottom-0 bg-card border-t border-card-border p-4">
        <div className="flex items-center gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            data-testid="input-message"
            className="flex-1 bg-background border-border rounded-full"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!message.trim()}
            data-testid="button-send"
            className="rounded-full flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Delete Conversation Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="bg-card border-card-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this conversation with {userName}? This will remove all messages from your view. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                deleteConversationMutation.mutate();
                setShowDeleteConfirm(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unfriend Confirmation Dialog */}
      <AlertDialog open={showUnfriendConfirm} onOpenChange={setShowUnfriendConfirm}>
        <AlertDialogContent className="bg-card border-card-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Connection?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unfriend {userName}? You'll need to send a new connection request to reconnect.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unfriend">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                unfriendMutation.mutate();
                setShowUnfriendConfirm(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-unfriend"
            >
              Unfriend
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Report User Dialog */}
      <ReportDialog
        userId={userId}
        userName={userName}
        open={showReportDialog}
        onOpenChange={setShowReportDialog}
      />

      {/* Chat Settings Dialog */}
      <Dialog open={showChatSettings} onOpenChange={setShowChatSettings}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src="" alt={userName} />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20">
                  {userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-semibold text-foreground">{userName}</div>
                <div className="text-xs text-muted-foreground font-normal">Chat Settings</div>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Mute Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BellOff className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label className="text-sm font-medium text-foreground">Hide Alerts</Label>
                  <p className="text-xs text-muted-foreground">Mute notifications from this chat</p>
                </div>
              </div>
              <Switch
                checked={metadata?.isMuted || false}
                onCheckedChange={() => muteMutation.mutate()}
                disabled={muteMutation.isPending}
                data-testid="switch-mute-chat"
              />
            </div>

            {/* Send Read Receipts */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label className="text-sm font-medium text-foreground">Send Read Receipts</Label>
                  <p className="text-xs text-muted-foreground">Let them know when you've read messages</p>
                </div>
              </div>
              <Switch
                checked={metadata?.sendReadReceipts ?? true}
                onCheckedChange={(checked) => updateReadReceiptsMutation.mutate(checked)}
                disabled={updateReadReceiptsMutation.isPending}
                data-testid="switch-read-receipts"
              />
            </div>

            {/* Unfriend User */}
            <div 
              className="flex items-center gap-3 p-3 rounded-lg hover-elevate active-elevate-2 cursor-pointer border border-destructive/20"
              onClick={() => {
                setShowChatSettings(false);
                setShowUnfriendConfirm(true);
              }}
              data-testid="button-unfriend-from-settings"
            >
              <UserMinus className="w-5 h-5 text-destructive" />
              <div>
                <Label className="text-sm font-medium text-destructive cursor-pointer">Unfriend</Label>
                <p className="text-xs text-muted-foreground">Remove this connection</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import MessageBubble from "@/components/MessageBubble";
import { ArrowLeft, Send, MoreVertical } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { Message } from "@shared/schema";

interface ChatRoomProps {
  userId: string;
  userName: string;
  onBack: () => void;
}

export default function ChatRoom({ userId, userName, onBack }: ChatRoomProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const { user } = useAuth();
  const currentUser = user as any;
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch existing messages
  const { data: conversationData } = useQuery({
    queryKey: ["/api/messages", userId],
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
      const newMessage = {
        type: 'message',
        receiverId: userId,
        content: message.trim(),
      };

      wsRef.current.send(JSON.stringify(newMessage));

      // Optimistically add message to UI
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        message: message.trim(),
        timestamp: new Date(),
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

          <div className="flex-1">
            <h2 className="font-semibold text-foreground">{userName}</h2>
            <p className="text-xs text-chart-3">Online</p>
          </div>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => console.log('More options')}
            data-testid="button-more"
          >
            <MoreVertical className="w-5 h-5" />
          </Button>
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
    </div>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import MessageBubble from "@/components/MessageBubble";
import { ArrowLeft, Send, MoreVertical } from "lucide-react";

interface ChatRoomProps {
  userId: string;
  userName: string;
  onBack: () => void;
}

export default function ChatRoom({ userId, userName, onBack }: ChatRoomProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: '1',
      message: 'Hey! Are you at the conference?',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      isSent: false,
    },
    {
      id: '2',
      message: "Yes! I'm in the main hall. Where are you?",
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      isSent: true,
      status: 'read' as const,
    },
    {
      id: '3',
      message: "I'm at the coffee stand near the entrance. Want to meet up?",
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      isSent: false,
    },
    {
      id: '4',
      message: 'Sure! Be there in 5 minutes',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      isSent: true,
      status: 'sent' as const,
    },
  ]);

  const handleSend = () => {
    if (message.trim()) {
      const newMessage = {
        id: String(messages.length + 1),
        message: message.trim(),
        timestamp: new Date(),
        isSent: true,
        status: 'sent' as const,
      };
      setMessages([...messages, newMessage]);
      setMessage("");
      console.log('Sent message:', message);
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
        {messages.map(msg => (
          <MessageBubble key={msg.id} {...msg} />
        ))}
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

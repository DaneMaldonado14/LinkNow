import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

interface ChatPreviewProps {
  id: string;
  userName: string;
  userPhoto?: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount?: number;
  isOnline?: boolean;
  onClick?: () => void;
}

export default function ChatPreview({
  id,
  userName,
  userPhoto,
  lastMessage,
  timestamp,
  unreadCount = 0,
  isOnline = false,
  onClick
}: ChatPreviewProps) {
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div
      onClick={onClick}
      data-testid={`chat-preview-${id}`}
      className="flex items-center gap-3 p-4 border-b border-border hover-elevate active-elevate-2 cursor-pointer"
    >
      <div className="relative flex-shrink-0">
        <Avatar className="w-12 h-12">
          <AvatarImage src={userPhoto} alt={userName} />
          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20">
            {initials}
          </AvatarFallback>
        </Avatar>
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-chart-3 rounded-full border-2 border-background" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h4 className="font-semibold text-foreground truncate">{userName}</h4>
          <span className="text-xs text-muted-foreground flex-shrink-0">
            {formatDistanceToNow(timestamp, { addSuffix: true })}
          </span>
        </div>
        <p className={`text-sm line-clamp-1 ${unreadCount > 0 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
          {lastMessage}
        </p>
      </div>

      {unreadCount > 0 && (
        <Badge 
          variant="default" 
          className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center p-0 flex-shrink-0"
          data-testid={`badge-unread-${id}`}
        >
          {unreadCount}
        </Badge>
      )}
    </div>
  );
}

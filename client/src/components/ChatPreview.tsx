import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { Trash2, BellOff, Pin } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface ChatPreviewProps {
  id: string;
  userName: string;
  userPhoto?: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount?: number;
  isOnline?: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
  onClick?: () => void;
  onDelete?: (id: string) => void;
  onToggleMute?: (id: string) => void;
  onTogglePin?: (id: string) => void;
}

export default function ChatPreview({
  id,
  userName,
  userPhoto,
  lastMessage,
  timestamp,
  unreadCount = 0,
  isOnline = false,
  isPinned = false,
  isMuted = false,
  onClick,
  onDelete,
  onToggleMute,
  onTogglePin
}: ChatPreviewProps) {
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [startX, setStartX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    
    // Limit swipe range: right (0 to 150), left (0 to -150)
    const maxSwipe = 150;
    const minSwipe = -150;
    const clampedDiff = Math.max(minSwipe, Math.min(maxSwipe, diff));
    setSwipeOffset(clampedDiff);
  };

  const handleTouchEnd = () => {
    setIsSwiping(false);
    // Snap to position based on threshold
    if (swipeOffset > 60) {
      setSwipeOffset(120); // Show right actions
    } else if (swipeOffset < -60) {
      setSwipeOffset(-120); // Show left actions
    } else {
      setSwipeOffset(0); // Reset to center
    }
  };

  const handleActionClick = (action: () => void, e: React.MouseEvent) => {
    e.stopPropagation();
    action();
    setSwipeOffset(0);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSwipeOffset(0);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative overflow-hidden"
      data-testid={`chat-preview-container-${id}`}
    >
      {/* Left actions (Pin) */}
      <div className="absolute right-0 top-0 bottom-0 flex items-center bg-chart-2 px-4">
        <Button
          size="icon"
          variant="ghost"
          onClick={(e) => handleActionClick(() => onTogglePin?.(id), e)}
          data-testid={`button-pin-${id}`}
          className="text-white hover:bg-chart-2/80"
        >
          <Pin className={`w-5 h-5 ${isPinned ? 'fill-current' : ''}`} />
        </Button>
      </div>

      {/* Right actions (Delete, Mute) */}
      <div className="absolute left-0 top-0 bottom-0 flex items-center bg-destructive px-2 gap-2">
        <Button
          size="icon"
          variant="ghost"
          onClick={(e) => handleActionClick(() => onDelete?.(id), e)}
          data-testid={`button-delete-${id}`}
          className="text-white hover:bg-destructive/80"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={(e) => handleActionClick(() => onToggleMute?.(id), e)}
          data-testid={`button-mute-${id}`}
          className="text-white hover:bg-destructive/80"
        >
          <BellOff className={`w-5 h-5 ${isMuted ? 'fill-current' : ''}`} />
        </Button>
      </div>

      {/* Main content */}
      <div
        onClick={() => swipeOffset === 0 && onClick?.()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid={`chat-preview-${id}`}
        className="flex items-center gap-3 p-4 border-b border-border hover-elevate active-elevate-2 cursor-pointer bg-background transition-transform duration-200"
        style={{ transform: `translateX(${swipeOffset}px)` }}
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
    </div>
  );
}

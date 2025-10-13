import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, MapPin, X, Check, MoreVertical, Flag, Shield, UserMinus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ConnectionCardProps {
  id: string;
  name: string;
  photo?: string;
  bio?: string;
  distance?: number;
  status: 'pending-sent' | 'pending-received' | 'connected';
  isOnline?: boolean;
  onClick?: () => void;
  onMessage?: () => void;
  onAccept?: () => void;
  onDecline?: () => void;
  onReport?: () => void;
  onBlock?: () => void;
  onUnfriend?: () => void;
}

export default function ConnectionCard({
  id,
  name,
  photo,
  bio,
  distance,
  status,
  isOnline = false,
  onClick,
  onMessage,
  onAccept,
  onDecline,
  onReport,
  onBlock,
  onUnfriend
}: ConnectionCardProps) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div
      onClick={onClick}
      data-testid={`card-connection-${id}`}
      className="flex items-center gap-3 p-4 bg-card rounded-xl border border-card-border hover-elevate active-elevate-2 cursor-pointer"
    >
      <div className="relative flex-shrink-0">
        <Avatar className="w-14 h-14">
          <AvatarImage src={photo} alt={name} />
          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20">
            {initials}
          </AvatarFallback>
        </Avatar>
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-4 h-4 bg-chart-3 rounded-full border-2 border-background" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-foreground truncate">{name}</h4>
        {bio && (
          <p className="text-sm text-muted-foreground line-clamp-1">{bio}</p>
        )}
        {distance !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3 text-primary" />
            <span className="text-xs text-primary">{distance}ft away</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        {status === 'connected' && (
          <>
            <Button
              size="icon"
              variant="default"
              onClick={() => {
                onMessage?.();
                console.log(`Message ${name}`);
              }}
              data-testid={`button-message-${id}`}
            >
              <MessageCircle className="w-5 h-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  data-testid={`button-more-${id}`}
                >
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    onUnfriend?.();
                  }}
                  data-testid={`menu-item-unfriend-${id}`}
                >
                  <UserMinus className="w-4 h-4 mr-2" />
                  Unfriend
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    onReport?.();
                  }}
                  data-testid={`menu-item-report-${id}`}
                  className="text-destructive focus:text-destructive"
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Report User
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    onBlock?.();
                  }}
                  data-testid={`menu-item-block-${id}`}
                  className="text-destructive focus:text-destructive"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Block User
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}

        {status === 'pending-received' && (
          <>
            <Button
              size="icon"
              variant="default"
              onClick={() => {
                onAccept?.();
                console.log(`Accepted ${name}`);
              }}
              data-testid={`button-accept-${id}`}
            >
              <Check className="w-5 h-5" />
            </Button>
            <Button
              size="icon"
              variant="destructive"
              onClick={() => {
                onDecline?.();
                console.log(`Declined ${name}`);
              }}
              data-testid={`button-decline-${id}`}
            >
              <X className="w-5 h-5" />
            </Button>
          </>
        )}

        {status === 'pending-sent' && (
          <Badge variant="secondary" className="h-9 px-3">
            Pending
          </Badge>
        )}
      </div>
    </div>
  );
}

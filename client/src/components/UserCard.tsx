import { MapPin, Bookmark } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { formatProximityDistance } from "@/lib/distanceUtils";

interface UserCardProps {
  id: string;
  name: string;
  age: number;
  distance: number;
  photo?: string;
  bio?: string;
  interests?: string[];
  isOnline?: boolean;
  onClick?: () => void;
  layout?: 'vertical' | 'horizontal';
}

export default function UserCard({ 
  id, 
  name, 
  age, 
  distance, 
  photo, 
  bio, 
  interests = [],
  isOnline = false,
  onClick,
  layout = 'vertical'
}: UserCardProps) {
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
    console.log(`${isSaved ? 'Unsaved' : 'Saved'} ${name}`);
  };

  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();

  if (layout === 'horizontal') {
    return (
      <div
        onClick={onClick}
        data-testid={`card-user-${id}`}
        className="relative rounded-xl overflow-hidden bg-card border border-card-border shadow-md hover-elevate active-elevate-2 cursor-pointer group transition-all duration-200 flex"
      >
        {/* Left side - Photo/Avatar */}
        <div className="w-32 h-32 flex-shrink-0 relative">
          {photo ? (
            <img 
              src={photo} 
              alt={name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center">
              <span className="text-3xl font-bold text-foreground/40">{initials}</span>
            </div>
          )}
          {isOnline && (
            <div className="absolute top-2 left-2">
              <div className="w-3 h-3 rounded-full bg-chart-3 border-2 border-card" />
            </div>
          )}
        </div>

        {/* Right side - Info */}
        <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-foreground truncate">
                  {name}, {age}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    <MapPin className="w-3 h-3 mr-1" />
                    {formatProximityDistance(distance)}
                  </Badge>
                  {isOnline && (
                    <Badge variant="secondary" className="bg-chart-3/20 text-chart-3 border-chart-3/30 text-xs">
                      Online
                    </Badge>
                  )}
                </div>
              </div>
              <button
                onClick={handleSave}
                data-testid={`button-save-${id}`}
                className={`p-1.5 rounded-full transition-all hover-elevate active-elevate-2 flex-shrink-0 ${
                  isSaved 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>
            {bio && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{bio}</p>
            )}
          </div>
          {interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {interests.slice(0, 3).map((interest, idx) => {
                const colors = [
                  'bg-primary/10 text-primary border-primary/20',
                  'bg-chart-2/10 text-chart-2 border-chart-2/20',
                  'bg-chart-3/10 text-chart-3 border-chart-3/20',
                ];
                return (
                  <Badge 
                    key={idx} 
                    variant="outline" 
                    className={`text-xs ${colors[idx % colors.length]}`}
                  >
                    {interest}
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Vertical layout (original)
  return (
    <div
      onClick={onClick}
      data-testid={`card-user-${id}`}
      className="relative rounded-2xl overflow-hidden bg-card border border-card-border shadow-lg hover-elevate active-elevate-2 cursor-pointer group transition-opacity duration-200"
    >
      <div className="aspect-[3/4] relative">
        {photo ? (
          <img 
            src={photo} 
            alt={name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center">
            <span className="text-6xl font-bold text-foreground/40">{initials}</span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-200" />
        
        <div className="absolute top-3 right-3">
          <button
            onClick={handleSave}
            data-testid={`button-save-${id}`}
            className={`p-2 rounded-full backdrop-blur-md transition-all shadow-md hover-elevate active-elevate-2 ${
              isSaved 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-background/30 text-white'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-primary/90 text-primary-foreground border-0 backdrop-blur-md shadow-md">
            <MapPin className="w-3 h-3 mr-1" />
            {formatProximityDistance(distance)}
          </Badge>
        </div>

        {isOnline && (
          <div className="absolute top-14 left-3">
            <Badge variant="secondary" className="bg-chart-3/90 text-white border-0 backdrop-blur-md shadow-md">
              Online
            </Badge>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-xl font-bold text-white mb-1 drop-shadow-lg">
            {name}
          </h3>
          {bio && (
            <p className="text-sm text-white/90 line-clamp-2 mb-2">{bio}</p>
          )}
          {interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {interests.slice(0, 3).map((interest, idx) => {
                const colors = [
                  'bg-primary/80 text-white border-primary',
                  'bg-chart-2/80 text-white border-chart-2',
                  'bg-chart-3/80 text-white border-chart-3',
                ];
                return (
                  <Badge 
                    key={idx} 
                    variant="outline" 
                    className={`text-xs ${colors[idx % colors.length]} backdrop-blur-sm font-medium`}
                  >
                    {interest}
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

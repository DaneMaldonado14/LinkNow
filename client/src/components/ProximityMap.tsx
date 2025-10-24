import { useState } from "react";
import { MapPin, Navigation, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { formatProximityDistance } from "@/lib/distanceUtils";

interface NearbyUser {
  id: string;
  name: string;
  photo?: string;
  distance: number;
  latitude: number;
  longitude: number;
}

interface ProximityMapProps {
  currentLocation: { latitude: number; longitude: number };
  nearbyUsers: NearbyUser[];
  onUserClick?: (userId: string) => void;
  onRecenter?: () => void;
}

export default function ProximityMap({
  currentLocation,
  nearbyUsers,
  onUserClick,
  onRecenter
}: ProximityMapProps) {
  const [showDistanceScale, setShowDistanceScale] = useState(true);
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 rounded-2xl overflow-hidden border border-border shadow-lg">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.08),transparent_60%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.12),transparent_60%)]" />
      
      {/* Top info badge */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <Badge className="bg-primary/10 text-primary border-primary/20 backdrop-blur-sm shadow-md">
          <MapPin className="w-3 h-3 mr-1.5" />
          <span className="font-semibold">{nearbyUsers.length}</span>{' '}Nearby User{nearbyUsers.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Recenter button */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button
          size="icon"
          variant="secondary"
          onClick={() => {
            onRecenter?.();
            console.log('Recentered map');
          }}
          data-testid="button-recenter-map"
          className="rounded-full shadow-lg backdrop-blur-sm bg-card/95 hover:bg-card border border-border"
        >
          <Navigation className="w-5 h-5 text-primary" />
        </Button>
      </div>

      {/* Map center area */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {/* Distance rings for visual reference */}
          <div className="absolute" style={{ transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }}>
            <div className="absolute rounded-full border border-primary/10" style={{ width: '100px', height: '100px', transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }} />
            <div className="absolute rounded-full border border-primary/8" style={{ width: '175px', height: '175px', transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }} />
            <div className="absolute rounded-full border border-primary/6" style={{ width: '250px', height: '250px', transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }} />
          </div>
          
          {/* Pulsing glow around center */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-cyan-500/15 to-primary/15 rounded-full blur-2xl animate-pulse opacity-60" 
               style={{ width: '200px', height: '200px', transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }} 
          />
          
          {/* Current location marker */}
          <div 
            className="absolute w-5 h-5 bg-gradient-to-br from-primary to-cyan-500 rounded-full shadow-xl border-2 border-white dark:border-slate-900 z-20"
            style={{ transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }}
            data-testid="marker-current-location"
          >
            <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-50" />
          </div>
          
          {/* "You" label */}
          <div 
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-20"
            style={{ top: '50%', transform: 'translate(-50%, 20px)' }}
          >
            <Badge className="bg-primary text-white text-xs font-semibold shadow-md">
              You
            </Badge>
          </div>

          {(() => {
            return nearbyUsers.map((user, idx) => {
              const angle = (idx / nearbyUsers.length) * 2 * Math.PI;
              
              // Logarithmic scaling for better distance perception
              // Close users (50ft): ~90px, Medium (1mi): ~110px, Far (100mi): ~155px
              const distanceInFeet = user.distance;
              const minRadius = 80;
              const maxRadius = 155;
              
              let radius;
              if (distanceInFeet <= 50) {
                // Very close: 50ft and under stays at min radius
                radius = minRadius;
              } else if (distanceInFeet >= 528000) {
                // Very far: 100+ miles at max radius
                radius = maxRadius;
              } else {
                // Logarithmic scale for everything in between
                // log10(50) = 1.7, log10(528000) = 5.7
                const logMin = Math.log10(50);
                const logMax = Math.log10(528000);
                const logDist = Math.log10(distanceInFeet);
                const normalized = (logDist - logMin) / (logMax - logMin);
                radius = minRadius + normalized * (maxRadius - minRadius);
              }
            
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const animationDelay = `${(idx * 0.2)}s`;

            return (
              <div
                key={user.id}
                className="absolute float-sway"
                style={{
                  transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                  top: '50%',
                  left: '50%',
                  animationDelay
                }}
              >
                <Tooltip delayDuration={200}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => {
                        onUserClick?.(user.id);
                        console.log(`Clicked user ${user.name}`);
                      }}
                      data-testid={`marker-user-${user.id}`}
                      className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-900 shadow-lg bg-card overflow-hidden hover:scale-125 hover:z-30 transition-all duration-200 hover:shadow-2xl hover:border-primary"
                    >
                      {user.photo ? (
                        <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-cyan-500/80 via-primary/80 to-purple-500/80 flex items-center justify-center text-xs font-bold text-white">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="bg-card border-primary/20 shadow-lg">
                    <div className="text-center px-1">
                      <p className="font-semibold text-foreground">{user.name}</p>
                      <p className="text-xs text-primary font-medium">{formatProximityDistance(user.distance)} away</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
            );
          });
        })()}
        </div>
      </div>

      {/* Subtle dot grid pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <svg className="w-full h-full">
          <defs>
            <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="currentColor" className="text-primary/20"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>
      
      {/* Distance scale indicator with dismiss */}
      {showDistanceScale && (
        <div className="absolute bottom-4 left-4 z-10 animate-in fade-in duration-300">
          <div className="bg-card/95 backdrop-blur-sm rounded-md px-2 py-1.5 shadow-md border border-border relative">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setShowDistanceScale(false)}
              className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-card hover:bg-destructive hover:text-destructive-foreground border border-border"
              data-testid="button-dismiss-distance-scale"
            >
              <X className="h-2.5 w-2.5" />
            </Button>
            <div className="text-[10px] font-medium text-muted-foreground mb-1">Distance Scale</div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                <span className="text-[10px] text-foreground">Close</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/20" />
                <span className="text-[10px] text-foreground">Far</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

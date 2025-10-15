import { MapPin, Navigation } from "lucide-react";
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
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-background via-card to-background rounded-2xl overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,217,255,0.1),transparent_50%)]" />
      
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <Badge variant="secondary" className="bg-card/90 backdrop-blur-sm">
          <MapPin className="w-3 h-3 mr-1" />
          {nearbyUsers.length} nearby
        </Badge>
      </div>

      <div className="absolute bottom-4 right-4 z-10">
        <Button
          size="icon"
          variant="secondary"
          onClick={() => {
            onRecenter?.();
            console.log('Recentered map');
          }}
          data-testid="button-recenter-map"
          className="rounded-full shadow-lg backdrop-blur-sm bg-card/90"
        >
          <Navigation className="w-5 h-5" />
        </Button>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" 
               style={{ width: '400px', height: '400px', transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }} 
          />
          
          <div 
            className="absolute w-3 h-3 bg-primary rounded-full shadow-lg"
            style={{ transform: 'translate(-50%, -50%)', top: '50%', left: '50%' }}
            data-testid="marker-current-location"
          >
            <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-75" />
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
                      className="w-10 h-10 rounded-full border-2 border-primary bg-card overflow-hidden hover:scale-110 transition-transform shadow-lg"
                    >
                      {user.photo ? (
                        <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-xs font-bold">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="text-center">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{formatProximityDistance(user.distance)}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
            );
          });
        })()}
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full opacity-10">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
    </div>
  );
}

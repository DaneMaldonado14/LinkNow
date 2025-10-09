import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, MapPin, MessageCircle, UserPlus, UserCheck, Instagram, Linkedin, Twitter } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { useState } from "react";

interface UserProfileProps {
  userId: string;
  onBack: () => void;
  onMessage: () => void;
}

export default function UserProfile({ userId, onBack, onMessage }: UserProfileProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionPending, setConnectionPending] = useState(false);

  const mockUsers: Record<string, any> = {
    '1': {
      name: 'Sarah Johnson',
      age: 28,
      photo: '',
      bio: 'Product designer passionate about creating beautiful and functional experiences. Coffee addict ☕ Always up for networking at tech events!',
      location: 'San Francisco, CA',
      interests: ['Design', 'Coffee', 'Travel', 'Photography', 'Tech Events'],
      connections: 234,
      distance: 125,
      isOnline: true,
      mutualConnections: 12,
      socialLinks: {
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        twitter: 'https://twitter.com'
      }
    },
    '2': {
      name: 'Mike Chen',
      age: 32,
      photo: '',
      bio: 'Tech entrepreneur building the future of social networking. Always looking to connect with innovative minds.',
      location: 'Palo Alto, CA',
      interests: ['Startups', 'AI', 'Music', 'Running', 'Investing'],
      connections: 456,
      distance: 280,
      isOnline: true,
      mutualConnections: 8,
      socialLinks: {
        linkedin: 'https://linkedin.com',
        github: 'https://github.com'
      }
    },
    '3': {
      name: 'Emma Davis',
      age: 26,
      photo: '',
      bio: 'Marketing specialist & content creator. Love meeting new people and sharing ideas!',
      location: 'San Jose, CA',
      interests: ['Marketing', 'Photography', 'Fitness', 'Travel'],
      connections: 189,
      distance: 350,
      isOnline: false,
      mutualConnections: 5,
      socialLinks: {
        instagram: 'https://instagram.com',
        twitter: 'https://twitter.com'
      }
    },
    '4': {
      name: 'John Smith',
      age: 30,
      photo: '',
      bio: 'Software engineer at a startup. Building cool things with React and Node.js.',
      location: 'San Francisco, CA',
      interests: ['Coding', 'Gaming', 'Hiking', 'Coffee'],
      connections: 312,
      distance: 180,
      isOnline: true,
      mutualConnections: 15
    },
    '5': {
      name: 'Lisa Martinez',
      age: 29,
      photo: '',
      bio: 'Data scientist exploring ML & AI. Passionate about using technology to solve real problems.',
      location: 'Mountain View, CA',
      interests: ['AI', 'Data', 'Running', 'Reading'],
      connections: 278,
      distance: 420,
      isOnline: false,
      mutualConnections: 6
    },
    '6': {
      name: 'Alex Kim',
      age: 27,
      photo: '',
      bio: 'UX researcher making products people love. Let\'s chat about design!',
      location: 'San Francisco, CA',
      interests: ['UX', 'Research', 'Books', 'Art'],
      connections: 156,
      distance: 310,
      isOnline: true,
      mutualConnections: 9
    }
  };

  const user = mockUsers[userId] || mockUsers['1'];
  const initials = user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase();

  const handleConnect = () => {
    if (!isConnected && !connectionPending) {
      setConnectionPending(true);
      console.log('Connection request sent to', user.name);
    }
  };

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-primary via-chart-2 to-primary relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20" />
        </div>

        <div className="absolute top-4 left-4 z-10">
          <Button
            size="icon"
            variant="secondary"
            onClick={onBack}
            data-testid="button-back-profile"
            className="backdrop-blur-sm bg-background/80"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>

        <div className="px-4 pb-4">
          <div className="flex items-end justify-between -mt-16 mb-4">
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                <AvatarImage src={user.photo} alt={user.name} />
                <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-primary/20 to-chart-2/20">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {user.isOnline && (
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-chart-3 rounded-full border-4 border-background" />
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {user.name}, {user.age}
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" />
                {user.location}
              </p>
              <p className="text-sm text-primary flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" />
                {user.distance}ft away
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={onMessage}
                data-testid="button-message-user"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Message
              </Button>
              <Button
                variant={isConnected ? "secondary" : connectionPending ? "secondary" : "default"}
                className="flex-1"
                onClick={handleConnect}
                disabled={isConnected || connectionPending}
                data-testid="button-connect-user"
              >
                {isConnected ? (
                  <>
                    <UserCheck className="w-5 h-5 mr-2" />
                    Connected
                  </>
                ) : connectionPending ? (
                  <>Pending</>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 mr-2" />
                    Connect
                  </>
                )}
              </Button>
            </div>

            <p className="text-sm text-foreground leading-relaxed">{user.bio}</p>

            <div className="flex items-center gap-4">
              <div>
                <p className="text-lg font-bold text-foreground">{user.connections}</p>
                <p className="text-xs text-muted-foreground">Connections</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{user.mutualConnections}</p>
                <p className="text-xs text-muted-foreground">Mutual</p>
              </div>
            </div>

            {user.interests && user.interests.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest: string, idx: number) => (
                    <Badge 
                      key={idx} 
                      variant="secondary"
                      className="bg-primary/10 text-primary border-primary/20"
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {user.socialLinks && Object.keys(user.socialLinks).length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Social Links</h3>
                <div className="flex gap-3">
                  {user.socialLinks.instagram && (
                    <a
                      href={user.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-instagram"
                    >
                      <Instagram className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {user.socialLinks.linkedin && (
                    <a
                      href={user.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-linkedin"
                    >
                      <Linkedin className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {user.socialLinks.twitter && (
                    <a
                      href={user.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-twitter"
                    >
                      <Twitter className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {user.socialLinks.github && (
                    <a
                      href={user.socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-github"
                    >
                      <SiGithub className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, MapPin, MessageCircle, UserPlus, UserCheck, Instagram, Linkedin, Twitter, GraduationCap, ShieldCheck } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { UserWithProfile, Connection } from "@shared/schema";

interface UserProfileProps {
  userId: string;
  onBack: () => void;
  onMessage: () => void;
}

export default function UserProfile({ userId, onBack, onMessage }: UserProfileProps) {
  const { toast } = useToast();

  const { data: userProfile, isLoading } = useQuery<UserWithProfile>({
    queryKey: ["/api/profile", userId],
  });

  const { data: existingConnection } = useQuery<Connection | null>({
    queryKey: ["/api/connections/check", userId],
    queryFn: async () => {
      const accepted = await fetch(`/api/connections`, { credentials: "include" }).then(r => r.json());
      const pendingReceived = await fetch(`/api/connections/pending-received`, { credentials: "include" }).then(r => r.json());
      const pendingSent = await fetch(`/api/connections/pending-sent`, { credentials: "include" }).then(r => r.json());
      
      const allConnections = [...accepted, ...pendingReceived, ...pendingSent];
      return allConnections.find((conn: any) => 
        conn.user?.id === userId || conn.requesterId === userId || conn.receiverId === userId
      ) || null;
    },
  });

  const sendConnectionMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/connections", { receiverId: userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/check", userId] });
      toast({
        title: "Success",
        description: "Connection request sent",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send connection request",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !userProfile) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  const profile = userProfile.profile;
  if (!profile) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const initials = profile.name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
  
  const isConnected = existingConnection?.status === 'accepted';
  const connectionPending = existingConnection?.status === 'pending';

  const handleConnect = () => {
    if (!isConnected && !connectionPending) {
      sendConnectionMutation.mutate();
    }
  };

  const socialLinks = {
    instagram: profile.instagramUrl,
    linkedin: profile.linkedinUrl,
    twitter: profile.twitterUrl,
    github: profile.githubUrl,
  };

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient relative overflow-hidden">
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
                <AvatarImage src={profile.photo || undefined} alt={profile.name} />
                <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-primary/20 to-chart-2/20 animate-gradient">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {userProfile.isOnline && (
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-chart-3 rounded-full border-4 border-background" />
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {profile.name}, {profile.age}
                {profile.isStudentVerified && (
                  <Badge variant="secondary" className="text-xs flex items-center gap-1 bg-chart-3/20 text-chart-3 border-chart-3/30">
                    <GraduationCap className="w-3 h-3" />
                    Student
                    <ShieldCheck className="w-3 h-3" />
                  </Badge>
                )}
              </h1>
              {profile.isStudentVerified && profile.schoolName && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <GraduationCap className="w-4 h-4" />
                  {profile.schoolName}
                </p>
              )}
              {userProfile.distance !== undefined && (
                <p className="text-sm text-primary flex items-center gap-1 mt-1">
                  <MapPin className="w-4 h-4" />
                  {userProfile.distance}ft away
                </p>
              )}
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
                disabled={isConnected || connectionPending || sendConnectionMutation.isPending}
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

            <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>

            <div className="flex items-center gap-4">
              {userProfile.mutualConnections !== undefined && userProfile.mutualConnections > 0 && (
                <div>
                  <p className="text-lg font-bold text-foreground">{userProfile.mutualConnections}</p>
                  <p className="text-xs text-muted-foreground">mutual {userProfile.mutualConnections === 1 ? 'friend' : 'friends'}</p>
                </div>
              )}
            </div>

            {profile.photos && profile.photos.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Photos</h3>
                <div className="grid grid-cols-3 gap-3">
                  {profile.photos.map((photoPath: string, index: number) => (
                    <div key={index} className="relative aspect-square">
                      <img
                        src={photoPath}
                        alt={`Photo ${index + 1}`}
                        className="w-full h-full object-cover rounded-md border-2 border-border"
                        data-testid={`user-photo-${index}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {profile.interests && profile.interests.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest: string, idx: number) => (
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

            {(socialLinks.instagram || socialLinks.linkedin || socialLinks.twitter || socialLinks.github) && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Social Links</h3>
                <div className="flex gap-3">
                  {socialLinks.instagram && (
                    <a
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-instagram"
                    >
                      <Instagram className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {socialLinks.linkedin && (
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-linkedin"
                    >
                      <Linkedin className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {socialLinks.twitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-full bg-secondary hover-elevate active-elevate-2"
                      data-testid="link-user-twitter"
                    >
                      <Twitter className="w-5 h-5 text-foreground" />
                    </a>
                  )}
                  {socialLinks.github && (
                    <a
                      href={socialLinks.github}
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

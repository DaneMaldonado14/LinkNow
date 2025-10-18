import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Bookmark, UserMinus } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import UserPopup from "@/components/UserPopup";
import type { UserWithProfile } from "@shared/schema";

interface SavedProfilesProps {
  onBack: () => void;
  onUserClick?: (userId: string, userName: string) => void;
}

export default function SavedProfiles({ onBack, onUserClick }: SavedProfilesProps) {
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(null);

  const { data: savedProfiles = [], isLoading } = useQuery<UserWithProfile[]>({
    queryKey: ["/api/saved-profiles"],
  });

  const unsaveProfileMutation = useMutation({
    mutationFn: async (savedUserId: string) => {
      await apiRequest("DELETE", `/api/saved-profiles/${savedUserId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-profiles"] });
      toast({
        title: "Profile Removed",
        description: "Profile has been removed from saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove profile",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="h-screen overflow-y-auto bg-background pb-20">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-saved-profiles"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6" />
            Saved Profiles
          </h1>
        </div>
      </div>

      <div className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 bg-muted rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded w-1/3 mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : savedProfiles.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <Bookmark className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-semibold text-foreground mb-1">No Saved Profiles</h3>
            <p className="text-sm text-muted-foreground">
              Profiles you save will appear here for easy access
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {savedProfiles.map((user) => (
              <Card
                key={user.id}
                className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
                data-testid={`saved-profile-${user.id}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    onClick={() => setSelectedUser(user)}
                    className="flex-1 flex items-center gap-3"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center overflow-hidden">
                        {user.profile?.photo ? (
                          <img
                            src={user.profile.photo}
                            alt={user.profile?.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl font-bold text-primary">
                            {user.profile?.name?.[0]?.toUpperCase() || "?"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {user.profile?.name || "Unknown"}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        @{user.profile?.username || "unknown"}
                      </p>
                      {user.profile?.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                          {user.profile.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      unsaveProfileMutation.mutate(user.id);
                    }}
                    disabled={unsaveProfileMutation.isPending}
                    data-testid={`button-unsave-${user.id}`}
                    className="flex-shrink-0"
                  >
                    <UserMinus className="w-5 h-5" />
                  </Button>
                </div>

                {user.profile?.interests && user.profile.interests.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {user.profile.interests.slice(0, 3).map((interest, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-primary/10 to-chart-2/10 text-foreground border border-primary/20"
                      >
                        {interest}
                      </span>
                    ))}
                    {user.profile.interests.length > 3 && (
                      <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                        +{user.profile.interests.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* User Popup Modal */}
      {selectedUser && (
        <UserPopup
          isOpen={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          user={{
            id: selectedUser.id,
            name: selectedUser.profile?.name || '',
            age: selectedUser.profile?.age || 0,
            bio: selectedUser.profile?.bio || '',
            interests: selectedUser.profile?.interests || [],
            photo: selectedUser.profile?.photo || '',
            distance: selectedUser.distance,
            mutualConnections: selectedUser.mutualConnections,
            engagementScore: selectedUser.profile?.engagementScore,
          }}
          onMessage={() => {
            if (selectedUser.profile) {
              onUserClick?.(selectedUser.id, selectedUser.profile.name);
            }
            setSelectedUser(null);
          }}
          onAddFriend={() => {
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
}

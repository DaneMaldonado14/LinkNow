import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Shield, UserCheck } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserWithProfile } from "@shared/schema";

interface BlockedUsersProps {
  onBack: () => void;
}

export default function BlockedUsers({ onBack }: BlockedUsersProps) {
  const { toast } = useToast();

  const { data: blockedUsers = [], isLoading } = useQuery<UserWithProfile[]>({
    queryKey: ["/api/blocked-users"],
  });

  const unblockUserMutation = useMutation({
    mutationFn: async (blockedUserId: string) => {
      await apiRequest("DELETE", `/api/blocked-users/${blockedUserId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-users"] });
      toast({
        title: "User Unblocked",
        description: "User has been unblocked successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unblock user",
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
            data-testid="button-back-blocked-users"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Blocked Users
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
        ) : blockedUsers.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <Shield className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-semibold text-foreground mb-1">No Blocked Users</h3>
            <p className="text-sm text-muted-foreground">
              Users you block will appear here
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {blockedUsers.map((user) => (
              <Card
                key={user.id}
                className="p-4 transition-all"
                data-testid={`blocked-user-${user.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center overflow-hidden">
                      {user.profile?.photo ? (
                        <img
                          src={user.profile.photo}
                          alt={user.profile?.name}
                          className="w-full h-full object-cover opacity-50"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-primary opacity-50">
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
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => unblockUserMutation.mutate(user.id)}
                    disabled={unblockUserMutation.isPending}
                    data-testid={`button-unblock-${user.id}`}
                    className="flex-shrink-0"
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    Unblock
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

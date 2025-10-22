import { useState } from "react";
import { X, MessageCircle, UserPlus, Bookmark, MoreVertical, Shield, Flag, UserMinus, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import StudentVerificationDialog from "@/components/StudentVerificationDialog";
import ReportDialog from "@/components/ReportDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { formatProximityDistance } from "@/lib/distanceUtils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getEngagementLevel } from "@/lib/engagementLevels";

interface UserPopupProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string;
    age: number;
    bio: string;
    interests: string[];
    photo?: string;
    distance?: number;
    mutualConnections?: number;
    engagementScore?: number;
    isStudentVerified?: boolean;
    schoolName?: string;
  };
  onMessage: () => void;
  onAddFriend: () => void;
}

export default function UserPopup({ isOpen, onClose, user, onMessage, onAddFriend }: UserPopupProps) {
  const { toast } = useToast();
  const [showUnfriendConfirm, setShowUnfriendConfirm] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showStudentDialog, setShowStudentDialog] = useState(false);

  // Check if profile is saved
  const { data: isSavedData } = useQuery<{ isSaved: boolean }>({
    queryKey: [`/api/saved-profiles/check/${user.id}`],
    enabled: isOpen,
  });

  // Check if user is blocked
  const { data: isBlockedData } = useQuery<{ isBlocked: boolean }>({
    queryKey: [`/api/blocked-users/check/${user.id}`],
    enabled: isOpen,
  });

  // Check connection status
  const { data: connectionData } = useQuery<{ hasConnection: boolean; status: string | null; isRequester: boolean }>({
    queryKey: [`/api/connections/check/${user.id}`],
    enabled: isOpen,
  });

  const isSaved = isSavedData?.isSaved || false;
  const isBlocked = isBlockedData?.isBlocked || false;
  const hasConnection = connectionData?.hasConnection || false;

  // Save/unsave profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (isSaved) {
        await apiRequest("DELETE", `/api/saved-profiles/${user.id}`, {});
      } else {
        await apiRequest("POST", `/api/saved-profiles/${user.id}`, {});
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/saved-profiles/check/${user.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-profiles"] });
      toast({
        title: isSaved ? "Profile Unsaved" : "Profile Saved",
        description: isSaved ? "Profile removed from saved" : "Profile saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update saved status",
        variant: "destructive",
      });
    },
  });

  // Block user mutation
  const blockUserMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/blocked-users/${user.id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/blocked-users/check/${user.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      toast({
        title: "User Blocked",
        description: "User has been blocked successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to block user",
        variant: "destructive",
      });
    },
  });

  // Unfriend mutation
  const unfriendMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/connections/${user.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${user.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nearby"] });
      toast({
        title: "Connection Removed",
        description: `You are no longer connected with ${user.name}.`,
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove connection",
        variant: "destructive",
      });
    },
  });

  if (!isOpen) return null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            data-testid="popup-backdrop"
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 top-[10vh] max-w-sm max-h-[65vh] mx-auto bg-gradient-to-br from-card/95 to-card/90 animate-gradient backdrop-blur-xl rounded-3xl shadow-2xl border border-card-border z-50 overflow-y-auto"
            data-testid="user-popup"
          >
            {/* Header Actions */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => saveProfileMutation.mutate()}
                disabled={saveProfileMutation.isPending}
                data-testid={isSaved ? "button-unsave-profile" : "button-save-profile"}
                className={`bg-background/80 backdrop-blur hover:bg-background/90 ${isSaved ? "text-primary" : ""}`}
              >
                <Bookmark className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
              </Button>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      data-testid="button-more"
                      className="bg-background/80 backdrop-blur hover:bg-background/90"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {hasConnection && connectionData?.status === 'accepted' && (
                      <DropdownMenuItem
                        onClick={() => setShowUnfriendConfirm(true)}
                        disabled={unfriendMutation.isPending}
                        data-testid="menu-item-unfriend"
                      >
                        <UserMinus className="w-4 h-4 mr-2" />
                        Unfriend
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => setShowReportDialog(true)}
                      data-testid="menu-item-report-user"
                      className="text-destructive focus:text-destructive"
                    >
                      <Flag className="w-4 h-4 mr-2" />
                      Report User
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => blockUserMutation.mutate()}
                      disabled={blockUserMutation.isPending || isBlocked}
                      data-testid="menu-item-block-user"
                      className="text-destructive focus:text-destructive"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      {isBlocked ? "Already Blocked" : "Block User"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  data-testid="button-close"
                  className="bg-background/80 backdrop-blur hover:bg-background/90"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Profile Section */}
            <div className="relative pt-6 pb-4">
              {/* Avatar with online indicator */}
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                    <AvatarImage src={user.photo} />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary/20 to-chart-2/20 animate-gradient">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-background rounded-full" />
                </div>
              </div>

              {/* Name and Age */}
              <div className="text-center px-6">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-bold text-foreground">{user.name}</h2>
                  {user.isStudentVerified && (
                    <button
                      onClick={() => setShowStudentDialog(true)}
                      className="focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg"
                      aria-label="View student verification details"
                      data-testid="badge-student-verified-popup"
                    >
                      <Badge 
                        variant="secondary" 
                        className="text-xs flex items-center gap-1 bg-chart-3/20 text-chart-3 border-chart-3/30 cursor-pointer hover-elevate active-elevate-2"
                      >
                        <GraduationCap className="w-3 h-3" />
                        Student
                        <ShieldCheck className="w-3 h-3" />
                      </Badge>
                    </button>
                  )}
                  <span className="text-xl text-muted-foreground">✓</span>
                  <span className="text-xl">👑</span>
                </div>
                <p className="text-muted-foreground mt-1">@{user.name.toLowerCase().replace(' ', '_')}</p>
                {user.isStudentVerified && user.schoolName && (
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <GraduationCap className="w-4 h-4" />
                    {user.schoolName}
                  </p>
                )}
                
                {/* Engagement Level Badge */}
                {user.engagementScore !== undefined && (() => {
                  const level = getEngagementLevel(user.engagementScore);
                  return (
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <span className="text-lg">{level.icon}</span>
                      <span className={`text-sm font-semibold bg-gradient-to-r ${level.color} bg-clip-text text-transparent`}>
                        {level.name}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">
                        Lvl {level.level}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-center gap-8 mt-4 px-6">
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">{user.age}</p>
                  <p className="text-xs text-muted-foreground">years old</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-primary">{formatProximityDistance(user.distance || 0)}</p>
                  <p className="text-xs text-muted-foreground">Away</p>
                </div>
                {user.mutualConnections !== undefined && user.mutualConnections > 0 && (
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">{user.mutualConnections}</p>
                    <p className="text-xs text-muted-foreground">mutual {user.mutualConnections === 1 ? 'friend' : 'friends'}</p>
                  </div>
                )}
              </div>

              {/* Member Since */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <div className="flex items-center gap-1 text-xs text-muted-foreground bg-background/50 px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                  <span>Member since Jan 2024</span>
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="bg-black/20 px-6 py-6 space-y-4">
              {/* Interests */}
              {user.interests && user.interests.length > 0 && (
                <div>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.slice(0, 2).map((interest, idx) => (
                      <Badge
                        key={idx}
                        className="bg-primary text-primary-foreground px-3 py-1"
                        data-testid={`badge-interest-${idx}`}
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* About */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">About</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {user.bio || "No bio available"}
                </p>
              </div>

              {/* Interests Section */}
              {user.interests && user.interests.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.map((interest, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        className="bg-primary/10 text-primary border-primary/20"
                        data-testid={`interest-badge-${idx}`}
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 p-6">
              <Button
                className={`${hasConnection ? 'flex-1' : 'flex-1'} rounded-full bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white font-semibold py-6`}
                onClick={onMessage}
                data-testid="button-message"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Message
              </Button>
              {!hasConnection && (
                <Button
                  variant="outline"
                  className="flex-1 rounded-full border-2 font-semibold py-6"
                  onClick={onAddFriend}
                  data-testid="button-add-friend"
                >
                  <UserPlus className="w-5 h-5 mr-2" />
                  Add Friend
                </Button>
              )}
            </div>
          </motion.div>
        </>
        )}
      </AnimatePresence>

      {/* Unfriend Confirmation Dialog */}
      <AlertDialog open={showUnfriendConfirm} onOpenChange={setShowUnfriendConfirm}>
        <AlertDialogContent className="bg-card border-card-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Connection?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unfriend {user.name}? You'll need to send a new connection request to reconnect.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-unfriend">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                unfriendMutation.mutate();
                setShowUnfriendConfirm(false);
                onClose();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-unfriend"
            >
              Unfriend
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Report User Dialog */}
      <ReportDialog
        userId={user.id}
        userName={user.name}
        open={showReportDialog}
        onOpenChange={setShowReportDialog}
      />

      <StudentVerificationDialog
        open={showStudentDialog}
        onOpenChange={setShowStudentDialog}
        schoolName={user.schoolName}
      />
    </>
  );
}

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Plus, X, ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ALL_INTERESTS } from "@/components/FilterDialog";

interface EditProfileProps {
  onBack: () => void;
}

export default function EditProfile({ onBack }: EditProfileProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: profile } = useQuery({
    queryKey: ["/api/profile"],
  });

  const [username, setUsername] = useState("");
  const [originalUsername, setOriginalUsername] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [showUsernameConfirm, setShowUsernameConfirm] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [occupation, setOccupation] = useState("");
  const [education, setEducation] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photosUploading, setPhotosUploading] = useState(false);
  const additionalPhotosInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      const currentUsername = (profile as any).username || "";
      setUsername(currentUsername);
      setOriginalUsername(currentUsername);
      setName((profile as any).name || "");
      setBio((profile as any).bio || "");
      setOccupation((profile as any).occupation || "");
      setEducation((profile as any).education || "");
      setCompany((profile as any).company || "");
      setLocation((profile as any).location || "");
      setInterests((profile as any).interests || []);
      setInstagramUrl((profile as any).instagramUrl || "");
      setLinkedinUrl((profile as any).linkedinUrl || "");
      setTwitterUrl((profile as any).twitterUrl || "");
      setGithubUrl((profile as any).githubUrl || "");
      setTiktokUrl((profile as any).tiktokUrl || "");
      setYoutubeUrl((profile as any).youtubeUrl || "");
      setFacebookUrl((profile as any).facebookUrl || "");
      setPhoto((profile as any).photo || "");
      setPhotos((profile as any).photos || []);
    }
  }, [profile]);

  const handleAdditionalPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (photos.length >= 6) {
      toast({
        title: "Maximum Photos Reached",
        description: "You can only upload up to 6 additional photos",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image under 5MB",
        variant: "destructive",
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    setPhotosUploading(true);

    try {
      // Get presigned upload URL
      const urlResponse = await apiRequest("POST", "/api/objects/upload");
      const { uploadURL } = await urlResponse.json();

      // Upload file directly to object storage
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      // Add photo to profile
      const addPhotoResponse = await apiRequest("POST", "/api/profile/photos", {
        photoURL: uploadURL.split('?')[0],
      });
      const { profile: updatedProfile } = await addPhotoResponse.json();
      
      setPhotos(updatedProfile.photos || []);
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      
      toast({
        title: "Photo Added",
        description: "Your photo has been uploaded successfully",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload photo",
        variant: "destructive",
      });
    } finally {
      setPhotosUploading(false);
      if (additionalPhotosInputRef.current) {
        additionalPhotosInputRef.current.value = '';
      }
    }
  };

  const handleDeletePhoto = async (photoPath: string) => {
    try {
      const encodedPath = encodeURIComponent(photoPath.substring(1));
      const deleteResponse = await apiRequest("DELETE", `/api/profile/photos/${encodedPath}`);
      const { profile: updatedProfile } = await deleteResponse.json();
      
      setPhotos(updatedProfile.photos || []);
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      
      toast({
        title: "Photo Deleted",
        description: "Your photo has been removed",
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : "Failed to delete photo",
        variant: "destructive",
      });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select an image under 5MB",
        variant: "destructive",
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    setPhotoUploading(true);

    try {
      // Get presigned upload URL and serving path
      const urlResponse = await apiRequest("POST", "/api/upload/photo");
      const { url: uploadURL, path: servingPath } = await urlResponse.json();

      // Upload file directly to object storage
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      // Use the serving path returned from the backend
      setPhoto(servingPath);
      
      // Auto-save the profile with the new photo
      const saveResponse = await apiRequest("PATCH", "/api/profile", { photo: servingPath });
      await saveResponse.json();
      
      // Invalidate queries to refresh profile data
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      toast({
        title: "Photo Saved",
        description: "Your profile photo has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPhotoUploading(false);
    }
  };

  // Username availability check with debouncing
  useEffect(() => {
    const checkUsernameAvailability = async () => {
      if (username === originalUsername) {
        setUsernameAvailable(null);
        return;
      }

      if (!username || username.length < 3) {
        setUsernameAvailable(null);
        return;
      }

      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setUsernameAvailable(false);
        return;
      }

      setCheckingUsername(true);
      try {
        const res = await fetch(`/api/profile/username-available?username=${encodeURIComponent(username)}`, {
          credentials: 'include'
        });
        const data = await res.json();
        setUsernameAvailable(data.available);
      } catch (error) {
        console.error('Error checking username:', error);
        setUsernameAvailable(null);
      } finally {
        setCheckingUsername(false);
      }
    };

    const timeoutId = setTimeout(checkUsernameAvailability, 500);
    return () => clearTimeout(timeoutId);
  }, [username, originalUsername]);

  const updateUsernameMutation = useMutation({
    mutationFn: async (newUsername: string) => {
      const res = await apiRequest("PATCH", "/api/profile/username", { username: newUsername });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setOriginalUsername(username);
      setShowUsernameConfirm(false);
      toast({
        title: "Username Updated",
        description: "Your username has been changed successfully. You can change it again in 14 days.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update username",
        variant: "destructive",
      });
    },
  });

  const handleUsernameChange = () => {
    if (username !== originalUsername && usernameAvailable) {
      setShowUsernameConfirm(true);
    }
  };

  const confirmUsernameChange = () => {
    updateUsernameMutation.mutate(username);
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: any) => {
      const res = await apiRequest("PATCH", "/api/profile", profileData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Profile Updated",
        description: "Your changes have been saved successfully.",
      });
      onBack();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const [showAllInterests, setShowAllInterests] = useState(false);

  const addInterest = () => {
    if (currentInterest.trim() && !interests.includes(currentInterest.trim()) && interests.length < 10) {
      setInterests([...interests, currentInterest.trim()]);
      setCurrentInterest("");
    }
  };

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else if (interests.length < 10) {
      setInterests([...interests, interest]);
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest));
  };

  const handleSubmit = () => {
    if (!name || !bio) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    updateProfileMutation.mutate({
      name,
      bio,
      occupation: occupation || undefined,
      education: education || undefined,
      company: company || undefined,
      location: location || undefined,
      interests,
      instagramUrl: instagramUrl || undefined,
      linkedinUrl: linkedinUrl || undefined,
      twitterUrl: twitterUrl || undefined,
      githubUrl: githubUrl || undefined,
      tiktokUrl: tiktokUrl || undefined,
      youtubeUrl: youtubeUrl || undefined,
      facebookUrl: facebookUrl || undefined,
      photo: photo || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background overflow-y-auto pb-24">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-edit-profile"
            className="text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-2xl font-bold text-white text-center mr-10">
            Edit Profile
          </h1>
        </div>
      </div>

      <div className="max-w-md mx-auto p-6 space-y-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-primary/20">
              <AvatarImage src={photo || (profile as any)?.photo} />
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-chart-2/20 animate-gradient text-2xl">
                {name.charAt(0) || (user as any)?.email?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
              data-testid="input-photo-upload"
            />
            <button
              onClick={() => photoInputRef.current?.click()}
              data-testid="button-change-photo"
              disabled={photoUploading}
              className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover-elevate active-elevate-2 shadow-lg disabled:opacity-50"
            >
              {photoUploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            {photoUploading ? "Uploading..." : "Change profile photo"}
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-foreground font-semibold">Additional Photos ({photos.length}/6)</Label>
            <p className="text-sm text-muted-foreground">
              Add photos from your camera roll to showcase more about yourself
            </p>
            
            <div className="grid grid-cols-3 gap-3">
              {photos.map((photoPath, index) => (
                <div key={index} className="relative aspect-square group">
                  <img
                    src={photoPath}
                    alt={`Additional photo ${index + 1}`}
                    className="w-full h-full object-cover rounded-md border-2 border-border"
                  />
                  <button
                    onClick={() => handleDeletePhoto(photoPath)}
                    data-testid={`button-delete-photo-${index}`}
                    className="absolute top-1 right-1 p-1.5 bg-destructive/90 text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover-elevate active-elevate-2"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              {photos.length < 6 && (
                <button
                  onClick={() => additionalPhotosInputRef.current?.click()}
                  disabled={photosUploading}
                  data-testid="button-add-photo"
                  className="aspect-square border-2 border-dashed border-border rounded-md flex flex-col items-center justify-center gap-2 hover-elevate active-elevate-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {photosUploading ? (
                    <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-8 h-8 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Add Photo</span>
                    </>
                  )}
                </button>
              )}
            </div>
            
            <input
              ref={additionalPhotosInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAdditionalPhotoUpload}
              data-testid="input-additional-photo-upload"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-username" className="text-foreground">Username</Label>
              {username !== originalUsername && usernameAvailable && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleUsernameChange}
                  disabled={updateUsernameMutation.isPending}
                  data-testid="button-change-username"
                >
                  {updateUsernameMutation.isPending ? "Updating..." : "Change"}
                </Button>
              )}
            </div>
            <Input
              id="edit-username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="Choose a username"
              data-testid="input-edit-username"
              className="bg-card border-card-border"
            />
            {username !== originalUsername && (
              <div className="text-xs">
                {checkingUsername ? (
                  <p className="text-muted-foreground">Checking availability...</p>
                ) : usernameAvailable === true ? (
                  <p className="text-green-500">✓ Username is available</p>
                ) : usernameAvailable === false ? (
                  <p className="text-destructive">✗ Username is already taken or invalid</p>
                ) : null}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {(profile as any)?.lastUsernameChange && (
                (() => {
                  const lastChange = new Date((profile as any).lastUsernameChange);
                  const nextChangeDate = new Date(lastChange);
                  nextChangeDate.setDate(nextChangeDate.getDate() + 14);
                  const now = new Date();
                  
                  if (now < nextChangeDate) {
                    const daysRemaining = Math.ceil((nextChangeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    return `You can change your username again in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}`;
                  }
                  return null;
                })()
              )}
            </p>
          </div>

          <Dialog open={showUsernameConfirm} onOpenChange={setShowUsernameConfirm}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Change Username?</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to change your username from <strong>@{originalUsername}</strong> to <strong>@{username}</strong>?
                </p>
                <p className="text-sm text-muted-foreground">
                  You'll only be able to change it again after 14 days.
                </p>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setShowUsernameConfirm(false)}
                    data-testid="button-cancel-username-change"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmUsernameChange}
                    disabled={updateUsernameMutation.isPending}
                    data-testid="button-confirm-username-change"
                  >
                    {updateUsernameMutation.isPending ? "Changing..." : "Confirm"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <div className="space-y-2">
            <Label htmlFor="edit-name" className="text-foreground">Full Name</Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              data-testid="input-edit-name"
              className="bg-card border-card-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-bio" className="text-foreground">Bio</Label>
            <Textarea
              id="edit-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              data-testid="input-edit-bio"
              className="bg-card border-card-border resize-none min-h-[100px]"
            />
          </div>

          <div className="border-t border-card-border pt-4 space-y-3">
            <Label className="text-foreground">Professional Info (Optional)</Label>
            
            <Input
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Occupation (e.g., Software Engineer)"
              data-testid="input-occupation"
              className="bg-card border-card-border"
            />
            
            <Input
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Education (e.g., BS in Computer Science)"
              data-testid="input-education"
              className="bg-card border-card-border"
            />
            
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company (e.g., Google)"
              data-testid="input-company"
              className="bg-card border-card-border"
            />
            
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where are you from? (e.g., San Francisco, CA)"
              data-testid="input-location"
              className="bg-card border-card-border"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-foreground">Interests (Max 10)</Label>
              <Dialog open={showAllInterests} onOpenChange={setShowAllInterests}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-view-all-interests">
                    View All
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm max-h-[70vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Select Interests (Max 10)</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <div className="flex flex-wrap gap-2">
                      {ALL_INTERESTS.map((interest) => {
                        const isSelected = interests.includes(interest);
                        return (
                          <Badge
                            key={interest}
                            variant={isSelected ? "default" : "outline"}
                            className={`cursor-pointer hover-elevate ${
                              isSelected 
                                ? "bg-primary text-primary-foreground" 
                                : "hover:bg-primary/10"
                            }`}
                            onClick={() => toggleInterest(interest)}
                            data-testid={`interest-option-${interest}`}
                          >
                            {interest}
                            {isSelected && <X className="w-3 h-3 ml-1" />}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex gap-2">
              <Input
                value={currentInterest}
                onChange={(e) => setCurrentInterest(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                placeholder="Add interest..."
                data-testid="input-edit-interest"
                className="bg-card border-card-border flex-1"
              />
              <Button
                onClick={addInterest}
                data-testid="button-add-interest"
                disabled={interests.length >= 10}
                size="icon"
                variant="secondary"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {interests.map((interest, idx) => (
                <Badge
                  key={idx}
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20 pl-3 pr-1 py-1"
                  data-testid={`badge-interest-${idx}`}
                >
                  {interest}
                  <button
                    onClick={() => removeInterest(interest)}
                    className="ml-1 hover:bg-primary/20 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="border-t border-card-border pt-4 space-y-3">
            <Label className="text-foreground">Social Links (Optional)</Label>
            
            <Input
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="Instagram URL"
              data-testid="input-instagram"
              className="bg-card border-card-border"
            />
            
            <Input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="LinkedIn URL"
              data-testid="input-linkedin"
              className="bg-card border-card-border"
            />
            
            <Input
              value={twitterUrl}
              onChange={(e) => setTwitterUrl(e.target.value)}
              placeholder="Twitter/X URL"
              data-testid="input-twitter"
              className="bg-card border-card-border"
            />
            
            <Input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub URL"
              data-testid="input-github"
              className="bg-card border-card-border"
            />

            <Input
              value={tiktokUrl}
              onChange={(e) => setTiktokUrl(e.target.value)}
              placeholder="TikTok URL"
              data-testid="input-tiktok"
              className="bg-card border-card-border"
            />

            <Input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="YouTube URL"
              data-testid="input-youtube"
              className="bg-card border-card-border"
            />

            <Input
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              placeholder="Facebook URL"
              data-testid="input-facebook"
              className="bg-card border-card-border"
            />
          </div>
        </div>

        <div className="sticky bottom-6 pt-4">
          <Button
            onClick={handleSubmit}
            disabled={updateProfileMutation.isPending}
            className="w-full bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white font-semibold"
            data-testid="button-save-profile"
          >
            {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}

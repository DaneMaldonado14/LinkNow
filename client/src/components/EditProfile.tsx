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
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [galleryPhotoUploading, setGalleryPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const galleryPhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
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

  const handleGalleryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (photos.length >= 5) {
      toast({
        title: "Maximum Photos Reached",
        description: "You can upload up to 5 additional photos",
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

    setGalleryPhotoUploading(true);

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

      // Add to photos array and save to profile
      const newPhotos = [...photos, servingPath];
      setPhotos(newPhotos);
      
      // Auto-save the profile with the new photos
      const saveResponse = await apiRequest("PATCH", "/api/profile", { photos: newPhotos });
      await saveResponse.json();
      
      // Invalidate queries to refresh profile data
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      toast({
        title: "Photo Added",
        description: "Photo has been added to your gallery",
      });

      // Reset input
      if (galleryPhotoInputRef.current) {
        galleryPhotoInputRef.current.value = '';
      }
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGalleryPhotoUploading(false);
    }
  };

  const handleRemoveGalleryPhoto = async (photoUrl: string) => {
    try {
      const newPhotos = photos.filter(p => p !== photoUrl);
      setPhotos(newPhotos);
      
      // Save to profile
      const saveResponse = await apiRequest("PATCH", "/api/profile", { photos: newPhotos });
      await saveResponse.json();
      
      // Invalidate queries to refresh profile data
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      toast({
        title: "Photo Removed",
        description: "Photo has been removed from your gallery",
      });
    } catch (error) {
      toast({
        title: "Remove Failed",
        description: "Failed to remove photo. Please try again.",
        variant: "destructive",
      });
    }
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

        {/* Photo Gallery */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-foreground font-semibold">Photo Gallery ({photos.length}/5)</Label>
            <p className="text-xs text-muted-foreground">Public photos</p>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            {photos.map((photoUrl, index) => (
              <div key={photoUrl} className="relative group aspect-square rounded-lg overflow-hidden bg-secondary/30 border border-card-border">
                <img 
                  src={photoUrl} 
                  alt={`Gallery photo ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleRemoveGalleryPhoto(photoUrl)}
                  data-testid={`button-remove-photo-${index}`}
                  className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover-elevate active-elevate-2"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            
            {photos.length < 5 && (
              <div className="aspect-square rounded-lg border-2 border-dashed border-card-border bg-secondary/20 flex items-center justify-center">
                <input
                  ref={galleryPhotoInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleGalleryPhotoUpload}
                  data-testid="input-gallery-photo-upload"
                />
                <button
                  onClick={() => galleryPhotoInputRef.current?.click()}
                  data-testid="button-add-gallery-photo"
                  disabled={galleryPhotoUploading}
                  className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                >
                  {galleryPhotoUploading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <Plus className="w-6 h-6" />
                      <span className="text-xs">Add Photo</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Add photos from your camera roll. These will be visible on your public profile.
          </p>
        </div>

        <div className="space-y-4">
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

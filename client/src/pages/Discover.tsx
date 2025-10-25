import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import UserCard from "@/components/UserCard";
import SearchBar from "@/components/SearchBar";
import ProximityMap from "@/components/ProximityMap";
import UserPopup from "@/components/UserPopup";
import FilterDialog, { type FilterOptions } from "@/components/FilterDialog";
import SkeletonLoader from "@/components/SkeletonLoader";
import Tutorial from "@/components/Tutorial";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Map, Grid3x3, RefreshCw, UserPlus, Clock, Settings, Users, Calendar, MapPin, Plus, X, Upload, Loader2, Image as ImageIcon, SlidersHorizontal, Crown, Sparkles, Zap, Menu, Home, MessageCircle, User, Settings as SettingsIcon, BarChart3, HelpCircle, Flag, LogOut } from "lucide-react";
import { formatProximityDistance, calculateDistance } from "@/lib/distanceUtils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocationContext } from "@/contexts/LocationContext";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import type { UserWithProfile, Profile, EventWithCreator } from "@shared/schema";

const EVENT_CATEGORIES = [
  "Conference",
  "Meetup",
  "Workshop",
  "Social",
  "Networking",
  "Hackathon",
  "Other"
];

interface DiscoverProps {
  onMessageClick?: (userId: string, userName: string) => void;
  onSettingsClick?: () => void;
  onUpgrade?: () => void;
  onNavigate?: (page: 'messages' | 'connections' | 'profile' | 'settings') => void;
  onAnalytics?: () => void;
  onPremium?: () => void;
  onHelp?: () => void;
  onContactSupport?: () => void;
  onFriendRequests?: () => void;
  onLogout?: () => void;
}

export default function Discover({ onMessageClick, onSettingsClick, onUpgrade, onNavigate, onAnalytics, onPremium, onHelp, onContactSupport, onFriendRequests, onLogout }: DiscoverProps) {
  const { user } = useAuth();
  const { updateLocation, currentLocation: hookLocation } = useLocationContext();
  const premiumAnim = useScrollAnimation();
  const friendRequestsAnim = useScrollAnimation();
  const currentUser = user as any;
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('map');
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventWithCreator | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    maxDistance: 500,
    ageRange: [18, 65],
    interests: [],
  });
  const [eventRadius, setEventRadius] = useState(10); // Event radius in miles (10-100 range)
  const [createEventDialogOpen, setCreateEventDialogOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
  const [eventFormData, setEventFormData] = useState({
    title: "",
    description: "",
    category: "Networking",
    venue: "",
    address: "",
    displayAddress: true,
    virtualLink: "",
    startTime: "",
    endTime: "",
    maxAttendees: "",
    image: "",
    isPrivate: false,
    invitedFriends: [] as string[],
  });
  const [eventImageUploading, setEventImageUploading] = useState(false);
  const eventImageInputRef = useRef<HTMLInputElement>(null);
  const [showLocationLearnMore, setShowLocationLearnMore] = useState(false);
  const currentTier = localStorage.getItem('selectedTier') || 'basic';
  const { toast } = useToast();
  
  // Tutorial completion mutation
  const markTutorialCompletedMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", "/api/profile/tutorial-completed", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  // Premium promo dismissal mutation
  const dismissPremiumPromoMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", "/api/profile/dismiss-promo", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });
  
  // Scroll container ref
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Recently clicked users tracking (persistent with localStorage)
  const [recentlyClickedIds, setRecentlyClickedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('recentlyClickedUsers');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync recently clicked to localStorage
  useEffect(() => {
    localStorage.setItem('recentlyClickedUsers', JSON.stringify(recentlyClickedIds));
  }, [recentlyClickedIds]);

  // Add user to recently clicked (max 5, most recent first)
  const addToRecentlyClicked = (userId: string) => {
    setRecentlyClickedIds(prev => {
      const filtered = prev.filter(id => id !== userId);
      return [userId, ...filtered].slice(0, 5);
    });
  };

  // Remove user from recently clicked
  const removeFromRecentlyClicked = (userId: string) => {
    setRecentlyClickedIds(prev => prev.filter(id => id !== userId));
  };

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      // Trim whitespace to avoid expensive wildcard scans
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Switch to grid view when searching (map is only for proximity)
  useEffect(() => {
    if (debouncedSearchQuery) {
      setViewMode('grid');
    }
  }, [debouncedSearchQuery]);

  // Load user's profile to get saved distance preference
  const { data: userProfile } = useQuery<Profile>({
    queryKey: ["/api/profile"],
  });

  // Check if location is disabled via settings
  const isLocationDisabled = userProfile?.locationEnabled === false || locationPermissionDenied;

  // Sync location from useLocation hook to local state
  useEffect(() => {
    if (hookLocation) {
      setUserLocation(hookLocation);
      setLocationPermissionDenied(false);
    }
  }, [hookLocation]);

  // Initialize filters from user's profile when it loads
  useEffect(() => {
    if (userProfile) {
      setFilters(prev => ({
        ...prev,
        maxDistance: userProfile.maxDistance || 500,
        ageRange: [userProfile.minAge || 18, userProfile.maxAge || 65],
      }));
    }
  }, [userProfile]);

  const { data: nearbyUsers = [], isLoading, error } = useQuery<UserWithProfile[]>({
    queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`],
    enabled: !debouncedSearchQuery, // Only fetch nearby when not searching
  });

  const { data: searchResults = [], isLoading: isSearching, error: searchError } = useQuery<UserWithProfile[]>({
    queryKey: [`/api/users/search?q=${debouncedSearchQuery}`],
    enabled: !!debouncedSearchQuery, // Only fetch when there's a search query
  });

  const { data: connections } = useQuery({
    queryKey: ["/api/connections"],
  });

  // Fetch incoming friend requests
  const { data: pendingReceived = [] } = useQuery({
    queryKey: ["/api/connections/pending-received"],
  });

  // Use search results if searching, otherwise use nearby users
  const displayedUsers = debouncedSearchQuery ? searchResults : nearbyUsers;
  const displayIsLoading = debouncedSearchQuery ? isSearching : isLoading;

  // Get recently clicked users with full data (must be after displayedUsers is defined)
  const recentlyClickedUsers = recentlyClickedIds
    .map(id => displayedUsers.find(u => u.id === id))
    .filter((u): u is UserWithProfile => u !== undefined);

  const connectionsData = (connections as any[]) || [];

  const { data: events = [] } = useQuery<EventWithCreator[]>({
    queryKey: ["/api/events/nearby"],
  });

  // Auto-refresh every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`] });
    }, 45000);

    return () => clearInterval(interval);
  }, [filters.maxDistance]);

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      await apiRequest("PATCH", "/api/profile", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  const updateConnectionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiRequest("PATCH", `/api/connections/${id}`, { status });
      return { status };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/pending-sent"] });
      
      if (data.status === "accepted") {
        toast({
          title: "Success",
          description: "Connection accepted",
        });
      } else if (data.status === "declined") {
        toast({
          title: "Connection declined",
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update connection",
        variant: "destructive",
      });
    },
  });

  const handleAccept = (connectionId: number) => {
    updateConnectionMutation.mutate({ id: connectionId, status: "accepted" });
  };

  const handleDecline = (connectionId: number) => {
    updateConnectionMutation.mutate({ id: connectionId, status: "declined" });
  };

  const addConnectionMutation = useMutation({
    mutationFn: async (receiverId: string) => {
      const res = await apiRequest("POST", "/api/connections", { receiverId });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Connection Request Sent",
        description: "Your connection request has been sent",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      // Invalidate connection check for this specific user
      if (selectedUser) {
        queryClient.invalidateQueries({ queryKey: [`/api/connections/check/${selectedUser.id}`] });
      }
      setSelectedUser(null);
    },
    onError: (error: Error) => {
      // Parse the error message from the backend
      let errorMessage = "Failed to send connection request";
      
      // Error format from apiRequest is "STATUS: message"
      const errorText = error.message;
      if (errorText.includes("Connection already exists")) {
        errorMessage = "You already have a connection with this user";
      } else if (errorText.includes(":")) {
        // Extract message after status code
        const parts = errorText.split(":");
        if (parts.length > 1) {
          errorMessage = parts.slice(1).join(":").trim();
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/events", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/nearby"] });
      setCreateEventDialogOpen(false);
      setEventFormData({
        title: "",
        description: "",
        category: "Networking",
        venue: "",
        address: "",
        displayAddress: true,
        virtualLink: "",
        startTime: "",
        endTime: "",
        maxAttendees: "",
        image: "",
        isPrivate: false,
        invitedFriends: [],
      });
      toast({
        title: "Event created!",
        description: "Your event has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create event",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      await apiRequest("DELETE", `/api/events/${eventId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/nearby"] });
      setSelectedEvent(null);
      toast({
        title: "Event deleted",
        description: "Your event has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete event",
        variant: "destructive",
      });
    },
  });

  // Get user location on mount for event filtering
  useEffect(() => {
    if (!userLocation && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationPermissionDenied(false);
        },
        (error) => {
          console.warn("Unable to get location for event filtering:", error);
          if (error.code === error.PERMISSION_DENIED) {
            setLocationPermissionDenied(true);
          }
        }
      );
    }
  }, [userLocation]);

  // Show error if location is needed for event creation
  useEffect(() => {
    if (createEventDialogOpen && !userLocation) {
      toast({
        title: "Getting location...",
        description: "Please wait while we get your location for the event.",
      });
    }
  }, [createEventDialogOpen, userLocation, toast]);

  const handleCreateEvent = () => {
    if (!userLocation) {
      toast({
        title: "Location required",
        description: "Unable to get your location. Please try again.",
        variant: "destructive",
      });
      return;
    }

    createEventMutation.mutate({
      ...eventFormData,
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      maxAttendees: eventFormData.maxAttendees ? parseInt(eventFormData.maxAttendees) : null,
    });
  };

  const handleEventImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image under 10MB",
        variant: "destructive",
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    setEventImageUploading(true);

    try {
      const uploadRes = await fetch('/api/objects/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL } = await uploadRes.json();

      const uploadFileRes = await fetch(uploadURL, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });

      if (!uploadFileRes.ok) {
        throw new Error('Failed to upload file');
      }

      const imageURL = uploadURL.split('?')[0];
      setEventFormData({ ...eventFormData, image: imageURL });

      toast({
        title: "Image Uploaded",
        description: "Event image has been uploaded",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setEventImageUploading(false);
      if (eventImageInputRef.current) {
        eventImageInputRef.current.value = '';
      }
    }
  };

  const getEventTimeStatus = (startTime: Date) => {
    const now = new Date();
    const eventStart = new Date(startTime);
    const diffMs = eventStart.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return { text: "Starting soon", color: "bg-chart-3 text-white" };
    if (diffHours < 24) return { text: `In ${diffHours}h`, color: "bg-primary/10 text-primary border-primary/20" };
    return { text: `In ${diffDays}d`, color: "bg-secondary/30 text-foreground" };
  };

  // Show error toast when query fails
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch nearby users",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  // Show error toast when search fails
  useEffect(() => {
    if (searchError) {
      toast({
        title: "Search Error",
        description: "Failed to search users. Please try again.",
        variant: "destructive",
      });
    }
  }, [searchError, toast]);

  const handleMapUserClick = (userId: string) => {
    const user = displayedUsers.find(u => u.id === userId);
    if (user) {
      addToRecentlyClicked(user.id);
      setSelectedUser(user);
    }
  };

  const filteredUsers = displayedUsers.filter(user => {
    const profile = user.profile;
    if (!profile) return false;
    
    // Hide nearby users when location is disabled (only show when searching globally)
    if (isLocationDisabled && !debouncedSearchQuery) {
      return false;
    }
    
    // When searching globally, skip search and distance filters (already handled by backend)
    // Only apply age and interest filters
    
    // Age filter
    const matchesAge = profile.age >= filters.ageRange[0] && profile.age <= filters.ageRange[1];

    // Interests filter
    const matchesInterests = filters.interests.length === 0 || 
      filters.interests.some(filterInterest => 
        profile.interests.some(userInterest => 
          userInterest.toLowerCase().includes(filterInterest.toLowerCase())
        )
      );

    // Distance filter - only apply when not searching globally
    const matchesDistance = debouncedSearchQuery || !user.distance || user.distance <= filters.maxDistance;

    return matchesDistance && matchesAge && matchesInterests;
  });

  // Map users to match component props
  const mappedUsersUnsorted = filteredUsers.map(user => ({
    id: user.id,
    name: user.profile?.name || '',
    age: user.profile?.age || 0,
    distance: user.distance || 0,
    bio: user.profile?.bio || '',
    interests: user.profile?.interests || [],
    isOnline: user.isOnline || false,
    latitude: 0,
    longitude: 0,
    photo: user.profile?.photo || '',
    boostProfile: user.profile?.boostProfile || false
  }));

  // Sort users: boosted profiles first (only in list/grid view, not map), then by matched interests count descending, then by distance ascending
  const mappedUsers = mappedUsersUnsorted.sort((a, b) => {
    // In grid/list view, prioritize boosted profiles
    if (viewMode === 'grid') {
      if (a.boostProfile && !b.boostProfile) return -1;
      if (!a.boostProfile && b.boostProfile) return 1;
    }
    
    // Then sort by distance
    return a.distance - b.distance;
  });

  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient shadow-lg">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
        <div className="relative p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-white/70 drop-shadow mb-1">LinkNow</h2>
              <h1 className="text-2xl font-bold text-white drop-shadow-lg">Discover</h1>
            </div>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => queryClient.invalidateQueries({ queryKey: [`/api/nearby?maxDistance=${filters.maxDistance}`] })}
                data-testid="button-refresh-users"
                className="text-white/90"
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'map' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('map')}
                data-testid="button-view-map"
                className={viewMode === 'map' ? '' : 'text-white/90'}
              >
                <Map className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('grid')}
                data-testid="button-view-grid"
                className={viewMode === 'grid' ? '' : 'text-white/90'}
              >
                <Grid3x3 className="w-5 h-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="ghost" className="text-white/90" data-testid="button-menu-discover">
                    <Menu className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56" data-testid="menu-discover">
                  <DropdownMenuItem onClick={() => onNavigate?.('settings')} data-testid="menu-item-settings" className="gap-2 cursor-pointer">
                    <SettingsIcon className="w-4 h-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled className="gap-2 cursor-default opacity-50">
                    <Home className="w-4 h-4" />
                    Discover
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onNavigate?.('connections')} data-testid="menu-item-connections" className="gap-2 cursor-pointer">
                    <Users className="w-4 h-4" />
                    Connections
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onNavigate?.('messages')} data-testid="menu-item-messages" className="gap-2 cursor-pointer">
                    <MessageCircle className="w-4 h-4" />
                    Messages
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onNavigate?.('profile')} data-testid="menu-item-profile" className="gap-2 cursor-pointer">
                    <User className="w-4 h-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onFriendRequests?.()} data-testid="menu-item-friend-requests" className="gap-2 cursor-pointer">
                    <UserPlus className="w-4 h-4" />
                    Friend Requests
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAnalytics?.()} data-testid="menu-item-analytics" className="gap-2 cursor-pointer">
                    <BarChart3 className="w-4 h-4" />
                    Analytics
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onHelp?.()} data-testid="menu-item-help" className="gap-2 cursor-pointer">
                    <HelpCircle className="w-4 h-4" />
                    Help Center
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onPremium?.()} data-testid="menu-item-premium" className="gap-2 cursor-pointer shine-effect-text">
                    <Crown className="w-4 h-4 text-yellow-500" />
                    <span className="text-yellow-500">Premium</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onContactSupport?.()} data-testid="menu-item-report" className="gap-2 cursor-pointer">
                    <Flag className="w-4 h-4" />
                    Report a Problem
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onLogout?.()} data-testid="menu-item-logout" className="gap-2 cursor-pointer !text-red-500 focus:!text-red-500 hover:!text-red-500 focus:bg-red-500/10 hover:bg-red-500/10">
                    <LogOut className="w-4 h-4 !text-red-500" />
                    <span className="!text-red-500">Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        onFilter={() => setFilterOpen(true)}
        placeholder="Search by name, interests..."
      />

      <FilterDialog
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        currentFilters={filters}
        onApply={(newFilters) => {
          setFilters(newFilters);
          // Save the new maxDistance preference to the user's profile
          updateProfileMutation.mutate({
            maxDistance: newFilters.maxDistance,
            minAge: newFilters.ageRange[0],
            maxAge: newFilters.ageRange[1],
          });
          toast({
            title: "Filters Applied",
            description: `Showing users within ${newFilters.maxDistance}ft`,
          });
        }}
      />

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pb-20">
        {displayIsLoading ? (
          <SkeletonLoader type="card" count={4} />
        ) : viewMode === 'grid' ? (
          <div className="space-y-4">
            {isLocationDisabled && (
              <div className="mx-4 bg-secondary/30 rounded-xl border border-card-border p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-foreground mb-1">
                      {userProfile?.locationEnabled === false ? 'Turn On Location' : 'Location Access Required'}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-3">
                      {userProfile?.locationEnabled === false 
                        ? 'Turn on location in Settings to discover nearby users and view proximity information.'
                        : 'Enable location permissions in your browser to discover nearby users and view proximity information.'}
                    </p>
                    <div className="flex gap-2">
                      {userProfile?.locationEnabled === false && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onSettingsClick?.()}
                          data-testid="button-go-to-settings-grid"
                        >
                          Go to Settings
                        </Button>
                      )}
                      {(locationPermissionDenied || userProfile?.locationEnabled !== false) && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => {
                            setLocationPermissionDenied(false);
                            updateLocation();
                          }}
                          data-testid="button-enable-location-grid"
                        >
                          Enable Location
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowLocationLearnMore(true)}
                        data-testid="button-learn-more-grid"
                      >
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {mappedUsers.length === 0 ? (
              <div className="px-4 space-y-4">
                <div className="bg-card rounded-xl p-6 border border-card-border shadow-lg flex items-center justify-center">
                  <p className="text-muted-foreground">
                    {debouncedSearchQuery ? 'No users found matching your search' : 'No nearby users found'}
                  </p>
                </div>
                {/* Proximity Overview with Events */}
                <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Proximity Overview
                  </h3>
                  
                  <div className={`grid grid-cols-2 gap-3 mb-4 ${!userProfile?.locationEnabled ? 'blur-md pointer-events-none select-none' : ''}`}>
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-2xl font-bold text-foreground">{userProfile?.locationEnabled ? '0' : '••'}</p>
                      <p className="text-xs text-muted-foreground">Nearby Users</p>
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-3">
                      <p className="text-2xl font-bold text-foreground">{userProfile?.locationEnabled ? '-' : '•••'}</p>
                      <p className="text-xs text-muted-foreground">Closest User</p>
                    </div>
                  </div>

                  {/* Nearby Events */}
                  <div className="border-t border-card-border pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-primary" />
                          Nearby Events
                        </h4>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="h-6 px-2" data-testid="button-event-radius">
                              <SlidersHorizontal className="w-3 h-3 mr-1" />
                              {eventRadius} mi
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-64">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <label className="text-sm font-medium">Event Radius</label>
                                <span className="text-sm font-medium text-primary">{eventRadius} miles</span>
                              </div>
                              <Slider
                                value={[eventRadius]}
                                onValueChange={([value]) => setEventRadius(value)}
                                min={10}
                                max={100}
                                step={1}
                                data-testid="slider-event-radius"
                              />
                              <div className="flex justify-between">
                                <span className="text-xs text-muted-foreground">10 mi</span>
                                <span className="text-xs text-muted-foreground">100 mi</span>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <Dialog open={createEventDialogOpen} onOpenChange={setCreateEventDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" data-testid="button-create-event">
                            <Plus className="w-3 h-3 mr-1" />
                            Create Event
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-sm max-h-[70vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Create New Event</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div>
                              <Input
                                placeholder="Event Title"
                                value={eventFormData.title}
                                onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })}
                                data-testid="input-event-title"
                              />
                            </div>
                            <div>
                              <Textarea
                                placeholder="Description (optional)"
                                value={eventFormData.description}
                                onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                                data-testid="input-event-description"
                              />
                            </div>
                            <div>
                              <Select value={eventFormData.category} onValueChange={(value) => setEventFormData({ ...eventFormData, category: value })}>
                                <SelectTrigger data-testid="select-event-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {EVENT_CATEGORIES.map((cat) => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={eventFormData.isPrivate}
                                  onCheckedChange={(checked) => setEventFormData({ ...eventFormData, isPrivate: checked, invitedFriends: checked ? eventFormData.invitedFriends : [] })}
                                  data-testid="switch-event-privacy"
                                  id="event-privacy"
                                />
                                <Label htmlFor="event-privacy" className="text-sm cursor-pointer">
                                  Private Event (Friends Only)
                                </Label>
                              </div>
                              {eventFormData.isPrivate && (
                                <div className="bg-secondary/40 p-3 rounded-md space-y-2">
                                  <p className="text-xs text-muted-foreground">Select friends to invite:</p>
                                  <div className="max-h-32 overflow-y-auto space-y-1">
                                    {connections && (connections as any[]).length > 0 ? (
                                      (connections as any[]).map((conn: any) => (
                                        <div key={conn.user.id} className="flex items-center gap-2">
                                          <input
                                            type="checkbox"
                                            id={`friend-${conn.user.id}`}
                                            checked={eventFormData.invitedFriends.includes(conn.user.id)}
                                            onChange={(e) => {
                                              if (e.target.checked) {
                                                setEventFormData({
                                                  ...eventFormData,
                                                  invitedFriends: [...eventFormData.invitedFriends, conn.user.id]
                                                });
                                              } else {
                                                setEventFormData({
                                                  ...eventFormData,
                                                  invitedFriends: eventFormData.invitedFriends.filter(id => id !== conn.user.id)
                                                });
                                              }
                                            }}
                                            className="cursor-pointer"
                                            data-testid={`checkbox-invite-${conn.user.id}`}
                                          />
                                          <label htmlFor={`friend-${conn.user.id}`} className="text-sm cursor-pointer">
                                            {conn.user.profile?.name || conn.user.email}
                                          </label>
                                        </div>
                                      ))
                                    ) : (
                                      <p className="text-xs text-muted-foreground">No friends to invite. Connect with people first!</p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div>
                              <Input
                                placeholder="Venue Name (optional)"
                                value={eventFormData.venue}
                                onChange={(e) => setEventFormData({ ...eventFormData, venue: e.target.value })}
                                data-testid="input-event-venue"
                              />
                            </div>
                            <div className="space-y-2">
                              <Input
                                placeholder="Address *"
                                value={eventFormData.address}
                                onChange={(e) => setEventFormData({ ...eventFormData, address: e.target.value })}
                                data-testid="input-event-address"
                              />
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={eventFormData.displayAddress}
                                  onCheckedChange={(checked) => setEventFormData({ ...eventFormData, displayAddress: checked })}
                                  data-testid="switch-display-address"
                                  id="display-address"
                                />
                                <Label htmlFor="display-address" className="text-sm cursor-pointer">
                                  Display address publicly
                                </Label>
                              </div>
                              <p className="text-xs text-muted-foreground">Uncheck if hosting a virtual event or prefer to keep location private</p>
                            </div>
                            <div>
                              <Input
                                placeholder="Virtual Link (optional)"
                                value={eventFormData.virtualLink}
                                onChange={(e) => setEventFormData({ ...eventFormData, virtualLink: e.target.value })}
                                data-testid="input-event-virtual-link"
                              />
                              <p className="text-xs text-muted-foreground mt-1">For online or hybrid events</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-xs text-muted-foreground">Start Time</label>
                                <Input
                                  type="datetime-local"
                                  value={eventFormData.startTime}
                                  onChange={(e) => setEventFormData({ ...eventFormData, startTime: e.target.value })}
                                  data-testid="input-event-start-time"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground">End Time</label>
                                <Input
                                  type="datetime-local"
                                  value={eventFormData.endTime}
                                  onChange={(e) => setEventFormData({ ...eventFormData, endTime: e.target.value })}
                                  data-testid="input-event-end-time"
                                />
                              </div>
                            </div>
                            <div>
                              <Input
                                type="number"
                                placeholder="Max Attendees (optional)"
                                value={eventFormData.maxAttendees}
                                onChange={(e) => setEventFormData({ ...eventFormData, maxAttendees: e.target.value })}
                                data-testid="input-event-max-attendees"
                              />
                            </div>
                            <div>
                              <input
                                ref={eventImageInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleEventImageUpload}
                                className="hidden"
                                data-testid="input-event-image-file"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => eventImageInputRef.current?.click()}
                                disabled={eventImageUploading}
                                className="w-full"
                                data-testid="button-upload-event-image"
                              >
                                {eventImageUploading ? (
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : eventFormData.image ? (
                                  <ImageIcon className="w-4 h-4 mr-2" />
                                ) : (
                                  <Upload className="w-4 h-4 mr-2" />
                                )}
                                {eventFormData.image ? "Image Uploaded" : "Upload Event Image (optional)"}
                              </Button>
                            </div>
                            <Button 
                              onClick={handleCreateEvent} 
                              className="w-full"
                              disabled={createEventMutation.isPending || !eventFormData.title || !eventFormData.address || !eventFormData.startTime || !eventFormData.endTime || !userLocation}
                              data-testid="button-submit-event"
                            >
                              {createEventMutation.isPending ? "Creating..." : !userLocation ? "Getting location..." : "Create Event"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {(() => {
                        const filteredEvents = userLocation 
                          ? events.filter(event => {
                              const distance = calculateDistance(
                                userLocation.latitude,
                                userLocation.longitude,
                                event.latitude,
                                event.longitude
                              );
                              return distance <= eventRadius;
                            })
                          : events;
                        
                        return filteredEvents.length > 0 ? (
                          filteredEvents.map((event) => {
                            const timeStatus = getEventTimeStatus(event.startTime);
                            return (
                              <div 
                                key={event.id} 
                                className="bg-secondary/40 rounded-lg p-2.5 hover-elevate cursor-pointer border border-primary/20" 
                                onClick={() => setSelectedEvent(event)}
                                data-testid={`event-${event.id}`}
                              >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <h5 className="font-semibold text-sm text-foreground truncate">{event.title}</h5>
                                  {event.venue && (
                                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                      <MapPin className="w-3 h-3" />
                                      {event.displayAddress ? event.venue : "Address hidden"}
                                    </p>
                                  )}
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {format(new Date(event.startTime), "MMM d, h:mm a")}
                                  </p>
                                </div>
                                <Badge variant="secondary" className={`${timeStatus.color} text-xs whitespace-nowrap`}>
                                  {timeStatus.text}
                                </Badge>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-xs text-muted-foreground text-center py-2">No nearby events</p>
                      );
                    })()}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-4">
                {mappedUsers.map(user => (
                  <UserCard
                    key={user.id}
                    {...user}
                    layout="horizontal"
                    onClick={() => {
                      const fullUser = displayedUsers.find(u => u.id === user.id);
                      if (fullUser) {
                        addToRecentlyClicked(fullUser.id);
                        setSelectedUser(fullUser);
                      }
                    }}
                  />
                ))}
              </div>
            )}

            {/* Premium Promo Section - Grid View (for basic tier users) */}
            {currentTier === 'basic' && !userProfile?.premiumPromoDismissed && (
              <div ref={premiumAnim.ref} className={`px-4 pb-4 scroll-scale ${premiumAnim.isVisible ? 'visible' : ''}`}>
                <div className="relative overflow-hidden bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-xl p-3 border border-yellow-500/30 shadow-lg shine-effect">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 animate-gradient flex items-center justify-center flex-shrink-0">
                        <Crown className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-base font-bold text-foreground whitespace-nowrap">
                        Upgrade to Premium
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="relative bg-gradient-to-r from-yellow-500 to-yellow-600 animate-gradient text-black font-semibold hover:opacity-90 overflow-hidden whitespace-nowrap"
                        onClick={() => onUpgrade?.()}
                        data-testid="button-upgrade-premium-promo-grid"
                      >
                        <Sparkles className="w-4 h-4 mr-1" />
                        Upgrade
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground flex-shrink-0"
                        onClick={() => dismissPremiumPromoMutation.mutate()}
                        data-testid="button-dismiss-premium-promo-grid"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Only show these sections when there are users */}
            {mappedUsers.length > 0 && (
              <>
                {/* Proximity Overview - Grid View */}
                <div className="px-4 pb-4">
                  <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Proximity Overview
                    </h3>
                    
                    <div className={`grid grid-cols-2 gap-3 ${!userProfile?.locationEnabled ? 'blur-md pointer-events-none select-none' : ''}`}>
                      <div className="bg-secondary/30 rounded-lg p-3">
                        <p className="text-2xl font-bold text-foreground">
                          {userProfile?.locationEnabled ? mappedUsers.length : '••'}
                        </p>
                        <p className="text-xs text-muted-foreground">Nearby Users</p>
                      </div>
                      <div className="bg-secondary/30 rounded-lg p-3">
                        <p className="text-2xl font-bold text-foreground">
                          {userProfile?.locationEnabled 
                            ? (mappedUsers.length > 0 ? formatProximityDistance(Math.min(...mappedUsers.map(u => u.distance))) : '-')
                            : '•••'
                          }
                        </p>
                        <p className="text-xs text-muted-foreground">Closest User</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Friend Requests Section - Grid View */}
            <div ref={friendRequestsAnim.ref} className={`px-4 scroll-scale ${friendRequestsAnim.isVisible ? 'visible' : ''}`}>
              <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary drop-shadow-sm" />
                  Friend Requests
                </h3>
                <div className="space-y-2">
                  {(pendingReceived as any[]).length > 0 ? (
                    (pendingReceived as any[])
                      .slice(0, 3)
                      .map((connection: any, idx: number) => {
                        const userName = connection.user?.profile?.name || 'Unknown';
                        const userPhoto = connection.user?.profile?.photo;
                        return (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 cursor-pointer hover-elevate active-elevate-2"
                            onClick={() => setSelectedUser(connection.user)}
                            data-testid={`friend-request-${idx}`}
                          >
                            {userPhoto ? (
                              <img 
                                src={userPhoto} 
                                alt={userName} 
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                                {userName.charAt(0)}
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-medium text-foreground text-sm">
                                {userName}
                              </p>
                              <p className="text-xs text-muted-foreground">Wants to connect</p>
                            </div>
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleAccept(connection.id)}
                                className="h-7 px-3"
                                data-testid={`button-accept-${idx}`}
                              >
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDecline(connection.id)}
                                className="h-7 px-3"
                                data-testid={`button-decline-${idx}`}
                              >
                                Decline
                              </Button>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No pending requests</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recently Clicked Section - Grid View */}
            <div className="px-4 pb-4">
              <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary drop-shadow-sm" />
                  Recently Clicked
                </h3>
                <div className="space-y-2">
                  {recentlyClickedUsers.length > 0 ? (
                    recentlyClickedUsers.map((user, idx) => (
                      <div
                        key={user.id}
                        className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate group"
                        data-testid={`recently-clicked-${idx}`}
                      >
                        <div
                          className="flex items-center gap-3 flex-1 cursor-pointer"
                          onClick={() => {
                            addToRecentlyClicked(user.id);
                            setSelectedUser(user);
                          }}
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                            {user.profile?.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground text-sm">{user.profile?.name}</p>
                            <p className="text-xs text-muted-foreground">{user.distance ? formatProximityDistance(user.distance) : '-'} away</p>
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromRecentlyClicked(user.id);
                          }}
                          data-testid={`remove-recently-clicked-${idx}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">No recently clicked users</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full p-4 space-y-4 overflow-y-auto">
            {isLocationDisabled ? (
              <div className="h-96 flex items-center justify-center bg-secondary/30 rounded-xl border border-card-border">
                <div className="text-center p-6 max-w-md">
                  <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {userProfile?.locationEnabled === false ? 'Turn On Location' : 'Location Access Required'}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {userProfile?.locationEnabled === false 
                      ? 'Turn on location in Settings to view the proximity map and discover nearby users.'
                      : 'Enable location permissions in your browser settings to view the proximity map and discover nearby users.'}
                  </p>
                  <div className="flex gap-2 justify-center">
                    {userProfile?.locationEnabled === false && (
                      <Button
                        variant="secondary"
                        onClick={() => onSettingsClick?.()}
                        data-testid="button-go-to-settings-map"
                      >
                        Go to Settings
                      </Button>
                    )}
                    {(locationPermissionDenied || userProfile?.locationEnabled !== false) && (
                      <Button
                        variant="default"
                        onClick={() => {
                          setLocationPermissionDenied(false);
                          updateLocation();
                        }}
                        data-testid="button-enable-location-map"
                      >
                        Enable Location
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => setShowLocationLearnMore(true)}
                      data-testid="button-learn-more-map"
                    >
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-96">
                <ProximityMap
                  currentLocation={{ latitude: 0, longitude: 0 }}
                  nearbyUsers={mappedUsers}
                  onUserClick={handleMapUserClick}
                  onRecenter={() => console.log('Recenter map')}
                />
              </div>
            )}

            {/* Premium Promo Section - Map View (for basic tier users) */}
            {currentTier === 'basic' && !userProfile?.premiumPromoDismissed && (
              <div ref={premiumAnim.ref} className={`pb-4 scroll-scale ${premiumAnim.isVisible ? 'visible' : ''}`}>
                <div className="relative overflow-hidden bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-xl p-4 border border-yellow-500/30 shadow-lg shine-effect">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 animate-gradient flex items-center justify-center flex-shrink-0">
                        <Crown className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-base font-bold text-foreground whitespace-nowrap">
                        Upgrade to Premium
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="relative bg-gradient-to-r from-yellow-500 to-yellow-600 animate-gradient text-black font-semibold hover:opacity-90 overflow-hidden whitespace-nowrap"
                        onClick={() => onUpgrade?.()}
                        data-testid="button-upgrade-premium-promo-map"
                      >
                        <Sparkles className="w-4 h-4 mr-1" />
                        Upgrade
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground flex-shrink-0"
                        onClick={() => dismissPremiumPromoMutation.mutate()}
                        data-testid="button-dismiss-premium-promo-map"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Proximity Overview - Map View */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg mb-4">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Proximity Overview
              </h3>
              
              <div className={`grid grid-cols-2 gap-3 ${!userProfile?.locationEnabled ? 'blur-md pointer-events-none select-none' : ''}`}>
                <div className="bg-secondary/30 rounded-lg p-3">
                  <p className="text-2xl font-bold text-foreground">
                    {userProfile?.locationEnabled ? mappedUsers.length : '••'}
                  </p>
                  <p className="text-xs text-muted-foreground">Nearby Users</p>
                </div>
                <div className="bg-secondary/30 rounded-lg p-3">
                  <p className="text-2xl font-bold text-foreground">
                    {userProfile?.locationEnabled 
                      ? (mappedUsers.length > 0 ? formatProximityDistance(Math.min(...mappedUsers.map(u => u.distance))) : '-')
                      : '•••'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">Closest User</p>
                </div>
              </div>
            </div>

            {/* Nearby Events */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-primary" />
                      Nearby Events
                    </h4>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="h-6 px-2" data-testid="button-event-radius-map">
                          <SlidersHorizontal className="w-3 h-3 mr-1" />
                          {eventRadius} mi
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-medium">Event Radius</label>
                            <span className="text-sm font-medium text-primary">{eventRadius} miles</span>
                          </div>
                          <Slider
                            value={[eventRadius]}
                            onValueChange={([value]) => setEventRadius(value)}
                            min={10}
                            max={100}
                            step={1}
                            data-testid="slider-event-radius-map"
                          />
                          <div className="flex justify-between">
                            <span className="text-xs text-muted-foreground">10 mi</span>
                            <span className="text-xs text-muted-foreground">100 mi</span>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Dialog open={createEventDialogOpen} onOpenChange={setCreateEventDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" data-testid="button-create-event-map">
                        <Plus className="w-3 h-3 mr-1" />
                        Create Event
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm max-h-[70vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Create New Event</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Input
                            placeholder="Event Title"
                            value={eventFormData.title}
                            onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })}
                            data-testid="input-event-title-map"
                          />
                        </div>
                        <div>
                          <Textarea
                            placeholder="Description (optional)"
                            value={eventFormData.description}
                            onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                            data-testid="input-event-description-map"
                          />
                        </div>
                        <div>
                          <Select value={eventFormData.category} onValueChange={(value) => setEventFormData({ ...eventFormData, category: value })}>
                            <SelectTrigger data-testid="select-event-category-map">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {EVENT_CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={eventFormData.isPrivate}
                              onCheckedChange={(checked) => setEventFormData({ ...eventFormData, isPrivate: checked, invitedFriends: checked ? eventFormData.invitedFriends : [] })}
                              data-testid="switch-event-privacy-map"
                              id="event-privacy-map"
                            />
                            <Label htmlFor="event-privacy-map" className="text-sm cursor-pointer">
                              Private Event (Friends Only)
                            </Label>
                          </div>
                          {eventFormData.isPrivate && (
                            <div className="bg-secondary/40 p-3 rounded-md space-y-2">
                              <p className="text-xs text-muted-foreground">Select friends to invite:</p>
                              <div className="max-h-32 overflow-y-auto space-y-1">
                                {connections && (connections as any[]).length > 0 ? (
                                  (connections as any[]).map((conn: any) => (
                                    <div key={conn.user.id} className="flex items-center gap-2">
                                      <input
                                        type="checkbox"
                                        id={`friend-map-${conn.user.id}`}
                                        checked={eventFormData.invitedFriends.includes(conn.user.id)}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setEventFormData({
                                              ...eventFormData,
                                              invitedFriends: [...eventFormData.invitedFriends, conn.user.id]
                                            });
                                          } else {
                                            setEventFormData({
                                              ...eventFormData,
                                              invitedFriends: eventFormData.invitedFriends.filter(id => id !== conn.user.id)
                                            });
                                          }
                                        }}
                                        className="cursor-pointer"
                                        data-testid={`checkbox-invite-map-${conn.user.id}`}
                                      />
                                      <label htmlFor={`friend-map-${conn.user.id}`} className="text-sm cursor-pointer">
                                        {conn.user.profile?.name || conn.user.email}
                                      </label>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-xs text-muted-foreground">No friends to invite. Connect with people first!</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        <div>
                          <Input
                            placeholder="Venue Name (optional)"
                            value={eventFormData.venue}
                            onChange={(e) => setEventFormData({ ...eventFormData, venue: e.target.value })}
                            data-testid="input-event-venue-map"
                          />
                        </div>
                        <div className="space-y-2">
                          <Input
                            placeholder="Address *"
                            value={eventFormData.address}
                            onChange={(e) => setEventFormData({ ...eventFormData, address: e.target.value })}
                            data-testid="input-event-address-map"
                          />
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={eventFormData.displayAddress}
                              onCheckedChange={(checked) => setEventFormData({ ...eventFormData, displayAddress: checked })}
                              data-testid="switch-display-address-map"
                              id="display-address-map"
                            />
                            <Label htmlFor="display-address-map" className="text-sm cursor-pointer">
                              Display address publicly
                            </Label>
                          </div>
                          <p className="text-xs text-muted-foreground">Uncheck if hosting a virtual event or prefer to keep location private</p>
                        </div>
                        <div>
                          <Input
                            placeholder="Virtual Link (optional)"
                            value={eventFormData.virtualLink}
                            onChange={(e) => setEventFormData({ ...eventFormData, virtualLink: e.target.value })}
                            data-testid="input-event-virtual-link-map"
                          />
                          <p className="text-xs text-muted-foreground mt-1">For online or hybrid events</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-muted-foreground">Start Time</label>
                            <Input
                              type="datetime-local"
                              value={eventFormData.startTime}
                              onChange={(e) => setEventFormData({ ...eventFormData, startTime: e.target.value })}
                              data-testid="input-event-start-time-map"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground">End Time</label>
                            <Input
                              type="datetime-local"
                              value={eventFormData.endTime}
                              onChange={(e) => setEventFormData({ ...eventFormData, endTime: e.target.value })}
                              data-testid="input-event-end-time-map"
                            />
                          </div>
                        </div>
                        <div>
                          <Input
                            type="number"
                            placeholder="Max Attendees (optional)"
                            value={eventFormData.maxAttendees}
                            onChange={(e) => setEventFormData({ ...eventFormData, maxAttendees: e.target.value })}
                            data-testid="input-event-max-attendees-map"
                          />
                        </div>
                        <div>
                          <input
                            ref={eventImageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleEventImageUpload}
                            className="hidden"
                            data-testid="input-event-image-file-map"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => eventImageInputRef.current?.click()}
                            disabled={eventImageUploading}
                            className="w-full"
                            data-testid="button-upload-event-image-map"
                          >
                            {eventImageUploading ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : eventFormData.image ? (
                              <ImageIcon className="w-4 h-4 mr-2" />
                            ) : (
                              <Upload className="w-4 h-4 mr-2" />
                            )}
                            {eventFormData.image ? "Image Uploaded" : "Upload Event Image (optional)"}
                          </Button>
                        </div>
                        <Button 
                          onClick={handleCreateEvent} 
                          className="w-full"
                          disabled={createEventMutation.isPending || !eventFormData.title || !eventFormData.address || !eventFormData.startTime || !eventFormData.endTime || !userLocation}
                          data-testid="button-submit-event-map"
                        >
                          {createEventMutation.isPending ? "Creating..." : !userLocation ? "Getting location..." : "Create Event"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(() => {
                    const filteredEvents = userLocation 
                      ? events.filter(event => {
                          const distance = calculateDistance(
                            userLocation.latitude,
                            userLocation.longitude,
                            event.latitude,
                            event.longitude
                          );
                          return distance <= eventRadius;
                        })
                      : events;
                    
                    return filteredEvents.length > 0 ? (
                      filteredEvents.map((event) => {
                        const timeStatus = getEventTimeStatus(event.startTime);
                        return (
                          <div 
                            key={event.id} 
                            className="bg-secondary/40 rounded-lg p-2.5 hover-elevate cursor-pointer border border-primary/20" 
                            onClick={() => setSelectedEvent(event)}
                            data-testid={`event-map-${event.id}`}
                          >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h5 className="font-semibold text-sm text-foreground truncate">{event.title}</h5>
                              {event.venue && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3" />
                                  {event.displayAddress ? event.venue : "Address hidden"}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {format(new Date(event.startTime), "MMM d, h:mm a")}
                              </p>
                            </div>
                            <Badge variant="secondary" className={`${timeStatus.color} text-xs whitespace-nowrap`}>
                              {timeStatus.text}
                            </Badge>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted-foreground text-center py-2">No nearby events</p>
                  );
                })()}
                </div>
              </div>
            </div>

            {/* Friend Requests Section */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary drop-shadow-sm" />
                Friend Requests
              </h3>
              <div className="space-y-2">
                {(pendingReceived as any[]).length > 0 ? (
                  (pendingReceived as any[])
                    .slice(0, 3)
                    .map((connection: any, idx: number) => {
                      const userName = connection.user?.profile?.name || 'Unknown';
                      const userPhoto = connection.user?.profile?.photo;
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 cursor-pointer hover-elevate active-elevate-2"
                          onClick={() => setSelectedUser(connection.user)}
                          data-testid={`friend-request-map-${idx}`}
                        >
                          {userPhoto ? (
                            <img 
                              src={userPhoto} 
                              alt={userName} 
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                              {userName.charAt(0)}
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-foreground text-sm">
                              {userName}
                            </p>
                            <p className="text-xs text-muted-foreground">Wants to connect</p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleAccept(connection.id)}
                              className="h-7 px-3"
                              data-testid={`button-accept-map-${idx}`}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDecline(connection.id)}
                              className="h-7 px-3"
                              data-testid={`button-decline-map-${idx}`}
                            >
                              Decline
                            </Button>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">No pending requests</p>
                )}
              </div>
            </div>

            {/* Recently Clicked Section */}
            <div className="bg-card rounded-xl p-4 border border-card-border shadow-lg">
              <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary drop-shadow-sm" />
                Recently Clicked
              </h3>
              <div className="space-y-2">
                {recentlyClickedUsers.length > 0 ? (
                  recentlyClickedUsers.map((user, idx) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 hover-elevate group"
                      data-testid={`recently-clicked-${idx}`}
                    >
                      <div
                        className="flex items-center gap-3 flex-1 cursor-pointer"
                        onClick={() => {
                          addToRecentlyClicked(user.id);
                          setSelectedUser(user);
                        }}
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center text-sm font-bold">
                          {user.profile?.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-foreground text-sm">{user.profile?.name}</p>
                          <p className="text-xs text-muted-foreground">{user.distance ? formatProximityDistance(user.distance) : '-'} away</p>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromRecentlyClicked(user.id);
                        }}
                        data-testid={`remove-recently-clicked-${idx}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">No recently clicked users</p>
                )}
              </div>
            </div>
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
            photos: selectedUser.profile?.photos || [],
            distance: selectedUser.distance,
            mutualConnections: selectedUser.mutualConnections,
            engagementScore: selectedUser.profile?.engagementScore,
            isStudentVerified: selectedUser.profile?.isStudentVerified ?? undefined,
            schoolName: selectedUser.profile?.schoolName ?? undefined,
          }}
          onMessage={() => {
            if (onMessageClick && selectedUser) {
              onMessageClick(selectedUser.id, selectedUser.profile?.name || 'User');
              setSelectedUser(null);
            }
          }}
          onAddFriend={() => {
            addConnectionMutation.mutate(selectedUser.id);
          }}
        />
      )}

      {/* Event Details Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="max-w-sm" data-testid="event-details-dialog">
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <>
            <div className="space-y-4 py-4">
              {selectedEvent.image && (
                <div className="w-full h-48 rounded-lg overflow-hidden bg-secondary/30">
                  <img 
                    src={selectedEvent.image} 
                    alt={selectedEvent.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className={getEventTimeStatus(selectedEvent.startTime).color}>
                  {getEventTimeStatus(selectedEvent.startTime).text}
                </Badge>
                <Badge variant="outline">{selectedEvent.category}</Badge>
              </div>
              
              {selectedEvent.creatorName && (
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Organized by</p>
                    <p className="text-sm font-medium text-foreground" data-testid="event-creator-name">
                      {selectedEvent.creatorName}
                    </p>
                  </div>
                </div>
              )}
              
              {selectedEvent.description && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-1">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {format(new Date(selectedEvent.startTime), "MMMM d, yyyy 'at' h:mm a")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Until {format(new Date(selectedEvent.endTime), "h:mm a")}
                    </p>
                  </div>
                </div>

                {selectedEvent.venue && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-primary mt-0.5" />
                    <p className="text-sm text-foreground">{selectedEvent.venue}</p>
                  </div>
                )}

                {selectedEvent.maxAttendees && (
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-primary mt-0.5" />
                    <p className="text-sm text-foreground">
                      Max {selectedEvent.maxAttendees} attendees
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Delete Button - Only shown to event creator */}
            {selectedEvent.creatorId === currentUser?.id && (
              <div className="flex gap-2 pt-2">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete "${selectedEvent.title}"?`)) {
                      deleteEventMutation.mutate(selectedEvent.id);
                    }
                  }}
                  disabled={deleteEventMutation.isPending}
                  data-testid="button-delete-event"
                >
                  {deleteEventMutation.isPending ? "Deleting..." : "Delete Event"}
                </Button>
              </div>
            )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Location Learn More Dialog */}
      <Dialog open={showLocationLearnMore} onOpenChange={setShowLocationLearnMore}>
        <DialogContent className="bg-card border-card-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              About Location & Proximity
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold text-foreground mb-2">How Location Works</h4>
              <p className="text-muted-foreground">
                LinkNow uses your device's GPS to calculate proximity to other users. We do NOT share your precise location with anyone.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">Proximity, Not Precision</h4>
              <p className="text-muted-foreground">
                Other users only see approximate distance ranges (like "within 200 feet" or "0.5 miles away"), never your exact GPS coordinates. Your privacy is protected.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">Background Location (Optional)</h4>
              <p className="text-muted-foreground">
                If you enable "Always Allow" location permission, LinkNow can update your proximity even when you're not actively using the app. This allows you to receive notifications about nearby users.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">You're In Control</h4>
              <p className="text-muted-foreground">
                You can disable location sharing anytime in Settings. When disabled, you won't appear in nearby searches but can still use other features like messaging and profile management.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="default"
                className="w-full"
                onClick={() => setShowLocationLearnMore(false)}
                data-testid="button-close-learn-more"
              >
                Got it
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tutorial */}
      <Tutorial 
        open={!!userProfile && !userProfile.tutorialCompleted}
        onComplete={() => markTutorialCompletedMutation.mutate()}
      />
    </div>
  );
}

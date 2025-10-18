import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Users, MessageCircle, TrendingUp, Star, Zap, Target, Award, Clock, MapPin, Activity, SlidersHorizontal } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import type { ConnectionWithUser, Profile } from "@shared/schema";
import { getEngagementLevel, getNextLevel, getProgressToNextLevel } from "@/lib/engagementLevels";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { useState, useEffect, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useScrollDirection } from "@/hooks/useScrollDirection";

interface AnalyticsProps {
  onBack: () => void;
  onUpgrade?: () => void;
}

export default function Analytics({ onBack, onUpgrade }: AnalyticsProps) {
  const { user } = useAuth();
  const currentUser = user as any;
  const userTier = localStorage.getItem('selectedTier') || 'basic';
  const isPremium = userTier !== 'basic';
  const { toast } = useToast();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { isVisible: headerVisible } = useScrollDirection(scrollContainerRef);

  const { data: profile } = useQuery<Profile>({
    queryKey: ["/api/profile"],
  });

  // Detection Range state - synced with profile query
  const [detectionRange, setDetectionRange] = useState(500);

  // Sync state with profile data when it loads
  useEffect(() => {
    if (profile?.maxDistance) {
      setDetectionRange(profile.maxDistance);
    } else if (currentUser?.profile?.maxDistance) {
      setDetectionRange(currentUser.profile.maxDistance);
    }
  }, [profile?.maxDistance, currentUser?.profile?.maxDistance]);

  // Convert distance to slider value (0-100 scale)
  const distanceToSlider = (feet: number): number => {
    // Logarithmic mapping: 50ft = 0, 528000ft (100mi) = 100
    const minFeet = 50;
    const maxFeet = 528000;
    const logMin = Math.log10(minFeet);
    const logMax = Math.log10(maxFeet);
    const logValue = Math.log10(Math.max(feet, minFeet));
    return Math.round(((logValue - logMin) / (logMax - logMin)) * 100);
  };

  // Convert slider value to distance in feet
  const sliderToDistance = (sliderValue: number): number => {
    const minFeet = 50;
    const maxFeet = 528000;
    const logMin = Math.log10(minFeet);
    const logMax = Math.log10(maxFeet);
    const logValue = logMin + (sliderValue / 100) * (logMax - logMin);
    return Math.round(Math.pow(10, logValue));
  };

  // Mutation to update detection range
  const updateRangeMutation = useMutation({
    mutationFn: async (newDistance: number) => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxDistance: newDistance }),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Detection Range Updated",
        description: `Range set to ${detectionRange >= 5280 ? `${Math.round(detectionRange / 5280)} mi` : `${detectionRange} ft`}`,
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Could not update detection range",
        variant: "destructive",
      });
    },
  });

  const { data: connections } = useQuery<ConnectionWithUser[]>({
    queryKey: ["/api/connections"],
  });

  const { data: conversations } = useQuery({
    queryKey: ["/api/conversations"],
  });

  const connectionsData = connections || [];
  const conversationsData = (conversations as any[]) || [];

  // Mock demographics data (in real app, this would come from API)
  const demographics = {
    male: 45,
    female: 40,
    other: 15,
  };

  // Calculate key metrics
  const totalConnections = connectionsData.filter(c => c.status === 'accepted').length;
  const pendingRequests = connectionsData.filter(c => c.status === 'pending').length;
  const activeChats = conversationsData.filter((c: any) => {
    const lastMessageTime = new Date(c.lastMessageTime);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return lastMessageTime > dayAgo;
  }).length;

  // Get today's stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayConnections = connectionsData.filter((c: any) => {
    const createdAt = new Date(c.createdAt);
    return createdAt >= today;
  }).length;

  // Calculate success rate (connections that led to conversations)
  const successRate = totalConnections > 0 
    ? Math.round((conversationsData.length / totalConnections) * 100)
    : 0;

  // Get response time (mock for now)
  const avgResponseTime = "< 5 min";

  // Get most active times (mock data for visualization)
  const peakHours = ["2PM - 5PM", "7PM - 9PM"];

  return (
    <div ref={scrollContainerRef} className="h-screen overflow-y-auto bg-background pb-20">
      <div className={`sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4 transition-transform duration-300 ${headerVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={onBack}
            data-testid="button-back-analytics"
            className="text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">Your Analytics</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Today's Highlights */}
        <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Today's Highlights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-3xl font-bold text-foreground">{todayConnections}</p>
                <p className="text-sm text-muted-foreground mt-1">New Connections</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground">{activeChats}</p>
                <p className="text-sm text-muted-foreground mt-1">Active Chats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Performance Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 rounded-full bg-primary/10 mb-3">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <p className="text-3xl font-bold text-foreground">{totalConnections}</p>
                <p className="text-sm text-muted-foreground mt-1">Total Network</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 rounded-full bg-chart-3/10 mb-3">
                  <MessageCircle className="w-6 h-6 text-chart-3" />
                </div>
                <p className="text-3xl font-bold text-foreground">{conversationsData.length}</p>
                <p className="text-sm text-muted-foreground mt-1">Conversations</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 rounded-full bg-chart-2/10 mb-3">
                  <Target className="w-6 h-6 text-chart-2" />
                </div>
                <p className="text-3xl font-bold text-foreground">{successRate}%</p>
                <p className="text-sm text-muted-foreground mt-1">Success Rate</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="p-3 rounded-full bg-chart-4/10 mb-3">
                  <Clock className="w-6 h-6 text-chart-4" />
                </div>
                <p className="text-2xl font-bold text-foreground">{avgResponseTime}</p>
                <p className="text-sm text-muted-foreground mt-1">Avg Response</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Engagement Level */}
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Your Engagement Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profile && (() => {
              const engagementScore = profile.engagementScore || 0;
              const currentLevel = getEngagementLevel(engagementScore);
              const nextLevel = getNextLevel(engagementScore);
              const progress = getProgressToNextLevel(engagementScore);
              
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-4xl">{currentLevel.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`text-2xl font-bold bg-gradient-to-r ${currentLevel.color} bg-clip-text text-transparent`}>
                              {currentLevel.name}
                            </p>
                            <span className="text-sm px-2 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">
                              Level {currentLevel.level}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {engagementScore} points
                          </p>
                        </div>
                      </div>
                      
                      {nextLevel && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-muted-foreground">
                              Progress to {nextLevel.name}
                            </p>
                            <p className="text-xs text-muted-foreground">{progress}%</p>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className={`bg-gradient-to-r ${currentLevel.color} h-2 rounded-full transition-all`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            {nextLevel.minScore - engagementScore} more points to reach {nextLevel.name}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Earn 10 points each time someone accepts your connection request!
                  </p>
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Peak Activity Times - Premium Feature */}
        <Card className={isPremium ? "" : "relative"}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Best Times to Network
              {!isPremium && (
                <span className="ml-auto text-xs px-2 py-1 rounded-full bg-primary/20 text-primary font-semibold">
                  Premium
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <div className={!isPremium ? "relative overflow-hidden" : ""}>
            <CardContent className={!isPremium ? "blur-sm select-none pointer-events-none" : ""}>
              <p className="text-sm text-muted-foreground mb-3">When you're most likely to connect:</p>
              <div className="space-y-2">
                {peakHours.map((time, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                    <div className="p-2 rounded-full bg-chart-3/10">
                      <Clock className="w-4 h-4 text-chart-3" />
                    </div>
                    <p className="font-medium text-foreground">{time}</p>
                  </div>
                ))}
              </div>
            </CardContent>
            {!isPremium && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="text-center p-4">
                  <p className="text-sm font-medium text-foreground mb-2">Unlock Premium Analytics</p>
                  <Button 
                    size="sm" 
                    className="bg-gradient-to-r from-primary to-chart-2"
                    onClick={onUpgrade}
                    data-testid="button-upgrade-times"
                  >
                    Upgrade Now
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Demographics - Premium Feature */}
        <Card className={isPremium ? "" : "relative"}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Network Demographics
              {!isPremium && (
                <span className="ml-auto text-xs px-2 py-1 rounded-full bg-primary/20 text-primary font-semibold">
                  Premium
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <div className={!isPremium ? "relative overflow-hidden" : ""}>
            <CardContent className={!isPremium ? "blur-sm select-none pointer-events-none" : ""}>
              <p className="text-sm text-muted-foreground mb-4">Gender distribution in your network:</p>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-foreground">Male</p>
                    <p className="text-sm text-muted-foreground">{demographics.male}%</p>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${demographics.male}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-foreground">Female</p>
                    <p className="text-sm text-muted-foreground">{demographics.female}%</p>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-chart-2 h-2 rounded-full transition-all"
                      style={{ width: `${demographics.female}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-foreground">Other</p>
                    <p className="text-sm text-muted-foreground">{demographics.other}%</p>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-chart-3 h-2 rounded-full transition-all"
                      style={{ width: `${demographics.other}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            {!isPremium && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="text-center p-4">
                  <p className="text-sm font-medium text-foreground mb-2">Unlock Premium Analytics</p>
                  <Button 
                    size="sm" 
                    className="bg-gradient-to-r from-primary to-chart-2"
                    onClick={onUpgrade}
                    data-testid="button-upgrade-demographics"
                >
                  Upgrade Now
                </Button>
              </div>
            </div>
            )}
          </div>
        </Card>

        {/* Networking Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Weekly Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground">New Connections</p>
                <p className="text-sm text-muted-foreground">{todayConnections}/10</p>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (todayConnections / 10) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground">Active Conversations</p>
                <p className="text-sm text-muted-foreground">{activeChats}/5</p>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-chart-2 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (activeChats / 5) * 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              Proximity Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium text-foreground">Location Updates</p>
                <p className="text-xs text-muted-foreground mt-0.5">Every 30 seconds</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                currentUser?.profile?.locationEnabled 
                  ? 'bg-chart-3/10 text-chart-3' 
                  : 'bg-destructive/10 text-destructive'
              }`}>
                {currentUser?.profile?.locationEnabled ? "Active" : "Inactive"}
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium text-foreground">Detection Range</p>
                <p className="text-xs text-muted-foreground mt-0.5">Click to adjust</p>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 px-2" data-testid="button-detection-range">
                    <SlidersHorizontal className="w-3 h-3 mr-1" />
                    {detectionRange >= 5280 
                      ? `${Math.round(detectionRange / 5280)} mi`
                      : `${detectionRange} ft`
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Detection Range</label>
                      <span className="text-sm font-medium text-primary">
                        {detectionRange >= 5280 
                          ? `${Math.round(detectionRange / 5280)} miles`
                          : `${detectionRange} feet`
                        }
                      </span>
                    </div>
                    <Slider
                      value={[distanceToSlider(detectionRange)]}
                      onValueChange={([value]) => {
                        setDetectionRange(sliderToDistance(value));
                      }}
                      min={0}
                      max={100}
                      step={1}
                      data-testid="slider-detection-range"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>50 ft</span>
                      <span>100 mi</span>
                    </div>
                    <Button 
                      onClick={() => {
                        updateRangeMutation.mutate(detectionRange);
                      }}
                      disabled={updateRangeMutation.isPending}
                      className="w-full"
                      data-testid="button-save-detection-range"
                    >
                      {updateRangeMutation.isPending ? "Saving..." : "Save Range"}
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>

        {/* Action Items */}
        {pendingRequests > 0 && (
          <Card className="border-2 border-chart-2/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Requests</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{pendingRequests}</p>
                  <p className="text-xs text-muted-foreground mt-1">Review your connections</p>
                </div>
                <div className="p-3 rounded-full bg-chart-2/10">
                  <Users className="w-6 h-6 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

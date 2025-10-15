import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Calendar, MapPin, Users, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatProximityDistance } from "@/lib/distanceUtils";
import { format } from "date-fns";
import type { Event } from "@shared/schema";

const EVENT_CATEGORIES = [
  "Conference",
  "Meetup",
  "Workshop",
  "Social",
  "Networking",
  "Hackathon",
  "Other"
];

export default function Events() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [formData, setFormData] = useState({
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
  });
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events/nearby"],
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/events", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/nearby"] });
      setCreateDialogOpen(false);
      setFormData({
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

  // Get user location when dialog opens
  useEffect(() => {
    if (createDialogOpen && !userLocation) {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => {
            toast({
              title: "Location required",
              description: "Please enable location services to create events.",
              variant: "destructive",
            });
            setCreateDialogOpen(false);
          }
        );
      } else {
        toast({
          title: "Location not supported",
          description: "Your device doesn't support location services.",
          variant: "destructive",
        });
        setCreateDialogOpen(false);
      }
    }
  }, [createDialogOpen, userLocation, toast]);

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
      ...formData,
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : null,
    });
  };

  const getEventTimeStatus = (startTime: Date) => {
    const now = new Date();
    const eventStart = new Date(startTime);
    const diffMs = eventStart.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffMs < 0) return "Started";
    if (diffHours < 1) return "Starting soon";
    if (diffHours < 24) return `In ${diffHours}h`;
    return `In ${diffDays}d`;
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b border-card-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
              Events
            </h1>
            <p className="text-sm text-muted-foreground">Discover nearby events</p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-create-event">
                <Plus className="w-4 h-4" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-card-border max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Title</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Event title"
                    data-testid="input-event-title"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Category</label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger data-testid="select-event-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Event description"
                    className="h-24"
                    data-testid="textarea-event-description"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Venue Name (Optional)</label>
                  <Input
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g., Tech Hub Conference Center"
                    data-testid="input-event-venue"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Address <span className="text-destructive">*</span></label>
                  <Input
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="123 Main St, City, State, ZIP"
                    data-testid="input-event-address"
                  />
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData.displayAddress}
                      onCheckedChange={(checked) => setFormData({ ...formData, displayAddress: checked })}
                      data-testid="switch-display-address-events"
                      id="display-address-events"
                    />
                    <Label htmlFor="display-address-events" className="text-sm cursor-pointer">
                      Display address publicly
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground">Uncheck if hosting a virtual event or prefer to keep location private</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Virtual Link (Optional)</label>
                  <Input
                    value={formData.virtualLink}
                    onChange={(e) => setFormData({ ...formData, virtualLink: e.target.value })}
                    placeholder="https://zoom.us/j/... or https://meet.google.com/..."
                    data-testid="input-event-virtual-link"
                  />
                  <p className="text-xs text-muted-foreground mt-1">For online or hybrid events</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-foreground">Start Time</label>
                    <Input
                      type="datetime-local"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      data-testid="input-event-start"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">End Time</label>
                    <Input
                      type="datetime-local"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      data-testid="input-event-end"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Max Attendees (Optional)</label>
                  <Input
                    type="number"
                    value={formData.maxAttendees}
                    onChange={(e) => setFormData({ ...formData, maxAttendees: e.target.value })}
                    placeholder="Leave empty for unlimited"
                    data-testid="input-event-max-attendees"
                  />
                </div>
                <Button 
                  onClick={handleCreateEvent} 
                  className="w-full"
                  disabled={createEventMutation.isPending || !formData.title || !formData.address || !formData.startTime || !formData.endTime || !userLocation}
                  data-testid="button-submit-event"
                >
                  {createEventMutation.isPending ? "Creating..." : !userLocation ? "Getting location..." : "Create Event"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Events List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-20">
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading events...</div>
        ) : events.length === 0 ? (
          <Card className="p-8 text-center bg-card border-card-border">
            <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No nearby events found</p>
            <p className="text-sm text-muted-foreground mt-1">Be the first to create one!</p>
          </Card>
        ) : (
          events.map((event) => (
            <Card key={event.id} className="p-4 bg-card border-card-border hover-elevate cursor-pointer" data-testid={`event-card-${event.id}`}>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{event.title}</h3>
                      <p className="text-xs text-primary font-medium">{event.category}</p>
                    </div>
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full whitespace-nowrap">
                      {getEventTimeStatus(event.startTime)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{event.description}</p>
                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(event.startTime), "MMM d, h:mm a")}
                    </div>
                    {event.venue && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate max-w-[150px]">{event.displayAddress ? event.venue : "Address hidden"}</span>
                      </div>
                    )}
                    {event.maxAttendees && (
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {event.maxAttendees} max
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

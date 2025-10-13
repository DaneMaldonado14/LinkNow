import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { X, SlidersHorizontal, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  MIN_DISTANCE_STEP, 
  MAX_DISTANCE_STEP, 
  stepToDistance, 
  distanceToStep, 
  getDistanceLabel 
} from "@/lib/distanceUtils";

interface FilterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
}

export interface FilterOptions {
  maxDistance: number;
  ageRange: [number, number];
  interests: string[];
}

const COMMON_INTERESTS = [
  "Tech", "Music", "Art", "Sports", "Travel", "Food",
  "Gaming", "Photography", "Fitness", "Reading", "Movies", "Coffee"
];

const ALL_INTERESTS = [
  "Tech", "Music", "Art", "Sports", "Travel", "Food",
  "Gaming", "Photography", "Fitness", "Reading", "Movies", "Coffee",
  "Cooking", "Hiking", "Yoga", "Dancing", "Writing", "Fashion",
  "Design", "Entrepreneurship", "Investing", "Crypto", "NFTs", "AI",
  "Meditation", "Podcasts", "Volunteering", "Pets", "Cars", "Motorcycles",
  "Cycling", "Running", "Swimming", "Basketball", "Soccer", "Tennis",
  "Golf", "Baseball", "Football", "Hockey", "Skateboarding", "Surfing",
  "Skiing", "Snowboarding", "Rock Climbing", "Camping", "Fishing", "Hunting",
  "Gardening", "Baking", "Wine Tasting", "Beer Brewing", "Mixology", "Tea",
  "Board Games", "Video Editing", "Film Making", "Acting", "Theater", "Comedy",
  "Stand-Up", "Magic", "Juggling", "Knitting", "Sewing", "Crafts",
  "DIY Projects", "Woodworking", "Pottery", "Painting", "Drawing", "Sculpture",
  "Architecture", "Interior Design", "Graphic Design", "UX Design", "Web Development",
  "App Development", "Data Science", "Machine Learning", "Robotics", "Astronomy",
  "Space Exploration", "Physics", "Chemistry", "Biology", "Zoology", "Marine Biology",
  "Environmental Science", "Climate Change", "Sustainability", "Renewable Energy", "Electric Vehicles",
  "Self-Driving Cars", "Drones", "VR", "AR", "3D Printing", "Blockchain",
  "Web3", "DeFi", "Metaverse", "Streaming", "Content Creation", "YouTube",
  "TikTok", "Instagram", "Twitter", "LinkedIn", "Networking", "Public Speaking",
  "Leadership", "Coaching", "Mentoring", "Teaching", "Education", "Learning",
  "Psychology", "Philosophy", "History", "Politics", "Economics", "Law",
  "Medicine", "Healthcare", "Nutrition", "Wellness", "Mental Health", "Therapy",
  "Mindfulness", "Spirituality", "Religion", "Martial Arts", "Boxing", "MMA",
  "CrossFit", "Pilates", "Zumba", "Spin Class", "Rowing", "Kayaking",
  "Sailing", "Scuba Diving", "Snorkeling", "Windsurfing", "Kitesurfing", "Paragliding",
  "Skydiving", "Bungee Jumping", "Rock Climbing", "Bouldering", "Mountain Biking", "Trail Running"
];

export default function FilterDialog({ isOpen, onClose, onApply, currentFilters }: FilterDialogProps) {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters);
  const [distanceStep, setDistanceStep] = useState(distanceToStep(currentFilters.maxDistance));
  const [showAllInterests, setShowAllInterests] = useState(false);

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    const defaultFilters: FilterOptions = {
      maxDistance: 500,
      ageRange: [18, 65],
      interests: [],
    };
    setFilters(defaultFilters);
    setDistanceStep(distanceToStep(500));
  };

  const handleDistanceChange = (step: number) => {
    setDistanceStep(step);
    setFilters(prev => ({ ...prev, maxDistance: stepToDistance(step) }));
  };

  const toggleInterest = (interest: string) => {
    setFilters(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  return (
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
            data-testid="filter-backdrop"
          />

          {/* Filter Panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 max-h-[80vh] bg-card rounded-t-3xl shadow-2xl z-50 overflow-hidden"
            data-testid="filter-dialog"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-primary/10 to-chart-2/10 animate-gradient border-b border-card-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold text-foreground">Filters</h2>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onClose}
                  data-testid="button-close-filter"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(80vh-140px)] p-6 space-y-6">
              {/* Distance Filter */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold text-foreground">Maximum Distance</Label>
                  <span className="text-sm font-medium text-primary">{getDistanceLabel(distanceStep)}</span>
                </div>
                <Slider
                  value={[distanceStep]}
                  onValueChange={([value]) => handleDistanceChange(value)}
                  min={MIN_DISTANCE_STEP}
                  max={MAX_DISTANCE_STEP}
                  step={1}
                  data-testid="slider-distance"
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>50 ft</span>
                  <span>100 mi</span>
                </div>
              </div>

              {/* Age Range Filter */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold text-foreground">Age Range</Label>
                  <span className="text-sm font-medium text-primary">
                    {filters.ageRange[0]} - {filters.ageRange[1]}
                  </span>
                </div>
                <Slider
                  value={filters.ageRange}
                  onValueChange={(values) => setFilters(prev => ({ ...prev, ageRange: values as [number, number] }))}
                  min={18}
                  max={65}
                  step={1}
                  data-testid="slider-age"
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>18</span>
                  <span>65</span>
                </div>
              </div>

              {/* Interests Filter */}
              <div className="space-y-3">
                <Label className="text-base font-semibold text-foreground">Interest-Based Matching</Label>
                <p className="text-sm text-muted-foreground">Select interests to match</p>
                <div className="flex flex-wrap gap-2">
                  {COMMON_INTERESTS.map((interest) => (
                    <Badge
                      key={interest}
                      variant={filters.interests.includes(interest) ? "default" : "outline"}
                      className={`cursor-pointer transition-all ${
                        filters.interests.includes(interest)
                          ? "bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white"
                          : ""
                      }`}
                      onClick={() => toggleInterest(interest)}
                      data-testid={`badge-interest-${interest.toLowerCase()}`}
                    >
                      {interest}
                    </Badge>
                  ))}
                  <Badge
                    variant="outline"
                    className="cursor-pointer transition-all border-primary text-primary hover:bg-primary/10"
                    onClick={() => setShowAllInterests(true)}
                    data-testid="badge-view-all-interests"
                  >
                    View All
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Badge>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-0 bg-card border-t border-card-border p-4 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleReset}
                data-testid="button-reset-filters"
              >
                Reset
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-primary to-chart-2 animate-gradient"
                onClick={handleApply}
                data-testid="button-apply-filters"
              >
                Apply Filters
              </Button>
            </div>
          </motion.div>
        </>
      )}

      {/* All Interests Dialog */}
      <Dialog open={showAllInterests} onOpenChange={setShowAllInterests}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">All Interests</DialogTitle>
          </DialogHeader>
          <div className="flex flex-wrap gap-2 p-4">
            {ALL_INTERESTS.map((interest) => (
              <Badge
                key={interest}
                variant={filters.interests.includes(interest) ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  filters.interests.includes(interest)
                    ? "bg-gradient-to-r from-primary to-chart-2 animate-gradient text-white"
                    : ""
                }`}
                onClick={() => toggleInterest(interest)}
                data-testid={`badge-all-interest-${interest.toLowerCase()}`}
              >
                {interest}
              </Badge>
            ))}
          </div>
          <div className="flex justify-end gap-3 p-4 border-t">
            <Button
              variant="outline"
              onClick={() => setShowAllInterests(false)}
              data-testid="button-close-all-interests"
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AnimatePresence>
  );
}

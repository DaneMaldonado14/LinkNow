import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FEEDBACK_CATEGORIES = [
  "Bug Report",
  "Feature Request",
  "General Feedback",
  "Other",
];

export default function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const { toast } = useToast();

  const submitFeedbackMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/feedback", {
        userEmail: email,
        category,
        message,
      });
    },
    onSuccess: () => {
      toast({
        title: "Feedback submitted. Thank you!",
        description: "We appreciate your input and will review it soon.",
      });
      onOpenChange(false);
      setEmail("");
      setCategory(FEEDBACK_CATEGORIES[0]);
      setMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = () => {
    if (!email.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide your email address",
        variant: "destructive",
      });
      return;
    }

    if (!validateEmail(email)) {
      toast({
        title: "Invalid email",
        description: "Please provide a valid email address",
        variant: "destructive",
      });
      return;
    }

    if (!message.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide your feedback message",
        variant: "destructive",
      });
      return;
    }

    if (message.trim().length < 10) {
      toast({
        title: "Message too short",
        description: "Please provide at least 10 characters",
        variant: "destructive",
      });
      return;
    }

    submitFeedbackMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-feedback">Send Feedback</DialogTitle>
          <DialogDescription>
            Help us improve LinkNow by sharing your thoughts and suggestions
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="feedback-email" className="text-base font-medium">
              Your Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="feedback-email"
              type="email"
              data-testid="input-feedback-email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label className="text-base font-medium">
              Category <span className="text-destructive">*</span>
            </Label>
            <RadioGroup value={category} onValueChange={setCategory} className="mt-3 space-y-2">
              {FEEDBACK_CATEGORIES.map((cat) => (
                <div key={cat} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={cat}
                    id={`feedback-category-${cat}`}
                    data-testid={`radio-feedback-category-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                  />
                  <Label htmlFor={`feedback-category-${cat}`} className="font-normal cursor-pointer">
                    {cat}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="feedback-message" className="text-base font-medium">
              Message <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="feedback-message"
              data-testid="textarea-feedback-message"
              placeholder="Tell us what you think..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2 min-h-[120px] resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Minimum 10 characters
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="button-cancel-feedback"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitFeedbackMutation.isPending}
              className="flex-1"
              data-testid="button-submit-feedback"
            >
              {submitFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import { ArrowLeft, Mail, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface ContactSupportProps {
  onBack: () => void;
}

export default function ContactSupport({ onBack }: ContactSupportProps) {
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!category || !subject || !message || !email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    // Simulate sending support request
    setTimeout(() => {
      toast({
        title: "Message Sent",
        description: "Our support team will get back to you within 24 hours",
      });
      setSubject("");
      setCategory("");
      setMessage("");
      setEmail("");
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background overflow-y-auto pb-20">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="text-white hover:bg-white/20"
            data-testid="button-back-contact"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Contact Support
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <MessageSquare className="w-16 h-16 mx-auto text-primary" />
          <h2 className="text-xl font-semibold text-foreground">How can we help?</h2>
          <p className="text-sm text-muted-foreground">
            Our support team typically responds within 24 hours
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Send us a message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="support-email" className="text-foreground">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="support-email"
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-support-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-category" className="text-foreground">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="support-category" data-testid="select-support-category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical Issue</SelectItem>
                  <SelectItem value="account">Account & Billing</SelectItem>
                  <SelectItem value="safety">Safety & Privacy</SelectItem>
                  <SelectItem value="feature">Feature Request</SelectItem>
                  <SelectItem value="bug">Report a Bug</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-subject" className="text-foreground">
                Subject <span className="text-destructive">*</span>
              </Label>
              <Input
                id="support-subject"
                placeholder="Brief description of your issue"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                data-testid="input-support-subject"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-message" className="text-foreground">
                Message <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="support-message"
                placeholder="Please describe your issue in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                data-testid="textarea-support-message"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-primary to-chart-2 animate-gradient"
              data-testid="button-submit-support"
            >
              {isSubmitting ? (
                "Sending..."
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">Email us directly</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  For urgent matters, you can reach us at:
                </p>
                <a
                  href="mailto:support@linknow.app"
                  className="text-sm text-primary hover:underline"
                  data-testid="link-support-email"
                >
                  support@linknow.app
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-secondary/30 rounded-lg p-4 border border-card-border">
          <p className="text-xs text-muted-foreground text-center">
            <strong>Note:</strong> By contacting support, you agree to our{" "}
            <span className="text-primary">Privacy Policy</span> and{" "}
            <span className="text-primary">Terms of Service</span>
          </p>
        </div>
      </div>
    </div>
  );
}

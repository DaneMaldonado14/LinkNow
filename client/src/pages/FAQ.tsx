import { useState } from "react";
import { ArrowLeft, Search, ChevronRight, Rocket, Zap, Lock, Calendar, CreditCard, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface FAQProps {
  onBack: () => void;
  onTopicClick?: (topicId: string) => void;
}

export const faqTopics = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Learn the basics of using LinkNow",
    icon: Rocket,
    questions: [
      {
        q: "What is LinkNow?",
        a: "LinkNow is a GPS-based proximity social networking app that helps you connect with people nearby in real-time. Whether you're at a conference, event, or just exploring your area, LinkNow makes it easy to discover and connect with interesting people around you."
      },
      {
        q: "How do I create an account?",
        a: "Simply download the app and sign up with your email. You'll need to create a profile with your basic information, interests, and preferences. Make sure to enable location services to get the full LinkNow experience."
      },
      {
        q: "Is my location shared with everyone?",
        a: "No. You control your privacy settings. You can choose to be visible to everyone, only to friends, or to people with mutual interests. You can also disable location sharing at any time in Settings."
      }
    ]
  },
  {
    id: "features",
    title: "Features & Functionality",
    description: "Discover all LinkNow features",
    icon: Zap,
    questions: [
      {
        q: "How does proximity matching work?",
        a: "LinkNow uses GPS to find people within your specified distance range (50 feet to 100 miles). You can adjust this range in your settings. The app shows you people nearby and allows you to send connection requests to those you'd like to meet."
      },
      {
        q: "What are the subscription tiers?",
        a: "We offer three tiers: Basic (Free) with essential features, Standard with enhanced visibility and more connection requests, and Pro with unlimited features, priority support, and exclusive badges."
      },
      {
        q: "How do I send messages?",
        a: "You can only message people you're connected with. Once someone accepts your connection request, you can start chatting in real-time. Navigate to the Messages tab to view all your conversations."
      },
      {
        q: "What are engagement scores?",
        a: "Engagement scores reflect your activity and interactions on the platform. You earn points by completing your profile, making connections, attending events, and being active. Higher scores can increase your visibility."
      }
    ]
  },
  {
    id: "privacy-safety",
    title: "Privacy & Safety",
    description: "Protect yourself and stay safe",
    icon: Lock,
    questions: [
      {
        q: "How do I block someone?",
        a: "Go to their profile, tap the three dots menu, and select 'Block User'. Blocked users cannot see your profile, send you messages, or view your location."
      },
      {
        q: "How do I report inappropriate behavior?",
        a: "Tap the three dots on any user's profile and select 'Report'. Choose the appropriate category, provide details, and submit. Our team reviews all reports within 24 hours."
      },
      {
        q: "Can I hide my profile temporarily?",
        a: "Yes. Go to Settings > Privacy and toggle 'Visibility Mode' to control who can see your profile. You can also disable location sharing to prevent appearing in nearby searches."
      },
      {
        q: "What data does LinkNow collect?",
        a: "We collect only the data necessary to provide our services: your profile information, location data (when enabled), messages, and usage analytics. See our Privacy Policy for complete details."
      }
    ]
  },
  {
    id: "events",
    title: "Events",
    description: "Create and discover nearby events",
    icon: Calendar,
    questions: [
      {
        q: "How do I create an event?",
        a: "On the Discover page, tap the '+' button in the Events section. Fill in the event details, set the location (physical or virtual), and publish. Others nearby will see your event and can RSVP."
      },
      {
        q: "Can I make my event private?",
        a: "Yes. When creating an event, you can toggle the privacy setting to hide the exact address. This is useful for virtual events or when you want to share the location only with confirmed attendees."
      },
      {
        q: "How do I find events near me?",
        a: "Events are shown in the Discover page below the proximity map. You can filter events by distance (10-100 miles) and category. Tap any event card to see full details and RSVP."
      }
    ]
  },
  {
    id: "account-billing",
    title: "Account & Billing",
    description: "Manage your account and subscription",
    icon: CreditCard,
    questions: [
      {
        q: "How do I cancel my subscription?",
        a: "Go to Settings > Premium Subscription and tap 'Manage Subscription'. You can downgrade or cancel at any time. Your subscription remains active until the end of the billing period."
      },
      {
        q: "How do I delete my account?",
        a: "Go to Settings > Account Management > Delete Account. This action is permanent and will remove all your data, messages, connections, and location history."
      },
      {
        q: "Can I change my username?",
        a: "Yes. Go to Edit Profile and update your username. Note that usernames must be unique and can only contain letters, numbers, and underscores."
      },
      {
        q: "I forgot my password. How do I reset it?",
        a: "On the login screen, tap 'Forgot Password'. Enter your email address and we'll send you a password reset link. Check your spam folder if you don't see it within a few minutes."
      }
    ]
  },
  {
    id: "technical",
    title: "Technical Issues",
    description: "Troubleshoot common problems",
    icon: Wrench,
    questions: [
      {
        q: "Why can't I see people nearby?",
        a: "Make sure location services are enabled for LinkNow in your device settings. Also check that Location is enabled in the app Settings. If the issue persists, try closing and reopening the app."
      },
      {
        q: "My messages aren't sending. What should I do?",
        a: "Check your internet connection. If you're on cellular data, make sure you have a stable signal. Try switching between WiFi and cellular. If the problem continues, contact support."
      },
      {
        q: "The app keeps crashing. How do I fix this?",
        a: "First, try force closing and reopening the app. If that doesn't work, check for updates in the App Store. As a last resort, uninstall and reinstall the app. Contact support if the issue persists."
      },
      {
        q: "How do I update the app?",
        a: "Visit the App Store or Google Play Store, search for LinkNow, and tap 'Update' if an update is available. We recommend enabling automatic updates in your device settings."
      }
    ]
  }
];

export default function FAQ({ onBack, onTopicClick }: FAQProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTopics = faqTopics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.questions.some(q => 
      q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.a.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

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
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Help Center
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-foreground">How can we help you?</h2>
          <p className="text-sm text-muted-foreground">
            Search for answers or browse topics below
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search for help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-faq-search"
          />
        </div>

        {/* Topics List */}
        <div className="space-y-3">
          {filteredTopics.map((topic) => (
            <Card
              key={topic.id}
              className="p-4 hover-elevate cursor-pointer transition-all"
              onClick={() => onTopicClick?.(topic.id)}
              data-testid={`faq-topic-${topic.id}`}
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <topic.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">{topic.title}</h3>
                  <p className="text-sm text-muted-foreground">{topic.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {topic.questions.length} {topic.questions.length === 1 ? 'question' : 'questions'}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          ))}
        </div>

        {filteredTopics.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
            <p className="text-sm text-muted-foreground mt-2">Try a different search term</p>
          </div>
        )}
      </div>
    </div>
  );
}

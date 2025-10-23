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
        a: "Simply download the app and sign up with your phone number and email. You'll need to create a profile with your basic information, interests, and preferences. Make sure to enable location services to get the full LinkNow experience."
      },
      {
        q: "Is my location shared with everyone?",
        a: "If location sharing is enabled, people nearby using the app will be able to see your profile within the set distance range. You can disable location sharing at any time in Settings."
      },
      {
        q: "How do I enable location services?",
        a: "Go to your device Settings > Privacy > Location Services, then find LinkNow and set it to 'While Using' or 'Always'. Within the app, go to Settings > Location and toggle on 'Enable Location Tracking' to start discovering nearby users."
      },
      {
        q: "What age do I need to be to use LinkNow?",
        a: "You must be at least 18 years old to create a LinkNow account. We require age verification during the sign-up process to ensure a safe community for all users."
      },
      {
        q: "Can I use LinkNow without sharing my location?",
        a: "While you can browse the app with location disabled, most features like proximity matching and discovering nearby users require location access. You can temporarily disable location in Settings if needed."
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
        a: "LinkNow uses GPS to find people within your selected distance range (50 feet to 100 miles). It then matches you with nearby users who share your interests, making it easier to connect with those you'd like to meet."
      },
      {
        q: "What are the subscription tiers?",
        a: "We offer three tiers: Basic (Free) with essential features, Premium (Weekly) with full access to all features, and Pro (Monthly), which offers the same Premium benefits with a monthly billing option."
      },
      {
        q: "How do I send messages?",
        a: "You can only message people you're connected with. Once someone accepts your connection request, you can start chatting in real-time. Navigate to the Messages tab to view all your conversations."
      },
      {
        q: "What are engagement scores?",
        a: "Engagement scores reflect your activity and interactions on the platform. You earn points by completing your profile, making connections, and being active. Higher scores can increase your credibility and visibility."
      },
      {
        q: "How do connection requests work?",
        a: "Tap the 'Connect' button on someone's profile to send a connection request. They'll receive a notification and can accept or decline. Once accepted, both of you gain 10 engagement points and can start messaging each other."
      },
      {
        q: "What's the difference between grid and map view?",
        a: "Grid view shows nearby users as profile cards in a scrollable list, while map view displays users as pins on an interactive map. You can toggle between views using the button in the top right of the Discover page."
      },
      {
        q: "Can I filter users by interests?",
        a: "Yes. In the Discover page, use the filter button to adjust distance range, age preferences, and select specific interests. Users matching your criteria will be prioritized in your nearby results."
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
        a: "Yes. Go to Settings > Location and toggle 'Auto-Hide Profile' to control who can see your profile. You can also disable location sharing to prevent appearing in nearby searches."
      },
      {
        q: "What data does LinkNow collect?",
        a: "We collect only the data necessary to provide our services: your profile information, location data (when enabled), messages, and usage analytics. See our Privacy Policy for complete details."
      },
      {
        q: "What happens when I block someone?",
        a: "Blocking is mutual and permanent. You and the blocked user won't see each other's profiles, can't send messages, and won't appear in each other's discovery results. Previous conversations are hidden but not deleted."
      },
      {
        q: "Can blocked users see my old messages?",
        a: "No. When you block someone, all previous conversations with them become hidden from both sides. However, the messages are stored in our system for safety purposes in case of investigations."
      },
      {
        q: "How do I control who can message me?",
        a: "Go to Settings > Privacy > Message Settings. You can choose between 'Anyone' (all users can message you after connecting) or 'Friends' (only accepted connections can message you)."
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
      },
      {
        q: "Can I edit an event after creating it?",
        a: "Yes. Open the event details, tap the three dots menu, and select 'Edit Event'. You can update the title, description, time, and location. Attendees will be notified of significant changes."
      },
      {
        q: "How do I invite specific friends to my private event?",
        a: "When creating a private event, you'll see an 'Invite Friends' option. Select friends from your connections list, and they'll receive a notification. Only invited friends can see and attend private events."
      },
      {
        q: "What categories are available for events?",
        a: "LinkNow supports various event categories including Social, Professional, Sports, Arts & Culture, Food & Dining, Education, and Networking. Choose the category that best fits your event when creating it."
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
      },
      {
        q: "Will I be charged if I upgrade to Premium?",
        a: "Yes. Premium costs $4.99/week and Pro costs $15.99/month. You'll be charged immediately upon upgrade. You can cancel anytime, but no refunds are provided for partial periods."
      },
      {
        q: "How do I change my email address?",
        a: "Go to Settings > Account Settings > Email Address. Enter your new email and verify it through the confirmation link we send. Your old email will be replaced once verified."
      },
      {
        q: "Can I recover a deleted account?",
        a: "No. Account deletion is permanent and cannot be undone. All data is erased from our systems within 30 days. You'll need to create a new account if you wish to use LinkNow again."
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
      },
      {
        q: "Why is my location showing incorrectly?",
        a: "GPS accuracy can vary. Make sure you're outdoors or near a window for better signal. Close and reopen the app to refresh your location. If using WiFi, your location may be less accurate than on cellular."
      },
      {
        q: "How much data does LinkNow use?",
        a: "LinkNow uses minimal data - approximately 5-15MB per hour of active use. Location updates and messaging use very little data. Viewing photos and profiles uses more. You can reduce usage by connecting to WiFi when possible."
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

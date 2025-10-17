import { ArrowLeft, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQProps {
  onBack: () => void;
}

const faqs = [
  {
    category: "Getting Started",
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
    category: "Features & Functionality",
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
    category: "Privacy & Safety",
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
    category: "Events",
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
    category: "Account & Billing",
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
    category: "Technical Issues",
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
        a: "First, make sure you have the latest version of the app. Try force-closing the app and restarting your device. If crashes persist, uninstall and reinstall the app, or contact support."
      },
      {
        q: "How do I update the app?",
        a: "Go to your device's app store (App Store for iOS, Google Play for Android), search for LinkNow, and tap Update if an update is available. We recommend enabling automatic updates."
      }
    ]
  }
];

export default function FAQ({ onBack }: FAQProps) {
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
            data-testid="button-back-faq"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            FAQ
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
          <p className="text-sm text-muted-foreground">
            Find answers to common questions about LinkNow
          </p>
        </div>

        {faqs.map((category, idx) => (
          <Card key={idx}>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">{category.category}</h3>
              <Accordion type="single" collapsible className="w-full">
                {category.questions.map((faq, qIdx) => (
                  <AccordionItem key={qIdx} value={`${idx}-${qIdx}`}>
                    <AccordionTrigger className="text-left text-foreground hover:no-underline">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Still have questions?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Our support team is here to help
            </p>
            <Button
              onClick={onBack}
              variant="default"
              data-testid="button-contact-support-faq"
            >
              Contact Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

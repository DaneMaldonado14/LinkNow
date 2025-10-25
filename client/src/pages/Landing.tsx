import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Users,
  MessageCircle,
  Download,
  ChevronDown,
  Sparkles,
  Shield,
  Zap,
  Globe,
  Heart,
  TrendingUp,
  Clock,
  Target,
  Award,
  Briefcase,
  GraduationCap,
  Plane,
  Menu,
  X,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface LandingProps {
  onShowAuth: () => void;
}

export default function Landing({ onShowAuth }: LandingProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shineVisible, setShineVisible] = useState(false);
  const premiumRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      window.location.href = "/";
    }
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !shineVisible) {
            setShineVisible(true);
          }
        });
      },
      { threshold: 0.1 },
    );

    if (premiumRef.current) {
      observer.observe(premiumRef.current);
    }

    return () => {
      if (premiumRef.current) {
        observer.unobserve(premiumRef.current);
      }
    };
  }, [shineVisible]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block p-4 rounded-full bg-gradient-to-r from-primary to-chart-2 animate-spin mb-4">
            <MapPin className="w-12 h-12 text-white" />
          </div>
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 animate-gradient">
      <div className="container mx-auto px-4 py-4 max-w-6xl">
        {/* Navigation */}
        <nav className="flex justify-end items-center gap-4 py-4">
          {/* Desktop Navigation - hidden on mobile */}
          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("about-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-sm"
              data-testid="link-about"
            >
              About
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("premium-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-sm"
              data-testid="link-premium"
            >
              Premium Features
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-sm"
              data-testid="link-contact-nav"
            >
              <a href="/contact.html">Contact</a>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-sm"
              data-testid="link-help-nav"
            >
              <a href="/help.html">Help Center</a>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm"
                  data-testid="button-policies-dropdown"
                >
                  Policies
                  <ChevronDown className="w-4 h-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem
                  onClick={() => window.open("/terms.html", "_blank")}
                  data-testid="dropdown-item-terms"
                >
                  Terms of Service
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open("/privacy.html", "_blank")}
                  data-testid="dropdown-item-privacy"
                >
                  Privacy Policy
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open("/guidelines.html", "_blank")}
                  data-testid="dropdown-item-guidelines"
                >
                  Community Guidelines
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open("/safety.html", "_blank")}
                  data-testid="dropdown-item-safety"
                >
                  Safety Center
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="sm"
              className="text-sm"
              data-testid="button-download"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>

          {/* Mobile Hamburger Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                data-testid="button-mobile-menu"
              >
                <Menu className="w-8 h-8" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 mt-8">
                <Button
                  variant="ghost"
                  className="justify-start"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    setTimeout(() => {
                      document
                        .getElementById("about-section")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }, 300);
                  }}
                  data-testid="mobile-link-about"
                >
                  About
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    setTimeout(() => {
                      document
                        .getElementById("premium-section")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }, 300);
                  }}
                  data-testid="mobile-link-premium"
                >
                  Premium Features
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start"
                  asChild
                  data-testid="mobile-link-contact"
                >
                  <a href="/contact.html">Contact</a>
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start"
                  asChild
                  data-testid="mobile-link-help"
                >
                  <a href="/help.html">Help Center</a>
                </Button>
                <div className="border-t border-border pt-4 mt-2">
                  <p className="text-sm font-semibold text-muted-foreground mb-2 px-3">
                    Policies
                  </p>
                  <Button
                    variant="ghost"
                    className="justify-start w-full"
                    onClick={() => window.open("/terms.html", "_blank")}
                    data-testid="mobile-link-terms"
                  >
                    Terms of Service
                  </Button>
                  <Button
                    variant="ghost"
                    className="justify-start w-full"
                    onClick={() => window.open("/privacy.html", "_blank")}
                    data-testid="mobile-link-privacy"
                  >
                    Privacy Policy
                  </Button>
                  <Button
                    variant="ghost"
                    className="justify-start w-full"
                    onClick={() => window.open("/guidelines.html", "_blank")}
                    data-testid="mobile-link-guidelines"
                  >
                    Community Guidelines
                  </Button>
                  <Button
                    variant="ghost"
                    className="justify-start w-full"
                    onClick={() => window.open("/safety.html", "_blank")}
                    data-testid="mobile-link-safety"
                  >
                    Safety Center
                  </Button>
                </div>
                <Button
                  variant="default"
                  className="mt-4"
                  data-testid="mobile-button-download"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </nav>

        {/* Hero Section - Desktop Two-Column Layout */}
        <div className="grid md:grid-cols-2 gap-8 items-center py-6 mb-8">
          {/* LEFT: Login Section */}
          <div className="order-2 md:order-1">
            <div className="max-w-md mx-auto md:mx-0">
              <h2 className="text-2xl font-bold mb-6 text-foreground text-center">
                Log In to LinkNow
              </h2>
              <div className="space-y-4 flex flex-col items-center">
                <Button
                  size="lg"
                  className="text-xl px-10 py-5 bg-gradient-to-r from-primary to-chart-2 animate-gradient hover:opacity-90"
                  onClick={onShowAuth}
                  data-testid="button-login"
                >
                  Login Now
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Secure and encrypted authentication
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Logo and Tagline */}
          <div className="text-center order-1 md:order-2">
            <div className="logo-container mb-6">
              <h1 className="text-5xl md:text-7xl font-bold text-primary md:bg-gradient-to-r md:from-primary md:via-chart-2 md:to-primary md:animate-gradient md:bg-clip-text md:text-transparent animate-fade-in-scale">
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0s" }}
                >
                  L
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.1s" }}
                >
                  i
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.2s" }}
                >
                  n
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.3s" }}
                >
                  k
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.4s" }}
                >
                  N
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.5s" }}
                >
                  o
                </span>
                <span
                  className="logo-letter inline-block"
                  style={{ animationDelay: "0.6s" }}
                >
                  w
                </span>
              </h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-md mx-auto">
              {t("onboarding.tagline")}
            </p>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="p-6 rounded-lg bg-card border border-border hover-pop">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Privacy First
            </h3>
            <p className="text-sm text-muted-foreground">
              Your exact location is never shared. We only show approximate
              distance to protect your privacy while keeping you connected
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card border border-border hover-pop">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Smart Matching
            </h3>
            <p className="text-sm text-muted-foreground">
              Connect based on your interests, networking goals, and preferences
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card border border-border hover-pop">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Real-time
            </h3>
            <p className="text-sm text-muted-foreground">
              See who's around you right now and send connection requests
            </p>
          </div>
        </div>

        {/* App Information Section - Scrollable */}
        <div className="mt-12 space-y-12" id="about-section">
          {/* Section Title */}
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient bg-clip-text text-transparent">
              Why LinkNow?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The future of proximity-based networking is here. Connect with the
              right people at the right time, right where you are.
            </p>
          </div>

          {/* Feature Grid 1 */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-lg bg-gradient-to-br from-primary/10 to-chart-2/10 border border-primary/20 hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Discover Nearby Connections
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Find and connect with others who share your interests in
                    real-time. Perfect for conferences, events, or exploring
                    your surroundings.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-lg bg-gradient-to-br from-chart-2/10 to-primary/10 border border-chart-2/20 hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-chart-2/20 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-chart-2" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Your Privacy, Protected
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your exact location is never shared—only your approximate
                    proximity. Control who can see you and message you with
                    flexible privacy settings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Grid 2 */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-lg bg-card border border-border hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Instant Messaging
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Start chatting immediately after connecting. Share ideas,
                    coordinate meetups, and build lasting relationships.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-lg bg-card border border-border hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                  <Globe className="w-6 h-6 text-chart-2" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Smart Search & Filtering
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Search for people with specific interests, skills, or
                    backgrounds. Results ranked by proximity and shared
                    interests.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Grid 3 */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-lg bg-card border border-border hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Interest-Based Matching
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Choose from a variety of interests to personalize your
                    profile. Smart matching connects you with users who share
                    your passions.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-lg bg-card border border-border hover-pop">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-chart-2" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Events & Gatherings
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Create and discover local events. From networking events to
                    casual meetups, coordinate gatherings and track attendance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Feature Grid 4 */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 hover-pop">
              <Clock className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Real-Time Activity
              </h3>
              <p className="text-sm text-muted-foreground">
                Discover when others are active and ready to connect. Our
                activity indicators help show you the best times to reach out
                and start a conversation.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-gradient-to-br from-chart-2/10 to-transparent border border-chart-2/20 hover-pop">
              <Target className="w-8 h-8 text-chart-2 mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Customizable Radius
              </h3>
              <p className="text-sm text-muted-foreground">
                Adjust your discovery radius from 50 feet to 100 miles. Perfect
                for both intimate local networking and broader regional
                connections.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 hover-pop">
              <Award className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Student Verification
              </h3>
              <p className="text-sm text-muted-foreground">
                Students can verify their .edu email to display a verified badge
                on their profile, making academic networking seamless.
              </p>
            </div>
          </div>

          {/* Use Cases Section */}
          <div className="mt-16 p-10 rounded-lg bg-gradient-to-r from-primary/10 via-chart-2/10 to-primary/10 border border-primary/20">
            <h2 className="text-2xl font-bold text-center text-foreground mb-8">
              Perfect For Every Scenario
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-muted-foreground">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground">
                    Conferences & Events
                  </h4>
                </div>
                <p className="text-sm leading-relaxed">
                  Navigate large events with ease. Find speakers, attendees with
                  similar interests, and coordinate meetups in real-time. Never
                  leave a conference without making valuable connections.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-5 h-5 text-chart-2" />
                  <h4 className="font-semibold text-foreground">
                    Professional Networking
                  </h4>
                </div>
                <p className="text-sm leading-relaxed">
                  Expand your professional network locally. Connect with
                  entrepreneurs, investors, and industry professionals in your
                  area. Build valuable business relationships that matter.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground">
                    Campus Connections
                  </h4>
                </div>
                <p className="text-sm leading-relaxed">
                  Students can discover classmates, study groups, and campus
                  organizations. Verify your student status and connect with
                  verified peers across your university.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="w-5 h-5 text-chart-2" />
                  <h4 className="font-semibold text-foreground">
                    Travel & Exploration
                  </h4>
                </div>
                <p className="text-sm leading-relaxed">
                  Exploring a new city? Find locals and fellow travelers who
                  share your interests. Get insider tips, discover hidden gems,
                  and make friends wherever you go.
                </p>
              </div>
            </div>
          </div>

          {/* Premium Features Available */}
          <div
            id="premium-section"
            ref={premiumRef}
            className={`mt-16 p-10 rounded-lg border border-primary/20 ${shineVisible ? "shine-effect" : ""}`}
            style={{
              background:
                "linear-gradient(135deg, #000000 0%, #0a0015 50%, #000000 100%)",
            }}
          >
            <div className="text-center max-w-3xl mx-auto">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary animate-sparkle" />
              <h2 className="text-3xl font-bold mb-4 text-foreground">
                Premium Features Available
              </h2>
              {/* Desktop description */}
              <p className="hidden md:block text-lg mb-6 text-muted-foreground">
                Unlock exclusive premium features like Advanced Analytics,
                Interest-Based Matching, and Profile Boost to elevate your
                visibility, connect with the right people, and make every
                interaction count.
              </p>
              {/* Desktop horizontal list */}
              <div className="hidden md:flex flex-wrap justify-center gap-4 text-sm text-muted-foreground mb-6">
                <span>✓ Unlimited Connections</span>
                <span>✓ Advanced Analytics</span>
                <span>✓ Priority Support</span>
                <span>✓ Profile Boost</span>
              </div>
              {/* Mobile vertical list */}
              <div className="md:hidden flex flex-col items-start max-w-xs mx-auto gap-2 text-sm text-muted-foreground mb-6">
                <span>✓ Unlimited Discovery</span>
                <span>✓ Advanced Analytics</span>
                <span>✓ Interest-Based Filtering</span>
                <span>✓ Profile Boost</span>
                <span>✓ Premium Badge</span>
                <span>✓ Ad-Free Experience</span>
                <span>✓ Rich Media Sharing</span>
                <span>✓ Enhanced Insights</span>
              </div>
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-chart-2 text-white hover:opacity-90"
                onClick={onShowAuth}
                data-testid="button-get-started-premium"
              >
                Get Started with Premium
              </Button>
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-16 text-center pb-16">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Ready to Connect?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of professionals, students, and creators today.
            </p>
            <Button
              size="lg"
              className="text-lg px-10 py-6 bg-gradient-to-r from-primary to-chart-2 animate-gradient hover:opacity-90"
              onClick={onShowAuth}
              data-testid="button-login-bottom"
            >
              Join LinkNow
            </Button>
            <p className="text-sm text-muted-foreground mt-5">
              Free to start. No credit card required.
            </p>
          </div>

          {/* Footer */}
          <div className="border-t border-border pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-center md:text-left">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">LinkNow</strong> -
                  Proximity-Based Social Networking
                </p>
                <p className="text-sm text-muted-foreground">
                  Email:{" "}
                  <a
                    href="mailto:support@linknowapp.com"
                    className="text-primary hover:underline"
                  >
                    support@linknowapp.com
                  </a>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Secure and encrypted authentication
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <a
                  href="/terms.html"
                  className="hover:text-primary transition-colors"
                >
                  Terms
                </a>
                <a
                  href="/privacy.html"
                  className="hover:text-primary transition-colors"
                >
                  Privacy
                </a>
                <a
                  href="/help.html"
                  className="hover:text-primary transition-colors"
                >
                  Help
                </a>
                <a
                  href="/contact.html"
                  className="hover:text-primary transition-colors"
                >
                  Contact
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

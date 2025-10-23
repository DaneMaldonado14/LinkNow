import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { MapPin, Users, MessageCircle, Download, ChevronDown, Shield, Zap, Globe, Heart, Clock, Menu, X } from "lucide-react";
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
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      window.location.reload();
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block p-4 rounded-full bg-gradient-to-r from-primary to-chart-2 animate-spin mb-4">
            <MapPin className="w-12 h-12 text-white" />
          </div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Desktop & Mobile Navigation */}
      <nav className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64">
                <div className="flex flex-col gap-4 mt-8">
                  <Button
                    variant="ghost"
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="justify-start"
                    data-testid="link-about-mobile"
                  >
                    About
                  </Button>
                  <Button
                    variant="ghost"
                    asChild
                    className="justify-start"
                    data-testid="link-contact-mobile"
                  >
                    <a href="/contact.html">Contact</a>
                  </Button>
                  <div className="border-t border-border pt-2">
                    <p className="text-xs text-muted-foreground px-4 mb-2">Policies</p>
                    <Button
                      variant="ghost"
                      onClick={() => window.open('/terms.html', '_blank')}
                      className="justify-start w-full"
                      data-testid="link-terms-mobile"
                    >
                      Terms of Service
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => window.open('/privacy.html', '_blank')}
                      className="justify-start w-full"
                      data-testid="link-privacy-mobile"
                    >
                      Privacy Policy
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => window.open('/guidelines.html', '_blank')}
                      className="justify-start w-full"
                      data-testid="link-guidelines-mobile"
                    >
                      Community Guidelines
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => window.open('/safety.html', '_blank')}
                      className="justify-start w-full"
                      data-testid="link-safety-mobile"
                    >
                      Safety Center
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    className="justify-start"
                    data-testid="button-download-mobile"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4 ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-sm"
              data-testid="link-about"
            >
              About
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
                  onClick={() => window.open('/terms.html', '_blank')}
                  data-testid="dropdown-item-terms"
                >
                  Terms of Service
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open('/privacy.html', '_blank')}
                  data-testid="dropdown-item-privacy"
                >
                  Privacy Policy
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open('/guidelines.html', '_blank')}
                  data-testid="dropdown-item-guidelines"
                >
                  Community Guidelines
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => window.open('/safety.html', '_blank')}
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
        </div>
      </nav>

      {/* Hero Section - Desktop Split Layout */}
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12 items-center min-h-[calc(100vh-120px)] py-12">
          {/* Left Side - Login Form (Desktop) */}
          <div className="order-2 md:order-1">
            <div className="max-w-md">
              <h2 className="text-3xl font-bold mb-3 text-foreground">
                Log in to LinkNow
              </h2>
              <p className="text-muted-foreground mb-8">
                Connect with people nearby. Build your network in real-time.
              </p>
              
              <Button
                size="lg"
                className="w-full text-lg px-8 py-6 bg-gradient-to-r from-primary to-chart-2 hover:opacity-90 transition-all"
                onClick={() => (window.location.href = "/api/login")}
                data-testid="button-login"
              >
                Login with Phone Number
              </Button>

              <p className="text-xs text-muted-foreground mt-6 text-center">
                Secure authentication powered by Replit Auth
              </p>
            </div>
          </div>

          {/* Right Side - Branding (Desktop) */}
          <div className="order-1 md:order-2 text-center md:text-left">
            <div className="mb-6">
              <div className="inline-block p-4 rounded-full bg-gradient-to-r from-primary to-chart-2 mb-4">
                <MapPin className="w-16 h-16 text-white" />
              </div>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary via-chart-2 to-primary bg-clip-text text-transparent">
              LinkNow
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-8">
              {t('onboarding.tagline')}
            </p>
          </div>
        </div>
      </div>

      {/* About Section - Streamlined Content */}
      <div className="container mx-auto px-4 max-w-6xl py-16" id="about-section">
        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-lg bg-card border border-border hover-elevate transition-transform hover:scale-105 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Privacy First
            </h3>
            <p className="text-sm text-muted-foreground">
              Your exact location is never shared. Only approximate proximity.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card border border-border hover-elevate transition-transform hover:scale-105 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Connect by Interests
            </h3>
            <p className="text-sm text-muted-foreground">
              Find people who share your passions and professional goals
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card border border-border hover-elevate transition-transform hover:scale-105 hover:-translate-y-1">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Real-Time Chat
            </h3>
            <p className="text-sm text-muted-foreground">
              Message instantly. Connect and coordinate meetups on the spot.
            </p>
          </div>
        </div>

        {/* Key Features - Streamlined */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-lg bg-gradient-to-br from-primary/10 to-chart-2/10 border border-primary/20 hover-elevate transition-transform hover:scale-105">
            <Zap className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Proximity-Based Discovery
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Find people nearby at conferences, events, or in your neighborhood. Adjust your search radius from 50 feet to 100 miles.
            </p>
          </div>

          <div className="p-8 rounded-lg bg-gradient-to-br from-chart-2/10 to-primary/10 border border-chart-2/20 hover-elevate transition-transform hover:scale-105">
            <Globe className="w-10 h-10 text-chart-2 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Global Search
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Not limited to nearby users. Search worldwide by interests and skills. Results ranked by proximity and shared interests.
            </p>
          </div>

          <div className="p-8 rounded-lg bg-card border border-border hover-elevate transition-transform hover:scale-105">
            <Heart className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Events & Meetups
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Create and discover local events. Coordinate gatherings with connections and never miss networking opportunities.
            </p>
          </div>

          <div className="p-8 rounded-lg bg-card border border-border hover-elevate transition-transform hover:scale-105">
            <Clock className="w-10 h-10 text-chart-2 mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Real-Time Activity
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              See who's active near you right now. Perfect for spontaneous connections and immediate networking.
            </p>
          </div>
        </div>

        {/* Premium Features - Renamed */}
        <div className="mt-16 p-10 rounded-lg bg-gradient-to-br from-primary/20 to-chart-2/20 border border-primary/30 hover-elevate transition-transform hover:scale-105">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Premium Features Available
            </h2>
            <p className="text-lg mb-6 text-muted-foreground">
              After signing up, unlock advanced features like unlimited search radius, priority visibility, advanced filters, and detailed analytics.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <span>• Unlimited Connections</span>
              <span>• Advanced Analytics</span>
              <span>• Priority Support</span>
              <span>• Profile Boost</span>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="mt-16 text-center pb-16">
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            Ready to Connect?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands building meaningful connections in their communities.
          </p>
          <Button
            size="lg"
            className="text-lg px-10 py-6 bg-gradient-to-r from-primary to-chart-2 hover:opacity-90 transition-all"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-login-bottom"
          >
            Get Started Now
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Free to start. No credit card required.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-border pt-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <p className="text-sm text-foreground font-semibold mb-2">
                LinkNow - Proximity-Based Social Networking
              </p>
              <p className="text-sm text-muted-foreground">
                Email: <a href="mailto:support@linknowapp.com" className="text-primary hover:underline">support@linknowapp.com</a>
              </p>
              <p className="text-sm text-muted-foreground">
                Website: <a href="https://www.linknowapp.com" className="text-primary hover:underline">www.linknowapp.com</a>
              </p>
            </div>
            <div className="text-sm text-muted-foreground md:text-right space-y-1">
              <div>
                <button
                  onClick={() => window.open('/terms.html', '_blank')}
                  className="hover:text-primary transition-colors"
                >
                  Terms of Service
                </button>
              </div>
              <div>
                <button
                  onClick={() => window.open('/privacy.html', '_blank')}
                  className="hover:text-primary transition-colors"
                >
                  Privacy Policy
                </button>
              </div>
              <div>
                <button
                  onClick={() => window.open('/guidelines.html', '_blank')}
                  className="hover:text-primary transition-colors"
                >
                  Community Guidelines
                </button>
              </div>
              <div>
                <button
                  onClick={() => window.open('/safety.html', '_blank')}
                  className="hover:text-primary transition-colors"
                >
                  Safety Center
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

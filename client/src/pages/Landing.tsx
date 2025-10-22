import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { MapPin, Users, MessageCircle, Zap, Mail, FileText, Shield, Scale, Download } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 animate-gradient">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <nav className="flex flex-wrap justify-end gap-4 py-4">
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
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('policies-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="text-sm"
            data-testid="link-policies-nav"
          >
            Policies
          </Button>
          <Button
            variant="default"
            size="sm"
            className="text-sm"
            data-testid="button-download"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </nav>

        <div className="text-center mb-12 pt-4" id="about-section">
          <div className="mb-8">
            <div className="inline-block p-4 rounded-full bg-gradient-to-r from-primary to-chart-2 animate-gradient mb-4">
              <MapPin className="w-12 h-12 text-white" />
            </div>
          </div>

          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-chart-2 to-primary animate-gradient bg-clip-text text-transparent">
            LinkNow
          </h1>

          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t('onboarding.tagline')}
          </p>

          <Button
            size="lg"
            className="text-lg px-8 py-6 bg-gradient-to-r from-primary to-chart-2 animate-gradient hover:opacity-90"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-login"
          >
            {t('auth.getStarted')}
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <div className="p-6 rounded-lg bg-card border border-border hover-elevate">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Privacy First
            </h3>
            <p className="text-sm text-muted-foreground">
              Your exact location is never shared
            </p>
          </div>

          <div className="p-6 rounded-lg bg-card border border-border hover-elevate">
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

          <div className="p-6 rounded-lg bg-card border border-border hover-elevate">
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

        <div className="mt-16 p-8 rounded-lg bg-gradient-to-r from-primary/10 to-chart-2/10 animate-gradient border border-primary/20">
          <div className="flex items-center gap-4 justify-center">
            <Zap className="w-8 h-8 text-primary" />
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-1">
                Proximity-Based Networking
              </h3>
              <p className="text-muted-foreground">
                Connect with professionals, creators, and like-minded people in
                your immediate vicinity
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-12 border-t border-border space-y-8" id="policies-section">
          <div className="grid md:grid-cols-3 gap-6">
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                window.open('/terms.html', '_blank');
              }}
              className="p-6 rounded-lg bg-card border border-border hover-elevate group"
              data-testid="link-terms"
            >
              <Scale className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Terms of Service
              </h3>
              <p className="text-sm text-muted-foreground">
                Review our complete terms and conditions
              </p>
            </a>

            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                window.open('/privacy.html', '_blank');
              }}
              className="p-6 rounded-lg bg-card border border-border hover-elevate group"
              data-testid="link-privacy"
            >
              <Shield className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Privacy Policy
              </h3>
              <p className="text-sm text-muted-foreground">
                See how we protect and handle your data
              </p>
            </a>

            <a
              href="#guidelines"
              onClick={(e) => {
                e.preventDefault();
                window.open('/guidelines.html', '_blank');
              }}
              className="p-6 rounded-lg bg-card border border-border hover-elevate group"
              data-testid="link-guidelines"
            >
              <FileText className="w-8 h-8 text-primary mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Community Guidelines
              </h3>
              <p className="text-sm text-muted-foreground">
                Our standards for safe community interaction
              </p>
            </a>
          </div>

          <div className="mt-8 p-6 rounded-lg bg-gradient-to-r from-primary/10 to-chart-2/10 border border-primary/20">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Mail className="w-6 h-6 text-primary" />
                <div className="text-center md:text-left">
                  <h3 className="text-lg font-semibold text-foreground">
                    Contact Us
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Get in touch with our support team
                  </p>
                </div>
              </div>
              <a href="/contact.html">
                <Button
                  variant="default"
                  data-testid="button-contact-us"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </a>
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">LinkNow</strong> - Proximity-Based Social Networking
            </p>
            <p className="text-sm text-muted-foreground">
              Email: <a href="mailto:support@linknowapp.com" className="text-primary hover:underline">support@linknowapp.com</a>
            </p>
            <p className="text-xs text-muted-foreground">
              Secure authentication powered by Replit Auth
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

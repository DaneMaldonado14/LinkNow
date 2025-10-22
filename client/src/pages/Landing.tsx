import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { MapPin, Users, MessageCircle, Zap } from "lucide-react";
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
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-12 pt-12">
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

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Secure authentication powered by Replit Auth</p>
        </div>
      </div>
    </div>
  );
}

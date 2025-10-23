import { ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CommunityGuidelinesProps {
  onBack: () => void;
}

export default function CommunityGuidelines({ onBack }: CommunityGuidelinesProps) {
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
            data-testid="button-back-community"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Community Guidelines
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <Users className="w-16 h-16 mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">
            Last Updated: October 20, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Our Community Values</h2>
              <p className="text-muted-foreground">
                LinkNow is a proximity-based connection platform for adults (18+) designed to help users make meaningful connections in shared spaces through various types of relationships and interactions.
              </p>
              <p className="text-muted-foreground">
                <strong>Connection Types:</strong> Our platform supports professional networking, friendship building, dating, and social connections. We welcome all types of authentic relationships while maintaining a safe, respectful community environment.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">1. Safety First</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Meeting Safety (Proximity-Based Connections)</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Always Meet in Public:</strong> When meeting connections from the app, choose public, well-populated areas</li>
                <li><strong>Inform Someone:</strong> Tell a friend or family member about your plans and location</li>
                <li><strong>Trust Your Instincts:</strong> If something feels uncomfortable, prioritize your safety and leave</li>
                <li><strong>Stay in Control:</strong> Meet on your own terms and maintain control over your transportation</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Platform Safety</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Age Requirement:</strong> All users must be 18 years or older to use LinkNow</li>
                <li><strong>Report Issues:</strong> Report inappropriate behavior, harassment, or safety concerns immediately</li>
                <li><strong>Use Safety Features:</strong> Block users, control your visibility, and manage your connections</li>
                <li><strong>Respect Privacy:</strong> Never share personal information like home address or financial details</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. Encouraged Behavior</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Authentic and respectful communication across all connection types</li>
                <li>Professional networking, dating, friendship building, and social connections</li>
                <li>Honest profile representation with recent, accurate photos and information</li>
                <li>Meeting new connections in safe, public environments</li>
                <li>Respecting others' boundaries, preferences, and communication styles</li>
                <li>Using safety features like blocking and reporting when needed</li>
                <li>Contributing to a positive, inclusive community atmosphere</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. Prohibited Behavior</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Harassment, bullying, stalking, or threatening behavior</li>
                <li>Sharing explicit sexual content, nudity, or inappropriate images</li>
                <li>Creating fake profiles, catfishing, or misrepresenting your identity</li>
                <li>Commercial solicitation, spam, or unauthorized business promotion</li>
                <li>Hate speech, discrimination, or content targeting protected characteristics</li>
                <li>Sharing others' private information without consent</li>
                <li>Illegal activities or content that violates local, state, or federal laws</li>
                <li>Attempting to circumvent safety features or community guidelines</li>
                <li>Using the platform if you are under 18 years of age</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Community Enforcement</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Report Review Process</h3>
              <p className="text-muted-foreground">
                All reports are carefully reviewed by our moderation team. We investigate each report thoroughly and take appropriate action based on our community guidelines.
              </p>

              <h3 className="text-lg font-semibold text-foreground mt-4">Enforcement Actions</h3>
              <p className="text-muted-foreground">
                Violations may result in: content removal, account warnings, temporary suspensions, or permanent account termination, depending on the severity and frequency of violations.
              </p>

              <h3 className="text-lg font-semibold text-foreground mt-4">Serious Violations</h3>
              <p className="text-muted-foreground">
                Immediate account suspension or termination for: harassment, threats, illegal content, fake profiles, explicit sexual content, or severe guideline violations.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. Platform Compliance & Safety</h2>
              <p className="text-muted-foreground">
                LinkNow maintains full compliance with Apple App Store and Google Play Store guidelines. Our platform includes robust safety features: content moderation, blocking and reporting tools, privacy controls, and age requirement enforcement to create a secure environment for all types of connections and relationships.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Contact Information</h2>
              <p className="text-muted-foreground">
                For questions about these guidelines, contact us at:
                <br />
                <br />
                <strong>Legal:</strong> support@linknowapp.com
                <br />
                <strong>Support:</strong> support@linknowapp.com
              </p>
            </section>

            <section className="space-y-4 mt-6 bg-primary/5 p-4 rounded-lg border border-primary/20">
              <h3 className="text-lg font-semibold text-foreground">Remember</h3>
              <p className="text-muted-foreground">
                LinkNow is what we make it together. By following these guidelines, you help create a safe, welcoming community where genuine connections can flourish across professional, social, and dating contexts. Thank you for being part of LinkNow!
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

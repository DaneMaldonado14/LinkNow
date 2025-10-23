import { ArrowLeft, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface TermsOfServiceProps {
  onBack: () => void;
}

export default function TermsOfService({ onBack }: TermsOfServiceProps) {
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
            data-testid="button-back-terms"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Terms of Service
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <Scale className="w-16 h-16 mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">
            Last Updated: October 20, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">1. About LinkNow</h2>
              <p className="text-muted-foreground">
                LinkNow is a proximity-based connection platform designed for adults (18+) that allows users to make meaningful connections in shared physical spaces through various types of relationships and interactions.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Professional Networking:</strong> Connect with other users for business networking, career opportunities, and professional development</li>
                <li><strong>Dating & Relationships:</strong> Meet people for romantic connections and dating opportunities</li>
                <li><strong>Social Connections:</strong> Build friendships and social connections in a safe, moderated environment</li>
                <li><strong>Safety-First Approach:</strong> All interactions include safety features and community moderation</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                <strong>Connection Types:</strong> Our platform supports all types of authentic relationships while maintaining a safe, respectful community environment with robust safety features for proximity-based meetings.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. Eligibility</h2>
              <h3 className="text-lg font-semibold text-foreground mt-4">Age Requirement</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>You must be at least 18 years old to download and use LinkNow</li>
                <li>This app is designed for adults only</li>
                <li>By using the App, you represent and warrant that you are at least 18 years old</li>
                <li>We require users to be 18+ and may take steps to verify age</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing or using LinkNow, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using the service.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Location Services & Safety</h2>
              <p className="text-muted-foreground">
                LinkNow uses approximate location data to facilitate connections between users in shared spaces. We do not store exact coordinates permanently; location data used for proximity is encrypted in transit via TLS and automatically deleted after 24 hours of inactivity. Location sharing can be disabled at any time.
              </p>
              <h3 className="text-lg font-semibold text-foreground mt-4">Meeting Safety</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Always meet new connections in public, well-populated areas</li>
                <li>Inform someone about your plans and location when meeting others</li>
                <li>Trust your instincts and prioritize your safety</li>
                <li>Use LinkNow's safety features including blocking and reporting</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. User Conduct</h2>
              <p className="text-muted-foreground">You agree to use LinkNow responsibly and in accordance with our community standards:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Treat all users with respect and dignity across all connection types</li>
                <li>Use authentic, recent photos and honest profile information</li>
                <li>Respect others' boundaries, preferences, and communication styles</li>
                <li>Do not share others' personal information without consent</li>
                <li>Report inappropriate behavior, harassment, or safety concerns</li>
                <li>Do not use the service for illegal activities</li>
                <li>Do not create fake profiles or misrepresent your identity</li>
                <li>Follow platform safety guidelines for proximity-based meetings</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">6. Premium Subscription</h2>
              <p className="text-muted-foreground">Premium features are available via subscription:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Basic:</strong> Free - Unlimited Discovery, Standard Messaging, Basic Analytics, Interest-Based Filtering</li>
                <li><strong>Standard:</strong> $3.99/week - All premium features including Advanced Analytics, Profile Boost, Premium Badge, Ad-Free Experience, Rich Media Sharing, and Enhanced Insights</li>
                <li><strong>Pro:</strong> $14.99/month - Same premium features as Standard, billed monthly for better value</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Subscriptions automatically renew unless cancelled. You can cancel anytime through your device's subscription settings. Refunds are handled according to the App Store or Google Play policies. All premium features are currently free during our beta period.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">7. Safety & Security</h2>
              <p className="text-muted-foreground">
                We employ industry-standard security measures including encrypted messaging (in transit via TLS), periodic security reviews, and regular monitoring of platform security. Users can report, block, and restrict interactions with others at any time. All reports are reviewed by our safety team.
              </p>
              <h3 className="text-lg font-semibold text-foreground mt-4">Message Access for Safety</h3>
              <p className="text-muted-foreground">
                To maintain a safe community environment, LinkNow reserves the right to access and review private messages when a user is reported for violations of our Terms of Service or Community Guidelines. This access is strictly limited to safety investigations and is conducted by our trained safety team to protect all users from harassment, threats, illegal activity, or other harmful behavior.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">8. Account Termination</h2>
              <p className="text-muted-foreground">
                We reserve the right to suspend or terminate accounts that violate these terms. Users may delete their accounts at any time, resulting in permanent deletion of all associated data within 30 days.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">9. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                LinkNow is provided "as is" without warranties. We are not liable for any damages arising from use of the service, interactions between users, or technical issues. Maximum liability is limited to the amount paid for premium services.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">10. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We may update these terms periodically. Continued use of LinkNow after changes constitutes acceptance of the new terms. We will notify users of significant changes through the app.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">11. Contact Information</h2>
              <p className="text-muted-foreground">
                For questions about these terms, contact us at:
                <br />
                <br />
                <strong>Legal:</strong> support@linknowapp.com
                <br />
                <strong>Support:</strong> support@linknowapp.com
                <br />
                <strong>Website:</strong> www.linknowapp.com
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <p className="text-sm text-muted-foreground italic">
                By using LinkNow, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

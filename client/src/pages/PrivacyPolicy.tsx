import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PrivacyPolicyProps {
  onBack: () => void;
}

export default function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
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
            data-testid="button-back-privacy"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Privacy Policy
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <Shield className="w-16 h-16 mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">
            Last Updated: October 20, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">1. Introduction</h2>
              <p className="text-muted-foreground">
                Welcome to LinkNow, the proximity-based connection platform for adults (18+). This Privacy Policy explains how we collect, use, and protect your personal information when you use our mobile application and services for professional networking, dating, friendships, and social connections.
              </p>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Key Privacy Principles</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>App Store Compliance:</strong> Full compliance with Apple App Store and Google Play privacy requirements</li>
                <li><strong>Transparency:</strong> Complete transparency in data collection, use, and sharing practices</li>
                <li><strong>User Control:</strong> Granular user control over all personal information and privacy settings</li>
                <li><strong>Data Minimization:</strong> Collect only the minimum data necessary for core app functionality</li>
                <li><strong>Strong Security:</strong> Industry-leading encryption and security measures for all data</li>
                <li><strong>No Data Sales:</strong> We never sell, rent, or trade personal data to third parties</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. Information We Collect</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">2.1 Account Information</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Profile Data:</strong> Username, age, bio, profile photos, interests, and professional information</li>
                <li><strong>Verification Data:</strong> Phone number for account verification and security purposes</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">2.2 Location Information</h3>
              <p className="text-muted-foreground">
                We collect location data only when necessary for core app functionality and with explicit user permission:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>iOS Location Permission:</strong> We request "While Using App" location permission through iOS system prompts</li>
                <li><strong>Precise Location:</strong> GPS coordinates used only for real-time proximity matching (never stored permanently)</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">2.3 Usage Data</h3>
              <p className="text-muted-foreground">
                App interactions, feature usage, and anonymous analytics
              </p>

              <h3 className="text-lg font-semibold text-foreground mt-4">2.4 Communication Data</h3>
              <p className="text-muted-foreground">
                Messages and connection requests (encrypted end-to-end)
              </p>

              <h3 className="text-lg font-semibold text-foreground mt-4">2.5 Device Information</h3>
              <p className="text-muted-foreground">
                Device type, OS version, and app version for technical support
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. How We Use Your Information</h2>
              <p className="text-muted-foreground">
                We use your information to provide and improve our services across all connection types:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Facilitate connections between users in shared spaces for professional, dating, and social purposes</li>
                <li>Enable proximity-based matching and discovery features</li>
                <li>Improve app functionality and user experience across all relationship types</li>
                <li>Provide safety features and community moderation</li>
                <li>Provide customer support and respond to inquiries</li>
                <li>Process premium subscription payments</li>
                <li>Send important service updates and safety notifications</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Information Sharing</h2>
              <p className="text-muted-foreground">
                We never sell your personal information.
              </p>
              <p className="text-muted-foreground">
                Limited data may be shared only with:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Other users (only information you choose to display in your profile)</li>
                <li>Service providers for app functionality (under strict privacy agreements)</li>
                <li>Law enforcement when legally required</li>
                <li>Emergency contacts in safety situations (with your explicit consent)</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. Location Privacy & Safety</h2>
              <p className="text-muted-foreground">
                Our location system is designed with privacy and safety as the foundation:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Approximate Location Only:</strong> Only approximate location is used (within 100ft radius)</li>
                <li><strong>No Exact Coordinates:</strong> No exact coordinates are stored on our servers</li>
                <li><strong>End-to-End Encryption:</strong> Location data is encrypted in transit and at rest</li>
                <li><strong>Auto-Deletion:</strong> Automatic deletion after 24 hours of inactivity</li>
                <li><strong>Full Control:</strong> Can be disabled completely at any time</li>
                <li><strong>No Tracking:</strong> No location history or tracking outside the app</li>
                <li><strong>Safety Features:</strong> Built-in tools for safe proximity-based meetings</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">6. Data Security</h2>
              <p className="text-muted-foreground">
                We implement industry-leading security measures:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>End-to-end encryption for all messages</li>
                <li>Regular security audits and penetration testing</li>
                <li>Secure data centers with 24/7 monitoring</li>
                <li>Two-factor authentication available</li>
                <li>Automatic logout on suspicious activity</li>
                <li>Regular security training for all employees</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">7. Your Rights & Controls</h2>
              <p className="text-muted-foreground">
                You have complete control over your data:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Access and download all your data anytime</li>
                <li>Edit or delete profile information</li>
                <li>Control visibility and privacy settings</li>
                <li>Block and report other users</li>
                <li>Disable location sharing completely</li>
                <li>Delete your account and all associated data</li>
                <li>Opt out of analytics and non-essential communications</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">8. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain data only as long as necessary:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Profile data:</strong> Until account deletion</li>
                <li><strong>Messages:</strong> Until manually deleted by user</li>
                <li><strong>Location data:</strong> Maximum 24 hours</li>
                <li><strong>Usage analytics:</strong> 12 months (anonymized)</li>
                <li><strong>Deleted accounts:</strong> Permanently removed within 30 days</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">9. Age Requirements</h2>
              <p className="text-muted-foreground">
                LinkNow is strictly for users 18 years and older. We use age verification systems to enforce this requirement. Any underage accounts discovered will be immediately suspended. Our platform is designed for adults seeking professional networking, dating, friendships, and social connections.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">10. International Users</h2>
              <p className="text-muted-foreground">
                LinkNow complies with GDPR, CCPA, and other international privacy regulations. Users in different regions may have additional rights under local laws.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">11. Policy Updates</h2>
              <p className="text-muted-foreground">
                We may update this privacy policy periodically. Users will be notified of significant changes through the app. Continued use constitutes acceptance of the updated policy.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">12. Contact Us</h2>
              <p className="text-muted-foreground">
                For privacy questions or to exercise your rights, contact us at:
                <br />
                <br />
                <strong>Privacy:</strong> privacy@linknow.app
                <br />
                <strong>Support:</strong> support@linknow.app
                <br />
                <strong>Website:</strong> www.linknow.app
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <p className="text-sm text-muted-foreground italic">
                By using LinkNow, you acknowledge that you have read and understood this Privacy Policy and agree to its terms.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

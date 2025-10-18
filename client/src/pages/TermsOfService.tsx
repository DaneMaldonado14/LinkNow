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
            Last Updated: October 16, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using LinkNow ("the App"), you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the App.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. Age Requirement - 18+ Only</h2>
              <p className="text-muted-foreground">
                You must be at least 18 years old to use LinkNow. This app is NOT for minors under any circumstances. By using the App, you represent and warrant that you are 18 years of age or older. We reserve the right to request proof of age at any time and will immediately suspend or permanently terminate accounts that do not meet this requirement. Creating an account while under 18 is a violation of these Terms and may result in legal action.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. User Account</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                <li>You agree to provide accurate, current, and complete information during registration</li>
                <li>You are responsible for all activities that occur under your account</li>
                <li>You must notify us immediately of any unauthorized access to your account</li>
                <li>One person may only maintain one account</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Location Services</h2>
              <p className="text-muted-foreground">
                LinkNow uses GPS and location services to provide proximity-based features. By using the App:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>You consent to the collection and use of your location data as described in our Privacy Policy</li>
                <li>You can control location sharing in your device settings and app preferences</li>
                <li>Location data is used solely to provide core app functionality</li>
                <li>We do not sell or share your precise location with third parties for advertising</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. User Conduct</h2>
              <p className="text-muted-foreground">You agree NOT to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Harass, abuse, threaten, or intimidate other users</li>
                <li>Post or transmit any unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, or otherwise objectionable content</li>
                <li>Impersonate any person or entity or misrepresent your affiliation with any person or entity</li>
                <li>Use the App for any commercial purpose without our express written consent</li>
                <li>Attempt to gain unauthorized access to other accounts or the App's systems</li>
                <li>Use automated systems or bots to access the App</li>
                <li>Collect or harvest any personal information from other users</li>
                <li>Transmit any viruses, malware, or harmful code</li>
                <li>Use the App for illegal activities or to promote illegal activities</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">6. Content Guidelines</h2>
              <p className="text-muted-foreground">All content you post must comply with our Community Guidelines. We reserve the right to remove any content that violates these terms, including:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Nudity or sexually explicit content</li>
                <li>Hate speech or discriminatory content</li>
                <li>Violence or graphic content</li>
                <li>Spam or misleading content</li>
                <li>Content that infringes on intellectual property rights</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">7. Intellectual Property</h2>
              <p className="text-muted-foreground">
                The App and its original content, features, and functionality are owned by LinkNow and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws. You may not copy, modify, distribute, sell, or lease any part of our services or software.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">8. In-App Purchases & Subscriptions</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>All purchases are processed through your device's app store (Apple App Store or Google Play)</li>
                <li>Subscriptions automatically renew unless canceled at least 24 hours before the end of the current period</li>
                <li>Refunds are subject to the app store's refund policy</li>
                <li>We reserve the right to modify subscription pricing with 30 days notice</li>
                <li>Premium features may change or be discontinued with notice to subscribers</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">9. Privacy & Data Protection</h2>
              <p className="text-muted-foreground">
                Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your personal information. By using LinkNow, you consent to our data practices as described in the Privacy Policy.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">10. Safety & Meetings</h2>
              <p className="text-muted-foreground">
                <strong>IMPORTANT SAFETY NOTICE:</strong> LinkNow is a platform to facilitate connections. However:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>We do not conduct background checks on users</li>
                <li>Always meet in public places for first meetings</li>
                <li>Inform friends or family of your plans when meeting someone new</li>
                <li>Trust your instincts - if something feels wrong, leave immediately</li>
                <li>Report suspicious behavior to us immediately</li>
                <li>LinkNow is not responsible for interactions between users</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">11. Termination</h2>
              <p className="text-muted-foreground">
                We reserve the right to suspend or terminate your account at any time for violations of these Terms, illegal activity, or behavior that harms other users or the App. You may also delete your account at any time through the App settings. Upon termination, your right to use the App will immediately cease.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">12. Disclaimer of Warranties</h2>
              <p className="text-muted-foreground">
                THE APP IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT GUARANTEE THAT THE APP WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE. YOUR USE OF THE APP IS AT YOUR OWN RISK.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">13. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, LINKNOW SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">14. Dispute Resolution</h2>
              <p className="text-muted-foreground">
                Any disputes arising from these Terms or your use of the App will be resolved through binding arbitration in accordance with the rules of the American Arbitration Association. You waive your right to a jury trial and to participate in class action lawsuits.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">15. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right to modify these Terms at any time. We will notify users of material changes via email or in-app notification. Your continued use of the App after changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">16. Contact Information</h2>
              <p className="text-muted-foreground">
                For questions about these Terms, please contact us at:
                <br />
                <br />
                Email: legal@linknow.app
                <br />
                Support: support@linknow.app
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

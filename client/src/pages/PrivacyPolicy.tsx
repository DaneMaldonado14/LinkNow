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
            Last Updated: October 16, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Introduction</h2>
              <p className="text-muted-foreground">
                LinkNow ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application. Please read this privacy policy carefully.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">1. Information We Collect</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Personal Information</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Account Information:</strong> Name, username, email address, date of birth, profile photo</li>
                <li><strong>Profile Information:</strong> Bio, occupation, education, interests, social media links</li>
                <li><strong>Contact Information:</strong> Phone number (optional for verification)</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Location Data</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Proximity Data:</strong> We collect GPS coordinates to calculate proximity to other users, but we do NOT use or share your precise location. Other users only see approximate distance and general proximity.</li>
                <li><strong>Usage:</strong> Location data is used ONLY to show you nearby users based on proximity ranges (50-500 feet, expandable to 100 miles for premium) and is never sold to third parties</li>
                <li><strong>Control:</strong> You can disable location sharing at any time in Settings</li>
                <li><strong>Retention:</strong> Location history is stored for 30 days and then automatically deleted</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Usage Information</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>App interactions and features used</li>
                <li>Connection requests sent and received</li>
                <li>Messages sent and received (encrypted)</li>
                <li>Events created and attended</li>
                <li>Search queries and filters</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Device Information</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Device type and operating system</li>
                <li>Unique device identifiers</li>
                <li>IP address</li>
                <li>Mobile network information</li>
                <li>App version and crash reports</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. How We Use Your Information</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Provide and maintain the App's core functionality</li>
                <li>Show you nearby users based on GPS proximity</li>
                <li>Facilitate connections and messaging between users</li>
                <li>Send you notifications about connections, messages, and events</li>
                <li>Improve and optimize the App experience</li>
                <li>Prevent fraud, abuse, and ensure safety</li>
                <li>Comply with legal obligations</li>
                <li>Provide customer support</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. Information Sharing</h2>
              <p className="text-muted-foreground">We do NOT sell your personal information. We may share your information in the following circumstances:</p>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">With Other Users</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Profile information is visible to users based on your privacy settings</li>
                <li>Your approximate location (not exact GPS coordinates) is shown to nearby users</li>
                <li>Connection requests show your profile to the recipient</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Service Providers</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Cloud hosting and storage providers</li>
                <li>Analytics and performance monitoring</li>
                <li>Payment processors for subscriptions (they never receive your full payment details)</li>
                <li>Customer support tools</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Legal Requirements</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>To comply with legal obligations or court orders</li>
                <li>To protect our rights and property</li>
                <li>To investigate fraud or security issues</li>
                <li>To protect the safety of users</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Data Security</h2>
              <p className="text-muted-foreground">We implement industry-standard security measures to protect your data:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>End-to-end encryption for messages</li>
                <li>Secure HTTPS connections</li>
                <li>Regular security audits</li>
                <li>Encrypted data storage</li>
                <li>Access controls and authentication</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                However, no system is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. Your Privacy Rights</h2>
              <p className="text-muted-foreground">You have the following rights regarding your data:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Access:</strong> Request a copy of your data</li>
                <li><strong>Correction:</strong> Update incorrect or incomplete information</li>
                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                <li><strong>Opt-Out:</strong> Disable location sharing and notifications</li>
                <li><strong>Data Portability:</strong> Receive your data in a portable format</li>
                <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing at any time</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                To exercise these rights, contact us at privacy@linknow.app
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">6. Location Data Specifics</h2>
              <p className="text-muted-foreground">
                <strong>Important Information About Location Tracking:</strong>
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>We collect GPS coordinates solely to calculate proximity between users, but we do NOT share your precise location with anyone</li>
                <li>Other users only see approximate distance and proximity ranges (e.g., "within 200 feet"), never your exact GPS coordinates</li>
                <li>If you grant "Always" location permission, the app will continue to function and update your proximity even when not actively in use, allowing you to receive notifications about nearby users</li>
                <li>If you grant "While Using" permission, location tracking only occurs when the app is active</li>
                <li>You can disable location sharing or change permissions at any time in your device Settings</li>
                <li>When disabled, you won't appear in nearby searches but can still use other features like messaging and profile management</li>
                <li>Location data older than 30 days is automatically deleted</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">7. Age Requirement & Minors</h2>
              <p className="text-muted-foreground">
                LinkNow is strictly for users who are 18 years of age or older. Minors (anyone under the age of 18) are NOT permitted to use this app under any circumstances. We do not knowingly collect personal information from anyone under 18. If we discover that a user under 18 has created an account or provided us with personal information, we will immediately terminate the account and delete all associated data. If you believe a minor has created an account, please contact us immediately at privacy@linknow.app so we can take appropriate action.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">8. Data Retention</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Active Accounts:</strong> Data retained while your account is active</li>
                <li><strong>Deleted Accounts:</strong> Most data deleted within 30 days of account deletion</li>
                <li><strong>Legal Requirements:</strong> Some data may be retained longer for legal compliance</li>
                <li><strong>Location History:</strong> Automatically deleted after 30 days</li>
                <li><strong>Messages:</strong> Deleted when you delete a conversation</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">9. International Data Transfers</h2>
              <p className="text-muted-foreground">
                Your data may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data in compliance with applicable data protection laws.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">10. California Privacy Rights</h2>
              <p className="text-muted-foreground">
                California residents have additional rights under the California Consumer Privacy Act (CCPA):
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Right to know what personal information is collected</li>
                <li>Right to know if personal information is sold or disclosed</li>
                <li>Right to opt-out of the sale of personal information</li>
                <li>Right to deletion of personal information</li>
                <li>Right to non-discrimination for exercising privacy rights</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Note: We do NOT sell personal information.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">11. GDPR Rights (European Users)</h2>
              <p className="text-muted-foreground">
                If you are in the European Economic Area (EEA), you have rights under the General Data Protection Regulation (GDPR):
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Right to access your personal data</li>
                <li>Right to rectification of inaccurate data</li>
                <li>Right to erasure ("right to be forgotten")</li>
                <li>Right to restrict processing</li>
                <li>Right to data portability</li>
                <li>Right to object to processing</li>
                <li>Right to withdraw consent</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">12. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time. We will notify you of material changes via email or in-app notification. Your continued use of LinkNow after changes constitutes acceptance of the updated policy. The "Last Updated" date at the top indicates when the policy was last revised.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">13. Contact Us</h2>
              <p className="text-muted-foreground">
                For questions or concerns about this Privacy Policy or our data practices, please contact us at:
                <br />
                <br />
                <strong>Email:</strong> privacy@linknow.app
                <br />
                <strong>Support:</strong> support@linknow.app
                <br />
                <strong>Data Protection Officer:</strong> dpo@linknow.app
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

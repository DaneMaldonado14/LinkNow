import { ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SafetyCenterProps {
  onBack: () => void;
}

export default function SafetyCenter({ onBack }: SafetyCenterProps) {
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
            data-testid="button-back-safety"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="flex-1 text-center text-2xl font-bold text-white pr-10">
            Safety Center
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-2 mb-6">
          <Shield className="w-16 h-16 mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">
            Your safety is our priority
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Our Commitment to Your Safety</h2>
              <p className="text-muted-foreground">
                At LinkNow, we're dedicated to creating a safe, respectful environment for all users. We've built comprehensive safety features and policies to protect our community while enabling meaningful connections.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Privacy Protection</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Location Privacy</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Approximate Proximity Only:</strong> Your exact GPS location is never shared with other users. We only display approximate distance ranges.</li>
                <li><strong>Control Your Visibility:</strong> Turn location tracking on/off anytime. Use auto-hide mode to limit your visibility after set time intervals.</li>
                <li><strong>Privacy Settings:</strong> Control who can see you, message you, and send connection requests through granular privacy controls.</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Data Security</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Encrypted Communications:</strong> All messages and data transmissions are encrypted to protect your privacy.</li>
                <li><strong>Secure Authentication:</strong> Phone number verification and secure authentication powered by Replit Auth.</li>
                <li><strong>No Data Selling:</strong> We never sell your personal information to third parties.</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">User Safety Features</h2>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Blocking & Reporting</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Block Users:</strong> Instantly block any user. Blocked users cannot see your profile, send messages, or view you in discovery.</li>
                <li><strong>Report System:</strong> Report inappropriate behavior, spam, harassment, or safety concerns with detailed categories and optional photo evidence.</li>
                <li><strong>Swift Response:</strong> Our moderation team reviews all reports promptly and takes appropriate action.</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Connection Control</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Connection Requests:</strong> No one can message you without an accepted connection, unless you choose "Anyone" in privacy settings.</li>
                <li><strong>Unfriend Anytime:</strong> Remove connections instantly if you feel uncomfortable or want to discontinue communication.</li>
                <li><strong>Message Settings:</strong> Mute notifications, disable read receipts, or restrict messaging per conversation.</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Community Guidelines</h2>
              <p className="text-muted-foreground">We expect all users to follow our Community Guidelines. Prohibited behaviors include:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Harassment, bullying, or threatening language</li>
                <li>Hate speech, discrimination, or offensive content</li>
                <li>Spam, scams, or fraudulent activity</li>
                <li>Sexual harassment or unwanted advances</li>
                <li>Sharing inappropriate content or explicit material</li>
                <li>Impersonation or misleading information</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Verification & Trust</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Phone Verification:</strong> All users must verify their phone number during signup to reduce fake accounts.</li>
                <li><strong>Student Verification:</strong> Students can verify their .edu email for a verified badge, increasing trust.</li>
                <li><strong>Profile Authenticity:</strong> We encourage genuine profiles and monitor for suspicious activity.</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Meeting Safety Tips</h2>
              <p className="text-muted-foreground">If you decide to meet someone in person from LinkNow, please follow these safety guidelines:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Meet in Public:</strong> Always choose busy, public locations for first meetings.</li>
                <li><strong>Tell Someone:</strong> Inform a friend or family member about your plans, including where you're going and who you're meeting.</li>
                <li><strong>Stay Sober:</strong> Keep a clear head and maintain awareness of your surroundings.</li>
                <li><strong>Trust Your Instincts:</strong> If something feels wrong, leave immediately.</li>
                <li><strong>Verify Identity:</strong> Video chat or exchange verified social media profiles before meeting.</li>
                <li><strong>Arrange Your Own Transportation:</strong> Don't rely on your connection for rides to or from the meeting location.</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Account Security</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Secure Authentication:</strong> Your account is protected with Replit Auth security.</li>
                <li><strong>Username Changes:</strong> 14-day cooldown on username changes to prevent impersonation.</li>
                <li><strong>Email Verification:</strong> Verified student emails have 14-day change cooldowns to prevent abuse.</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Minors & Age Restrictions</h2>
              <p className="text-muted-foreground">
                LinkNow is intended for users 18 years and older. During account creation, users must confirm they meet the minimum age requirement. We take violations of age restrictions seriously and will terminate accounts found to be underage.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Get Help</h2>
              <p className="text-muted-foreground">If you need help, feel threatened, or want to report a safety concern:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Report In-App:</strong> Use the report function on any user profile or message.</li>
                <li><strong>Contact Support:</strong> Email us at <a href="mailto:support@linknowapp.com" className="text-primary hover:underline">support@linknowapp.com</a></li>
                <li><strong>Emergency Situations:</strong> If you're in immediate danger, contact local law enforcement immediately (911 in the US).</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Our Moderation Team</h2>
              <p className="text-muted-foreground">
                Our dedicated moderation team reviews reports 24/7. We take appropriate action including warnings, account suspension, or permanent bans for violations. Serious safety threats are reported to law enforcement when necessary.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Continuous Improvement</h2>
              <p className="text-muted-foreground">
                We continuously update our safety features and policies based on user feedback and evolving best practices. Your input helps us create a safer community for everyone.
              </p>
            </section>

            <p className="text-sm text-muted-foreground mt-8 pt-6 border-t border-border">
              <strong>Questions?</strong> Contact us at <a href="mailto:support@linknowapp.com" className="text-primary hover:underline">support@linknowapp.com</a><br />
              <strong>Last Updated:</strong> October 2025
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

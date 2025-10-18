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
            Last Updated: October 16, 2025
          </p>
        </div>

        <Card>
          <CardContent className="p-6 prose dark:prose-invert max-w-none">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Our Mission</h2>
              <p className="text-muted-foreground">
                LinkNow is built to help people make meaningful connections based on proximity and shared interests. We're committed to maintaining a safe, inclusive, and respectful community for everyone. These guidelines help ensure that LinkNow remains a positive space for authentic connections.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">1. Be Respectful</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Treat others with kindness and respect</li>
                <li>Be open to diverse perspectives and backgrounds</li>
                <li>Respect people's boundaries and privacy</li>
                <li>Accept "no" graciously - not everyone will want to connect</li>
                <li>Use appropriate language in all communications</li>
                <li>Respect cultural, religious, and personal differences</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">2. Be Authentic</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Use your real name and accurate information</li>
                <li>Post genuine photos of yourself</li>
                <li>Be honest about your intentions and interests</li>
                <li>Don't impersonate others or create fake profiles</li>
                <li>One person, one account - multiple accounts are not allowed</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">3. Stay Safe</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Never share sensitive personal information (home address, financial details)</li>
                <li>Meet in public places for first meetings</li>
                <li>Tell friends or family when meeting someone new</li>
                <li>Trust your instincts - if something feels off, it probably is</li>
                <li>Report suspicious behavior immediately</li>
                <li>Don't send money to people you meet on LinkNow</li>
                <li>Be cautious of requests that seem too good to be true</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">4. Prohibited Content</h2>
              <p className="text-muted-foreground">The following content is strictly prohibited:</p>
              
              <h3 className="text-lg font-semibold text-foreground mt-4">Nudity & Sexual Content</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Nudity or sexually explicit photos/videos</li>
                <li>Sexual content or solicitation</li>
                <li>Sexual harassment or unwanted advances</li>
                <li>Adult or pornographic content</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Hate & Harassment</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Hate speech targeting race, ethnicity, religion, gender, sexual orientation, disability, or nationality</li>
                <li>Bullying, harassment, or intimidation</li>
                <li>Threats of violence or harm</li>
                <li>Doxxing (sharing someone's private information)</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Violence & Dangerous Content</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Graphic violence or gore</li>
                <li>Content promoting self-harm or suicide</li>
                <li>Terrorist or extremist content</li>
                <li>Instructions for dangerous activities</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Illegal Activities</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Drug sales or promotion of illegal substances</li>
                <li>Weapons sales or dangerous items</li>
                <li>Human trafficking or exploitation</li>
                <li>Any illegal products or services</li>
                <li>Promotion of illegal activities</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-4">Spam & Scams</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Spam or repetitive messaging</li>
                <li>Scams, fraud, or pyramid schemes</li>
                <li>Phishing attempts</li>
                <li>Unauthorized advertising or promotions</li>
                <li>Cryptocurrency or investment scams</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">5. Intellectual Property</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Only post content you own or have permission to use</li>
                <li>Don't use copyrighted images, music, or videos without permission</li>
                <li>Respect others' creative work and intellectual property</li>
                <li>Don't impersonate brands, celebrities, or public figures</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">6. Events Guidelines</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Create genuine events with accurate information</li>
                <li>Don't use events for spam or commercial promotion without permission</li>
                <li>Ensure events are safe and legal</li>
                <li>Cancel events promptly if plans change</li>
                <li>Be respectful to all attendees</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">7. Reporting Violations</h2>
              <p className="text-muted-foreground">
                If you see content or behavior that violates these guidelines:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Report it immediately using the report button</li>
                <li>Provide specific details about the violation</li>
                <li>Block users who make you uncomfortable</li>
                <li>Don't engage with or retaliate against violators</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Our team reviews all reports within 24 hours and takes appropriate action, which may include warnings, content removal, or account suspension.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">8. Consequences of Violations</h2>
              <p className="text-muted-foreground">Violations may result in:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Warning:</strong> First-time minor violations</li>
                <li><strong>Content Removal:</strong> Deletion of violating posts or messages</li>
                <li><strong>Temporary Suspension:</strong> Account access restricted for a period</li>
                <li><strong>Permanent Ban:</strong> Account permanently deleted for serious or repeated violations</li>
                <li><strong>Legal Action:</strong> Illegal activities will be reported to authorities</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">9. Age Requirements</h2>
              <p className="text-muted-foreground">
                LinkNow is for users 18 years and older only. If we discover a user is under 18, their account will be immediately deleted. Parents should monitor their children's device usage.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">10. Commercial Use</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>LinkNow is for personal, non-commercial use</li>
                <li>Business promotion requires express written permission</li>
                <li>Don't use the platform for sales without authorization</li>
                <li>Influencer marketing or sponsorships must be disclosed</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">11. Your Responsibility</h2>
              <p className="text-muted-foreground">As a member of the LinkNow community:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>You are responsible for all activity on your account</li>
                <li>You agree to follow these guidelines and our Terms of Service</li>
                <li>You understand that LinkNow doesn't conduct background checks</li>
                <li>You acknowledge that you use the app at your own risk</li>
                <li>You agree to help maintain a positive community</li>
              </ul>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">12. Updates to Guidelines</h2>
              <p className="text-muted-foreground">
                We may update these guidelines from time to time to address new challenges and community needs. Material changes will be communicated via email or in-app notification. Continued use of LinkNow constitutes acceptance of updated guidelines.
              </p>
            </section>

            <section className="space-y-4 mt-6">
              <h2 className="text-xl font-semibold text-foreground">Contact Us</h2>
              <p className="text-muted-foreground">
                For questions about these Community Guidelines, please contact us at:
                <br />
                <br />
                <strong>Email:</strong> community@linknow.app
                <br />
                <strong>Support:</strong> support@linknow.app
              </p>
            </section>

            <section className="space-y-4 mt-6 bg-primary/5 p-4 rounded-lg border border-primary/20">
              <h3 className="text-lg font-semibold text-foreground">Remember</h3>
              <p className="text-muted-foreground">
                LinkNow is what we make it together. By following these guidelines, you help create a safe, welcoming community where genuine connections can flourish. Thank you for being part of LinkNow!
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

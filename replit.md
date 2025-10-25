# LinkNow - GPS-Based Proximity Social Networking App

## Overview
LinkNow is a mobile-first social networking application designed to connect users based on real-time GPS proximity (50-500 feet range). It targets conferences, events, and spontaneous networking, featuring a dark-mode exclusive, tech-forward design. The app's core purpose is to facilitate immediate, location-based connections and interactions among users. Key capabilities include GPS-based user discovery, real-time messaging, profile management, and connection requests.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Technology**: React 18 with TypeScript, Vite, Radix UI primitives with shadcn/ui, Tailwind CSS.
- **State Management**: TanStack Query (React Query).
- **Routing**: Custom client-side routing using view state management.
- **Design**: Dark mode exclusive with cyan and purple/magenta gradient accents, San Francisco system font, mobile-optimized with bottom navigation, component-based architecture.
- **Key Decisions**: Custom state-based routing for mobile context, heavy use of Radix UI for accessibility, mobile-first design, multi-step onboarding flow.

### Backend
- **Technology**: Node.js with Express.js, TypeScript with ES modules, esbuild for production.
- **Architecture**: RESTful API, in-memory storage (`MemStorage`) with an abstract storage layer (`IStorage`), middleware for logging, prepared session-based architecture.
- **Key Decisions**: Abstracted storage for easy database swapping, Vite integration for HMR, centralized error handling, static file serving for frontend assets.

### Data Storage
- **Current**: In-memory storage using JavaScript Maps.
- **Future**: Drizzle ORM configured for PostgreSQL (Neon serverless), with schema defined (`shared/schema.ts`) and migration system ready (`drizzle-kit`).
- **Schema**: Users table with UUIDs, Zod validation schemas for type safety, shared types between frontend and backend.
- **Migration Path**: Storage interface allows seamless transition to PostgreSQL with Drizzle schema defined and connection pooling configured.

### Feature Specifications
- **Authentication**: Traditional username/password authentication system using bcrypt hashing (10 rounds) with session-based auth. Users can sign up with email, password, and phone number, or log in with email/phone and password. Sessions are stored in httpOnly, secure cookies. Phone number from signup is automatically pre-filled in verification step for seamless onboarding. Password field is nullable in database to support legacy OIDC users. Two-factor authentication (2FA) available via authenticator apps using TOTP.
- **Phone Verification**: Required SMS verification during onboarding using Twilio integration. Users verify phone number with 6-digit code (10-minute expiry, 3 attempt limit, 1-minute rate limiting between sends). Server-side verification tracking prevents bypass - phone/email stored in verification_codes table and validated during profile creation. Verification happens after consent but before profile creation in onboarding flow. Phone number is pre-filled from signup for improved UX.
- **Proximity**: GPS-based discovery (50ft-100mi range), smart distance slider (feet to miles), rounded distance display, proximity overview showing "Nearby Users" count and closest user distance, quick location toggle button in Discover header for instant on/off control.
- **Global Search**: Platform-wide user search by name and interests, results ranked by proximity (nearest first) and interest match count, 300ms debounced input, automatic switching between nearby users and global search results. Nearby users are sorted by matching interests count (descending) then distance (ascending) to prioritize users with shared interests.
- **Messaging**: Real-time WebSocket chat with message persistence, per-conversation settings (mute notifications, read receipts toggle, unfriend access), privacy options limited to "Anyone" and "Friends" only (removed "Mutual Interests").
- **Connections**: Connection management system, friend requests, unfriend functionality, mutual blocking (users who block each other cannot see profiles, send messages, or view each other in discovery/search), clickable connections count on profile. Engagement score increases by 10 for both parties when a connection is accepted (requester and receiver).
- **User Interface**: Interactive proximity map with user popups, advanced filtering (distance, age, interests), comprehensive settings, directional page transitions, grid/map view toggle on Discover page, sticky headers with scroll-based animations (hide on scroll down, show on scroll up) across all pages (Discover, Messages, Connections, Settings, Analytics).
- **Profile Management**: Full profile editing with multiple photo upload capability (up to 6 additional public photos via Replit Object Storage), bio, interests with "View All" dialog showing 100+ predefined interests, social links including TikTok/YouTube/Facebook, username change feature with 14-day cooldown and availability check. Auto-hide profile privacy mode with time intervals (15min, 30min, 1hr, 2hr, 4hr, never) - only displayed when location tracking is enabled. Activity status tracking shows users as online when location updated within 2-minute window. Profile tracks tutorial completion, premium promo dismissal state, and last username change timestamp in database.
- **Personal Details Management**: Dedicated settings page for managing phone number, email, and birthday with password confirmation for security. Phone numbers and emails must be unique across all accounts - attempting to use a taken number/email shows error message. Birthday updates require 18+ validation with checks for invalid dates, future dates, and minimum age enforcement. Phone/email updates use two-step process: 1) enter new value with uniqueness check, 2) verify password. Delete account button allows users to permanently delete their account with password confirmation and session cleanup. Access via Settings → Personal Details button.
- **Password & Security**: Comprehensive security management page accessible from Personal Details. Features include password change (requires current password, new password, and confirm password), and two-factor authentication (2FA) using authenticator apps. 2FA implementation uses TOTP with QR code generation for easy setup. Users can enable/disable 2FA with proper verification. When enabling 2FA, users scan QR code with authenticator app (Google Authenticator, Authy, etc.) and verify with 6-digit code. Disabling 2FA requires password confirmation for security.
- **Language Selection**: Multi-language support with 5 languages based on Boca Raton/Miami demographics: English (en, default), Spanish (es), Haitian Creole (ht), Portuguese (pt), and French (fr). Language preference can be set during onboarding (step 2 preferences) and changed anytime in Settings. Stored in profiles.language field with strict validation via z.enum. Persists across sessions.
- **Monetization**: Premium offer with 3 tiers (Basic Free, Standard, Pro), tier selection tracking, premium feature gating, dismissible premium promotion section in both Discover grid and map views for basic tier users (positioned between map and proximity overview in map view). Dismissal state persisted to database.
- **Onboarding**: Multi-step flow for NEW USERS ONLY (during signup/login, never on refresh): 1) Landing page → Auth page (Login/Signup), 2) Phone verification via SMS (required - authenticated users only), 3) Profile creation with verified phone/optional email, 4) Premium tier selection (one-time). Phone verification uses Twilio with server-side validation - backend stores verified phone/email in verification_codes table and enforces during profile creation. Onboarding flags (phoneVerified, premiumOfferShown) stored in localStorage and cleared on logout. Existing users with profiles skip onboarding entirely - page refreshes maintain current view state.
- **Admin Access**: User roles managed via user_roles table with role field ("user", "moderator", "admin"). Admin account: username "danem" (dm030707@icloud.com). Admin users have access to moderation dashboard and verified accounts management.
- **Events**: Full event creation and discovery system with image upload capability integrated into Discover page (both grid and map views), GPS-based proximity, categories, attendance tracking, clickable event cards for detailed view, public/private event creation with friend invitation system for private events, Create Event dialog optimized for mobile (max-w-md, max-h-[70vh]), enhanced visual prominence with semibold titles and subtle borders. Private events are only visible to creator and invited friends.
- **Reporting**: Report user functionality with categories, descriptions, and evidence photo upload. Dialog optimized for mobile (max-w-sm, max-h-[70vh]) with scrollable content.
- **Contact Support**: Integrated email support system using Zoho SMTP via Nodemailer to send support requests to support@linknowapp.com. Users can submit categorized support tickets with email replies enabled. Uses direct SMTP integration (smtp.zoho.com, port 587, TLS) instead of third-party services.
- **Student Verification**: .edu email verification system for students with email-based verification codes. Accessible via Settings > "Add School Account" button. Users enter .edu email (must END with .edu), receive 6-digit verification code via Zoho SMTP, and upon successful verification gain verified student badge displayed on their profile (own profile and when viewed by others). Verified status shows graduation cap icon with "Student" badge and school name. **Email Management**: Verified users can change or delete their verification. Email changes have 14-day cooldown to prevent abuse - cooldown persists even if verification is removed. Prominent amber warning box reminds users to check spam folder for verification emails. Database tracks schoolEmail, isStudentVerified, schoolName, and lastSchoolEmailChange fields. **Uniqueness**: Phone numbers and student verification emails must be unique across all accounts - enforced at profile creation, updates, and verification endpoints with appropriate error messages.
- **Analytics**: Basic analytics dashboard for user engagement, demographics.
- **Help Center**: Comprehensive help system with 6 topic categories (Getting Started, Features & Functionality, Privacy & Safety, Events, Account & Billing, Technical Issues) containing 6-7 questions each. Identical content maintained between in-app FAQ (FAQ.tsx) and landing page help center (help.html) for consistency. Searchable with 300ms debounce, expandable question/answer format.
- **Design Enhancements**: Dark mode, gradient accents, glassmorphism, shimmer loading, refined shadows, map marker animations, San Francisco font, mobile-optimized dialogs, smooth header transitions. **Logo Animation**: Letter-by-letter wave animation on LinkNow logo that cycles every 20 seconds - each letter animates sequentially with bounce, scale, and brightness effects for modern visual engagement.

## External Dependencies

- **Database**: Neon Serverless PostgreSQL (configured for future use).
- **ORM**: Drizzle ORM.
- **Email Service**: Zoho SMTP via Nodemailer (for transactional emails including Contact Support to support@linknowapp.com and student verification codes). Uses direct SMTP integration with smtp.zoho.com, port 587, TLS.
- **SMS Service**: Twilio (for phone verification).
- **Package Manager**: npm.
- **Deployment**: Replit.
- **Fonts**: Google Fonts (Inter family).
- **UI Components**: Radix UI, shadcn/ui.
- **Form Handling**: React Hook Form, Zod.
- **Date Utilities**: date-fns.
- **Icons**: Lucide React, react-icons.
- **Development Tools**: TypeScript, Tailwind CSS, PostCSS.
# LinkNow - GPS-Based Proximity Social Networking App

## Overview

LinkNow is a mobile-first social networking application that connects users based on real-time GPS proximity (50-500 feet range). The app is designed for conferences, events, and spontaneous networking opportunities, featuring a dark-mode exclusive design inspired by modern dating apps like Bumble and Tinder with a tech-forward aesthetic.

**Core Functionality:**
- GPS-based user discovery with proximity detection
- Real-time messaging between connected users
- Profile creation and management
- Connection requests and management
- Location updates every 30 seconds for privacy

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Component Library**: Radix UI primitives with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Custom client-side routing using view state management (no React Router)

**Design System:**
- Dark mode exclusive with cyan (#00D9FF) and purple/magenta (#B827FC) gradient accents
- Typography: San Francisco system font (Apple's native font with cross-platform fallbacks)
- Mobile-optimized with max-width constraints and bottom navigation
- Component-based architecture with reusable UI primitives
- Proximity-first design principle emphasizing GPS-based connections

**Key Architectural Decisions:**
- **Custom Routing**: Uses React state-based view management instead of a traditional router, chosen for simpler state control in a mobile app context
- **Component Composition**: Heavy use of Radix UI headless components for accessibility and customization
- **Mobile-First Design**: Optimized for mobile devices with viewport restrictions and touch-friendly interfaces
- **Onboarding Flow**: Multi-step onboarding (Welcome → Location Permission → Profile Creation) before main app access

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Build Tool**: esbuild for production bundling
- **Development**: tsx for TypeScript execution in development

**Server Structure:**
- RESTful API pattern with `/api` prefix for all endpoints
- In-memory storage implementation (`MemStorage`) as the current data layer
- Middleware for request logging with response time tracking and JSON capture
- Session-based architecture prepared (connect-pg-simple dependency present)

**Key Architectural Decisions:**
- **Storage Abstraction**: Interface-based storage layer (`IStorage`) allowing easy swapping between in-memory and database implementations
- **Vite Integration**: Development server proxies through Express with HMR support
- **Error Handling**: Centralized error middleware for consistent error responses
- **Production Serving**: Static file serving for built frontend assets

### Data Storage

**Current Implementation:**
- In-memory storage using JavaScript Maps
- User schema with id, username, and password fields

**Prepared for PostgreSQL:**
- Drizzle ORM configured for PostgreSQL via Neon serverless
- Database schema defined in `shared/schema.ts`
- Migration system ready (`drizzle-kit` configured)
- WebSocket-based connection pooling for serverless environments

**Schema Design:**
- Users table with UUID primary keys (using `gen_random_uuid()`)
- Zod validation schemas for type-safe data operations
- Shared types between frontend and backend via TypeScript

**Migration Path:**
- Storage interface allows seamless transition from MemStorage to database implementation
- Drizzle schema already defined and ready for `db:push` command
- Connection pooling configured for production scaling

### External Dependencies

**Core Infrastructure:**
- **Database**: Neon Serverless PostgreSQL (configured but not yet active)
  - WebSocket-based connection pooling
  - Drizzle ORM for type-safe queries
- **Package Manager**: npm with lock file
- **Deployment Platform**: Replit (based on vite plugin imports)

**Key Third-Party Services:**
- **Fonts**: Google Fonts (Inter family)
- **UI Components**: Radix UI ecosystem for accessible primitives
- **Form Handling**: React Hook Form with Zod resolvers
- **Date Utilities**: date-fns for timestamp formatting
- **Icons**: Lucide React and react-icons (GitHub icon)

**Development Tools:**
- Replit-specific plugins (cartographer, dev-banner, runtime-error-modal)
- TypeScript for type safety
- Tailwind CSS with PostCSS

**Recent Updates (October 14, 2025):**
- ✅ Toggle button styling reverted: Simplified toggle switches from gradient design to cleaner h-5 w-9 size
- ✅ Nearby users statistics: Added proximity overview section showing user count and closest distance (privacy-conscious with rounded buckets)
- ✅ Events feature complete: Full event creation and discovery system with GPS-based proximity
  - Database schema with events and event_attendees tables
  - Backend API routes for creating events, fetching nearby events, and managing attendance
  - Events page UI with event list, create dialog, category filtering
  - Event validation: enforces endTime > startTime, requires geolocation before submission
  - Location caching: fetches GPS coordinates when dialog opens, validates before submit
  - Event categories: Conference, Meetup, Workshop, Social, Networking, Hackathon, Other
  - Events tab added to bottom navigation between Discover and Messages
- ✅ Unfriend confirmation dialog: Added "Are you sure?" confirmation before unfriending in Connections, UserPopup, and ChatRoom
- ✅ Report a Problem dialog: Functional dialog in Settings with category dropdown and description field
- ✅ Analytics premium titles visible: Premium section titles now clearly visible for non-premium users while content remains blurred
- ✅ Additional social links: Added TikTok, YouTube, and Facebook URL fields to profile (schema + Edit Profile)
- ✅ Unfriend functionality: Full unfriend feature with DELETE endpoint and UI in Connections, UserPopup, and ChatRoom
- ✅ UserPopup size reduced: Changed from max-h-[80vh] to max-h-[65vh] for better mobile UX
- ✅ Expanded interests to 150+: FilterDialog "View All" now shows comprehensive list with scrolling
- ✅ Toast feedback timing fix: Success toasts now only show after mutation completes (not premature)

**Recent Updates (October 13, 2025):**
- ✅ Saved Profiles feature: Users can save/bookmark profiles from UserPopup, view them in Settings
- ✅ Blocked Users feature: Users can block others from UserPopup dropdown, view blocked list in Settings
- ✅ Basic plan features updated: Unlimited Discovery, Standard Messaging, Basic Analytics, Interest-Based Filtering
- ✅ Premium/Pro plans now include Interest-Based Filtering feature
- ✅ Friend request error handling: Shows specific error messages (e.g., "You already have a connection with this user")
- ✅ Add Friend button visibility: Hides after connection exists, Message button centers automatically
- ✅ Chat messages loading fix: Existing conversations now display message history correctly
- ✅ Report functionality: Added Report option to UserPopup, Connections, and ChatRoom menus
- ✅ Auto-dismiss toasts: Toast notifications now auto-dismiss after 3 seconds with animated progress bar
- ✅ Connections page actions: 3-dot menu with Report and Block options for connected users
- ✅ Saved Profiles navigation: Back button goes to Settings, clicking user opens popup (not chat)
- ✅ ChatRoom actions menu: Functional 3-dot menu in header with Report and Block options
- ✅ Interest-Based Matching: Renamed from "Interests" in FilterDialog for clarity

**Recent Updates (October 11, 2025):**
- ✅ Distance preference persistence: maxDistance now loads from profile and persists across refreshes
- ✅ Messaging Privacy wording: changed from "Visibility Settings" to "Messaging Privacy" (controls who can message)
- ✅ Messaging restrictions backend: enforces Friends/Mutual Interests privacy modes via connection status
- ✅ Premium tier spacing increased: gap-12 md:gap-16 for better visual separation
- ✅ Multiline bio support: added whitespace-pre-line to preserve line breaks
- ✅ View Analytics button relocated: now in ProfileHeader after interests section

**Recent Updates (October 10, 2025):**
- ✅ Fixed duplicate users in Discover page (deduplication in getNearbyUsers)
- ✅ Removed phone verification requirement from onboarding
- ✅ Real-time WebSocket chat messaging fully working (added /ws path and message relay)
- ✅ Replit Auth integration complete
- ✅ Added consent/terms acceptance flow before profile creation (18+, ToS, Privacy Policy)
- ✅ Consent flow robustness: clears localStorage flags when authenticated user has no profile
- ✅ Implemented modern UserPopup modal with proper positioning (top-10vh, max-h-80vh)
- ✅ Created comprehensive Settings page with Premium, Help & Support, Legal sections
- ✅ Added working filter functionality (distance, age range, interests)
- ✅ Smart distance slider: feet (50-500) → miles (3-100) in CreateProfile & FilterDialog
- ✅ Rounded proximity display buckets: under 50ft, 100ft, 250ft, 500ft, 1mi, 3mi, 10mi, etc.
- ✅ Message button in UserPopup now properly navigates to chat
- ✅ Age display: under username in profile, removed from discovery cards, kept in popup
- ✅ View Analytics button with gradient color (primary → chart-2)
- ✅ Friend Requests & Recently Clicked sections added to both grid and map views
- ✅ Vibrant colored interests badges on discovery cards (cyan, purple, green gradients)
- ✅ Settings icon in Discover header now navigates to Settings page
- ✅ Map view shows even when no users nearby
- ✅ Directional page transitions matching navigation (left/right swipe based on tab order)
- ✅ Complete Edit Profile functionality with photo upload, bio, interests, social links
- ✅ Username validation with real-time uniqueness checking and visual feedback
- ✅ Added occupation, education, company, location optional fields to profile creation
- ✅ Premium offer redesigned with 3 tiers (Basic Free, Standard $9.99, Pro $19.99)
- ✅ Tier selection tracking in localStorage (key: selectedTier, values: basic/standard/pro)
- ✅ Photo upload via Replit Object Storage with custom PhotoUploader component
- ✅ Enhanced visual design with glassmorphism, shimmer loading, refined shadows
- ✅ Map marker animations: slower 5s duration, reduced sway distance (margin-based)
- ✅ Online badge repositioned below distance indicator on discovery cards
- ✅ Account Information section in Profile (Member since, Account Status, Plan display)
- ✅ Premium feature gating: Best Times to Network blurred for basic users with upgrade prompt
- ✅ Analytics demographics section with gender ratio visualization
- ✅ Animated gradients (6s gradient-shift) applied globally across all screens
- ✅ "No nearby users found" message with card border styling
- ✅ Toggle switches sped up to 100ms transition duration
- ✅ Basic plan features updated: Unlimited discovery, Standard messaging, Basic Analytics
- ✅ Settings reorganized: Privacy & Security above Notifications
- ✅ Premium tier localStorage fix: consistent key naming and lowercase values
- ✅ Premium offer flow fixed: clears localStorage flag in CreateProfile to ensure offer shows
- ✅ Landing page messaging updated: Privacy First, Smart Matching, Real-time focus
- ✅ View Analytics button repositioned above Professional Info on Profile page
- ✅ Visibility Settings added: Anyone/Friends/Mutual Interests in CreateProfile & Settings
- ✅ Premium tier spacing increased: gap-8 md:gap-10 for better visual separation
- ✅ All existing accounts cleared for fresh start (database reset)

**Completed Features:**
- GPS-based proximity detection with configurable range (50ft-100mi)
- Smart distance slider transitioning from feet to miles
- Distance preference persistence (saves to profile, loads on refresh)
- Rounded distance display (no exact distances shown)
- Real-time WebSocket chat with message persistence and relay
- Connection management system with Friend Requests UI
- Interactive proximity map with user popups and floating/swaying animations
- Advanced filtering system (distance, age, interests)
- Comprehensive settings with privacy controls
- Visibility Settings: Anyone/Friends/Mutual Interests (in onboarding & settings)
- Premium offer with 3 tiers (Basic Free, Standard $9.99, Pro $19.99)
- Tier selection tracking for analytics
- Consent and terms acceptance flow (with localStorage robustness)
- Dark mode exclusive design with gradient accents and glassmorphism
- Analytics dashboard with engagement tracking and insights
- Profile editing with comprehensive customization options
- Photo upload via Replit Object Storage
- Username validation with real-time uniqueness checking
- Enhanced visual design (shimmer loading, refined shadows, backdrop blur)
- Floating/swaying animation on proximity map markers
- Directional page transitions for natural navigation flow
- San Francisco system font throughout entire app
- Saved Profiles: Bookmark users from UserPopup, view saved list in Settings
- Blocked Users: Block users from UserPopup, manage blocked list in Settings

**In Progress:**
- Language localization support

**Planned Features:**
- Premium tier activation system with payment integration
- Advanced analytics dashboard with deeper insights
- Extended proximity range for premium users
- Push notifications for new connections and messages
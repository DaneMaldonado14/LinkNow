# LinkNow - Design Guidelines

## Design Approach
**Reference-Based Approach**: The design follows the provided Figma mockups exactly, drawing inspiration from modern dating/social apps like Bumble and Tinder with a tech-forward aesthetic similar to Discord's dark mode implementation.

## Core Design Principles
- **Proximity-First**: Every interface element reinforces the GPS-based connection concept
- **Dark Mode Exclusive**: Pure dark theme optimized for mobile usage in various lighting conditions
- **Action-Oriented**: Clear CTAs and intuitive navigation for quick user interactions
- **Real-Time Feedback**: Immediate visual confirmation for location updates, messages, and connections

## Color Palette

### Dark Mode (Primary)
- **Background**: 15 8% 8% (Deep charcoal)
- **Surface**: 240 8% 12% (Elevated dark surface)
- **Card Background**: 240 6% 15% (Subtle elevation)

### Brand Colors
- **Primary Cyan**: 190 100% 50% (#00D9FF) - User proximity indicators, active states, primary buttons
- **Secondary Purple/Magenta**: 280 96% 56% (#B827FC) - Gradient accents, secondary actions, highlights
- **Gradient**: Linear cyan-to-purple for headers, special features, and emphasis areas

### Semantic Colors
- **Success/Online**: 150 70% 50% (Green for active users)
- **Warning/Distance**: 35 100% 60% (Amber for proximity alerts)
- **Text Primary**: 0 0% 95% (Near white)
- **Text Secondary**: 0 0% 60% (Muted gray)
- **Text Tertiary**: 0 0% 45% (Subtle gray)

## Typography

### Font System
- **Primary**: 'Inter' via Google Fonts - clean, modern, excellent mobile readability
- **Display**: 'Inter' at bold weights (600-700) for headers and emphasis

### Type Scale
- **Hero/Display**: text-4xl to text-5xl, font-bold (onboarding screens)
- **Headers**: text-2xl to text-3xl, font-semibold (section titles)
- **Body Large**: text-lg, font-medium (primary content)
- **Body**: text-base, font-normal (standard text)
- **Small/Caption**: text-sm, font-normal (metadata, timestamps)
- **Micro**: text-xs, font-medium (labels, badges)

## Layout System

### Spacing Primitives
Primary spacing units: **2, 4, 6, 8, 12, 16** (Tailwind scale)
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Card margins: m-4, mx-4
- Icon padding: p-2, p-3

### Container Strategy
- **Mobile-First**: max-w-md mx-auto (centered mobile container)
- **Cards**: Rounded corners (rounded-2xl), subtle shadows
- **Full-bleed elements**: Maps, images use w-full with safe area padding

### Grid System
- **User Cards**: Grid of 2 columns on mobile (grid-cols-2 gap-4)
- **Profile Info**: Single column stack with flex row for metadata
- **Chat List**: Single column with dividers

## Component Library

### Navigation
- **Bottom Tab Bar**: Fixed bottom navigation with 4-5 icons, cyan active state
- **Back Button**: Top-left with chevron-left icon, white with opacity
- **Header**: Gradient background (cyan to purple), 56px height, centered title

### Buttons
- **Primary**: Cyan background, white text, rounded-full, py-4 px-8, font-semibold
- **Secondary**: Purple outline, transparent background, cyan text on hover
- **Ghost**: No background, cyan text, tap feedback only
- **Icon Buttons**: 40x40px touch target, p-2, rounded-full, cyan on active

### Cards
- **User Discovery Cards**: 
  - Aspect ratio 3:4 portrait
  - Profile photo with gradient overlay at bottom
  - Name, age, distance in overlay
  - Rounded-2xl, shadow-lg
  - Tap to expand or swipe actions

- **Chat Preview Cards**:
  - Horizontal layout: avatar (48px) + content + timestamp
  - Unread indicator (cyan dot)
  - Last message preview (2 line clamp)
  - py-3 px-4, border-b divider

- **Profile Cards**:
  - Full-width header with cover photo blur effect
  - Profile photo (128px) overlapping header
  - Bio section with rounded-xl background
  - Interest tags with cyan borders, rounded-full

### Forms & Inputs
- **Text Input**: 
  - Dark background (240 8% 10%)
  - Cyan border on focus
  - Rounded-xl, py-3 px-4
  - White text, gray placeholder

- **Search Bar**:
  - Prominent on discovery screen
  - Search icon left, filter icon right
  - Sticky position on scroll

### Data Display
- **Distance Indicator**: 
  - Cyan badge with location icon
  - Absolute position on user cards
  - Rounded-full, text-xs, px-3 py-1

- **Online Status**:
  - Green dot indicator (12px)
  - Absolute positioned on avatar
  - Ring-2 ring-background for contrast

- **Proximity Map**:
  - Dark mode map tiles (Mapbox dark theme)
  - Custom cyan markers for users
  - Radius circle visualization (50-500ft)

### Overlays & Modals
- **Bottom Sheet**: 
  - Slide up animation
  - Rounded-t-3xl
  - Drag handle at top
  - Backdrop blur with opacity-80

- **Toast Notifications**:
  - Top slide-in animation
  - Cyan accent border-l-4
  - 4 second auto-dismiss

## Animations

### Micro-Interactions
- **Button Press**: Scale-95 on active, 100ms ease-out
- **Card Tap**: Scale-98 with subtle shadow increase
- **Tab Switch**: Smooth icon color transition (200ms)
- **Like/Connect**: Heart icon scale pulse (scale-110 then scale-100)

### Page Transitions
- **Slide Navigation**: Horizontal slide for forward/back (300ms ease-in-out)
- **Fade In**: Opacity 0 to 100 for new content (200ms)
- **Modal Entry**: Slide up with fade backdrop (250ms)

### Real-Time Updates
- **New Message**: Gentle pulse on chat icon badge
- **Proximity Update**: Ripple effect from user marker on map
- **Distance Change**: Number fade transition (150ms)

### Performance Notes
- Use transform and opacity only for animations
- Leverage will-change for scroll-driven animations
- Limit concurrent animations to 3 maximum

## Images

### Profile Photos
- **Avatar Sizes**: 32px (xs), 48px (sm), 64px (md), 128px (lg), 256px (xl)
- **Aspect Ratio**: 1:1 square with rounded-full or rounded-2xl
- **Fallback**: Gradient placeholder with user initials

### Content Images
- **Map View**: Full-screen background, interactive Mapbox integration
- **Cover Photos**: 16:9 aspect ratio, blur overlay for text readability
- **Onboarding Illustrations**: Minimal line art with cyan/purple gradients

### Image Treatment
- **Active Users**: Subtle cyan glow filter (drop-shadow)
- **Inactive**: Grayscale filter with reduced opacity
- **Loading State**: Skeleton with animated gradient shimmer

## Special Features

### Proximity Visualization
- **Map Markers**: Custom cyan pin icons with user thumbnails
- **Radius Circle**: Translucent cyan circle showing detection range
- **Distance Lines**: Subtle connecting lines between nearby users

### Chat Interface
- **Message Bubbles**: 
  - Sent: Cyan background, white text, rounded-r-xl
  - Received: Dark surface, white text, rounded-l-xl
  - Timestamps: Small gray text below
- **Typing Indicator**: Three bouncing dots in cyan
- **Attachment Preview**: Rounded thumbnails with file type icons

### Onboarding Flow
- **Welcome Screen**: Full-screen gradient background (cyan to purple), centered logo, tagline
- **Permission Requests**: Clear iconography, benefit-focused copy, primary CTA
- **Profile Setup**: Step indicator at top, progress bar in cyan
- **Photo Upload**: Dashed border dropzone, camera icon, cyan accent on active

This design system creates a cohesive, modern proximity-based networking experience that prioritizes user discovery, real-time interaction, and location-aware features while maintaining visual consistency across all screens.
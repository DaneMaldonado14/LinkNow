import { useState, useEffect } from "react";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { LocationProvider } from "@/contexts/LocationContext";
import { useLanguageSync } from "@/hooks/useLanguageSync";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import PhoneVerification from "@/pages/PhoneVerification";
import CreateProfile from "@/pages/CreateProfile";
import PremiumOffer from "@/pages/PremiumOffer";
import Discover from "@/pages/Discover";
import Messages from "@/pages/Messages";
import ChatRoom from "@/pages/ChatRoom";
import Connections from "@/pages/Connections";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Analytics from "@/pages/Analytics";
import ChooseYourPlan from "@/pages/ChooseYourPlan";
import SavedProfiles from "@/pages/SavedProfiles";
import BlockedUsers from "@/pages/BlockedUsers";
import DeletedChats from "@/pages/DeletedChats";
import EditProfile from "@/components/EditProfile";
import PersonalDetails from "@/pages/PersonalDetails";
import PasswordSecurity from "@/pages/PasswordSecurity";
import FAQ from "@/pages/FAQ";
import FAQDetail from "@/pages/FAQDetail";
import ContactSupport from "@/pages/ContactSupport";
import SchoolVerification from "@/pages/SchoolVerification";
import TermsOfService from "@/pages/TermsOfService";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import CommunityGuidelines from "@/pages/CommunityGuidelines";
import SafetyCenter from "@/pages/SafetyCenter";
import AdminDashboard from "@/pages/AdminDashboard";
import VerifiedAccounts from "@/pages/VerifiedAccounts";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";

type ViewState = 
  | { type: 'main'; tab: 'discover' | 'messages' | 'connections' | 'profile'; connectionsTab?: 'all' | 'pending' | 'sent' }
  | { type: 'chat'; userId: string; userName: string }
  | { type: 'settings' }
  | { type: 'personalDetails' }
  | { type: 'passwordSecurity' }
  | { type: 'analytics'; returnTo?: ViewState }
  | { type: 'admin' }
  | { type: 'verifiedAccounts' }
  | { type: 'choosePlan'; returnTo?: ViewState }
  | { type: 'savedProfiles' }
  | { type: 'blockedUsers' }
  | { type: 'deletedChats' }
  | { type: 'editProfile' }
  | { type: 'faq'; returnTo?: ViewState }
  | { type: 'faqDetail'; topicId: string }
  | { type: 'contactSupport'; returnTo?: ViewState }
  | { type: 'schoolVerification' }
  | { type: 'safetyCenter' }
  | { type: 'termsOfService' }
  | { type: 'privacyPolicy' }
  | { type: 'communityGuidelines' };

function Router() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [viewState, setViewState] = useState<ViewState>({ type: 'main', tab: 'discover' });
  const [previousTab, setPreviousTab] = useState<'discover' | 'messages' | 'connections' | 'profile'>('discover');
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right' | 'none'>('none');
  const [showAuth, setShowAuth] = useState(false);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(() => {
    return localStorage.getItem('phoneVerified') === 'true';
  });
  const [profileCreated, setProfileCreated] = useState(() => {
    return localStorage.getItem('profileCreated') === 'true';
  });
  const [premiumOfferShown, setPremiumOfferShown] = useState(() => {
    return localStorage.getItem('premiumOfferShown') === 'true';
  });

  const currentUser = user as any;

  // Detect if user was in middle of signup and show Auth page directly
  useEffect(() => {
    // If NOT authenticated, check if user was in middle of signup
    if (!isAuthenticated) {
      // Check if any onboarding flags exist - this means they were mid-signup
      const wasInSignup = localStorage.getItem('phoneVerified') === 'false' || 
                          localStorage.getItem('profileCreated') === 'false' ||
                          localStorage.getItem('signupPhoneNumber');
      
      if (wasInSignup) {
        // User was in middle of signup - show Auth page directly
        setShowAuth(true);
      }
      
      // Clear all onboarding flags and signup data
      localStorage.removeItem('phoneVerified');
      localStorage.removeItem('profileCreated');
      localStorage.removeItem('premiumOfferShown');
      localStorage.removeItem('signupPhoneNumber');
      localStorage.removeItem('signupEmail');
      localStorage.removeItem('verifiedPhoneNumber');
      localStorage.removeItem('verifiedEmail');
      localStorage.removeItem('phoneVerificationSkipped');
      setPhoneVerified(false);
      setProfileCreated(false);
      setPremiumOfferShown(false);
      setShowPhoneVerification(false);
    }
  }, [isAuthenticated]);

  // Sync user's language preference with i18n
  useLanguageSync();

  // Calculate transition direction when tab changes
  const handleTabChange = (newTab: 'discover' | 'messages' | 'connections' | 'profile') => {
    const tabOrder = ['discover', 'messages', 'connections', 'profile'];
    const previousIndex = tabOrder.indexOf(previousTab);
    const newIndex = tabOrder.indexOf(newTab);
    
    if (newIndex > previousIndex) {
      setTransitionDirection('right');
    } else if (newIndex < previousIndex) {
      setTransitionDirection('left');
    } else {
      setTransitionDirection('none');
    }
    
    setPreviousTab(newTab);
    setViewState({ type: 'main', tab: newTab });
  };

  const handlePhoneVerified = () => {
    localStorage.setItem('phoneVerified', 'true');
    setPhoneVerified(true);
    // Don't redirect - just move to next step (profile creation)
  };

  const handlePremiumAccept = async (tier: 'standard' | 'pro') => {
    localStorage.setItem('premiumOfferShown', 'true');
    localStorage.setItem('selectedTier', tier);
    
    // Automatically enable Boost Profile for premium users
    try {
      await apiRequest("PATCH", "/api/profile/premium-features", {
        boostProfile: true,
        tier: tier
      });
    } catch (error) {
      console.error("Failed to enable boost profile:", error);
    }
    
    toast({
      title: `${tier === 'standard' ? 'Standard' : 'Pro'} Plan Activated`,
      description: "Your 7-day free trial has started!",
    });
    // Reload to main app after premium offer accepted
    setTimeout(() => window.location.reload(), 1500);
  };

  const handlePremiumSkip = () => {
    localStorage.setItem('premiumOfferShown', 'true');
    localStorage.setItem('selectedTier', 'basic');
    // Reload to main app after skipping premium offer
    window.location.reload();
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      localStorage.clear();
      window.location.href = "/";
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle unauthorized errors globally
  useEffect(() => {
    const handleError = (error: any) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Session Expired",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      }
    };

    window.addEventListener('unhandledrejection', (event) => {
      handleError(event.reason);
    });

    return () => {
      window.removeEventListener('unhandledrejection', handleError);
    };
  }, [toast]);

  // Add timeout for loading state to prevent infinite spinning
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true);
        // Redirect to landing page after 10 seconds of loading
        window.location.href = '/';
      }, 10000);
      
      return () => clearTimeout(timer);
    } else {
      setLoadingTimeout(false);
    }
  }, [isLoading]);

  // Show loading state (with timeout protection)
  if (isLoading && !loadingTimeout) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth or landing page if not authenticated
  if (!isAuthenticated) {
    if (showAuth) {
      return <Auth onSuccess={async () => {
        // After successful auth, invalidate user query to trigger refetch
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        setShowAuth(false);
        // Clear onboarding flags when starting fresh auth
        setShowPhoneVerification(false);
      }} />;
    }
    return <Landing onShowAuth={() => setShowAuth(true)} />;
  }

  // ONBOARDING FLOW - Only show if authenticated AND session is incomplete
  // If session is destroyed (refresh), isAuthenticated becomes false and user sees login
  // This prevents showing onboarding pages after refresh
  if (isAuthenticated && currentUser?.sessionIncomplete && !currentUser?.profile) {
    // Step 1: Show phone verification first (during signup only)
    if (!phoneVerified) {
      return <PhoneVerification onComplete={handlePhoneVerified} />;
    }
    
    // Step 2: Show profile creation after phone verification
    if (!profileCreated) {
      return <CreateProfile onComplete={() => {
        // Mark profile as created but don't show premium yet
        localStorage.setItem('profileCreated', 'true');
        setProfileCreated(true);
        // Don't reload - just update state to show premium offer next
      }} />;
    }
    
    // Step 3: Show premium offer AFTER profile creation (only if not yet shown)
    if (!premiumOfferShown) {
      return (
        <PremiumOffer 
          onAccept={handlePremiumAccept}
          onSkip={handlePremiumSkip}
        />
      );
    }
    
    // All onboarding steps complete - show loading while profile is being fetched
    // Premium handlers will reload the page, which will refetch the user with profile
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // IF USER HAS A PROFILE: They've completed onboarding - go straight to main app
  // NEVER show phone verification or premium offer again

  // Handle different view states
  if (viewState.type === 'chat') {
    return (
      <PageTransition pageKey={`chat-${viewState.userId}`} direction="none">
        <ChatRoom 
          userId={viewState.userId}
          userName={viewState.userName}
          onBack={() => handleTabChange('messages')} 
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'settings') {
    return (
      <PageTransition pageKey="settings" direction="none">
        <Settings 
          onBack={() => handleTabChange('discover')}
          onEditProfile={() => setViewState({ type: 'editProfile' })}
          onPersonalDetails={() => setViewState({ type: 'personalDetails' })}
          onUpgrade={() => setViewState({ type: 'choosePlan', returnTo: { type: 'settings' } })}
          onSavedProfiles={() => setViewState({ type: 'savedProfiles' })}
          onBlockedUsers={() => setViewState({ type: 'blockedUsers' })}
          onDeletedChats={() => setViewState({ type: 'deletedChats' })}
          onFAQ={() => setViewState({ type: 'faq' })}
          onContactSupport={() => setViewState({ type: 'contactSupport' })}
          onSchoolVerification={() => setViewState({ type: 'schoolVerification' })}
          onSafetyCenter={() => setViewState({ type: 'safetyCenter' })}
          onTermsOfService={() => setViewState({ type: 'termsOfService' })}
          onPrivacyPolicy={() => setViewState({ type: 'privacyPolicy' })}
          onCommunityGuidelines={() => setViewState({ type: 'communityGuidelines' })}
          onAdminPanel={() => setViewState({ type: 'admin' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'personalDetails') {
    return (
      <PageTransition pageKey="personalDetails" direction="none">
        <PersonalDetails 
          onBack={() => setViewState({ type: 'settings' })}
          onPasswordSecurity={() => setViewState({ type: 'passwordSecurity' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'passwordSecurity') {
    return (
      <PageTransition pageKey="passwordSecurity" direction="none">
        <PasswordSecurity 
          onBack={() => setViewState({ type: 'personalDetails' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'safetyCenter') {
    return (
      <PageTransition pageKey="safetyCenter" direction="none">
        <SafetyCenter 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'analytics') {
    return (
      <PageTransition pageKey="analytics" direction="none">
        <Analytics 
          onBack={() => setViewState(viewState.returnTo || { type: 'main', tab: 'profile' })}
          onUpgrade={() => setViewState({ type: 'choosePlan', returnTo: { type: 'analytics', returnTo: viewState.returnTo } })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'choosePlan') {
    return (
      <PageTransition pageKey="choosePlan" direction="none">
        <ChooseYourPlan 
          onBack={() => setViewState(viewState.returnTo || { type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'savedProfiles') {
    return (
      <PageTransition pageKey="savedProfiles" direction="none">
        <SavedProfiles 
          onBack={() => setViewState({ type: 'settings' })}
          onUserClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'blockedUsers') {
    return (
      <PageTransition pageKey="blockedUsers" direction="none">
        <BlockedUsers 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'deletedChats') {
    return (
      <PageTransition pageKey="deletedChats" direction="none">
        <DeletedChats 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'editProfile') {
    return (
      <PageTransition pageKey="editProfile" direction="none">
        <EditProfile 
          onBack={() => handleTabChange('profile')}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'faq') {
    return (
      <PageTransition pageKey="faq" direction="none">
        <FAQ 
          onBack={() => setViewState(viewState.returnTo || { type: 'settings' })}
          onTopicClick={(topicId) => setViewState({ type: 'faqDetail', topicId })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'faqDetail') {
    return (
      <PageTransition pageKey="faqDetail" direction="none">
        <FAQDetail 
          topicId={viewState.topicId}
          onBack={() => setViewState({ type: 'faq' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'contactSupport') {
    return (
      <PageTransition pageKey="contactSupport" direction="none">
        <ContactSupport 
          onBack={() => setViewState(viewState.returnTo || { type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'schoolVerification') {
    return (
      <PageTransition pageKey="schoolVerification" direction="none">
        <SchoolVerification 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'termsOfService') {
    return (
      <PageTransition pageKey="termsOfService" direction="none">
        <TermsOfService 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'privacyPolicy') {
    return (
      <PageTransition pageKey="privacyPolicy" direction="none">
        <PrivacyPolicy 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'communityGuidelines') {
    return (
      <PageTransition pageKey="communityGuidelines" direction="none">
        <CommunityGuidelines 
          onBack={() => setViewState({ type: 'settings' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'admin') {
    return (
      <PageTransition pageKey="admin" direction="none">
        <AdminDashboard 
          onViewVerifiedAccounts={() => setViewState({ type: 'verifiedAccounts' })}
        />
      </PageTransition>
    );
  }

  if (viewState.type === 'verifiedAccounts') {
    return (
      <PageTransition pageKey="verifiedAccounts" direction="none">
        <VerifiedAccounts 
          onBack={() => setViewState({ type: 'admin' })}
        />
      </PageTransition>
    );
  }

  const activeTab = viewState.type === 'main' ? viewState.tab : 'discover';

  return (
    <div className="relative">
      <PageTransition pageKey={activeTab} direction={transitionDirection}>
        {activeTab === 'discover' && (
          <Discover 
            onMessageClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
            onSettingsClick={() => setViewState({ type: 'settings' })}
            onUpgrade={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'discover' } })}
            onNavigate={(page) => {
              if (page === 'messages') handleTabChange('messages');
              else if (page === 'connections') handleTabChange('connections');
              else if (page === 'profile') handleTabChange('profile');
              else if (page === 'settings') setViewState({ type: 'settings' });
            }}
            onAnalytics={() => setViewState({ type: 'analytics', returnTo: { type: 'main', tab: 'discover' } })}
            onPremium={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'discover' } })}
            onHelp={() => setViewState({ type: 'faq', returnTo: { type: 'main', tab: 'discover' } })}
            onContactSupport={() => setViewState({ type: 'contactSupport', returnTo: { type: 'main', tab: 'discover' } })}
            onFriendRequests={() => setViewState({ type: 'main', tab: 'connections', connectionsTab: 'pending' })}
            onLogout={handleLogout}
          />
        )}
        {activeTab === 'messages' && (
          <Messages 
            onChatClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
            onNavigate={(page) => {
              if (page === 'discover') handleTabChange('discover');
              else if (page === 'connections') handleTabChange('connections');
              else if (page === 'profile') handleTabChange('profile');
              else if (page === 'settings') setViewState({ type: 'settings' });
            }}
            onAnalytics={() => setViewState({ type: 'analytics', returnTo: { type: 'main', tab: 'messages' } })}
            onPremium={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'messages' } })}
            onHelp={() => setViewState({ type: 'faq', returnTo: { type: 'main', tab: 'messages' } })}
            onContactSupport={() => setViewState({ type: 'contactSupport', returnTo: { type: 'main', tab: 'messages' } })}
            onFriendRequests={() => setViewState({ type: 'main', tab: 'connections', connectionsTab: 'pending' })}
            onLogout={handleLogout}
          />
        )}
        {activeTab === 'connections' && (
          <Connections 
            onMessageClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
            onNavigate={(page) => {
              if (page === 'discover') handleTabChange('discover');
              else if (page === 'messages') handleTabChange('messages');
              else if (page === 'profile') handleTabChange('profile');
              else if (page === 'settings') setViewState({ type: 'settings' });
            }}
            onAnalytics={() => setViewState({ type: 'analytics', returnTo: { type: 'main', tab: 'connections' } })}
            onPremium={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'connections' } })}
            onHelp={() => setViewState({ type: 'faq', returnTo: { type: 'main', tab: 'connections' } })}
            onContactSupport={() => setViewState({ type: 'contactSupport', returnTo: { type: 'main', tab: 'connections' } })}
            onFriendRequests={() => setViewState({ type: 'main', tab: 'connections', connectionsTab: 'pending' })}
            onLogout={handleLogout}
            defaultTab={viewState.type === 'main' && viewState.tab === 'connections' ? viewState.connectionsTab : undefined}
          />
        )}
        {activeTab === 'profile' && (
          <Profile 
            onSettings={() => setViewState({ type: 'settings' })}
            onAnalytics={() => setViewState({ type: 'analytics' })}
            onUpgrade={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'profile' } })}
            onEditProfile={() => setViewState({ type: 'editProfile' })}
            onConnections={() => handleTabChange('connections')}
            onNavigate={(page) => {
              if (page === 'discover') handleTabChange('discover');
              else if (page === 'messages') handleTabChange('messages');
              else if (page === 'connections') handleTabChange('connections');
              else if (page === 'settings') setViewState({ type: 'settings' });
            }}
            onPremium={() => setViewState({ type: 'choosePlan', returnTo: { type: 'main', tab: 'profile' } })}
            onHelp={() => setViewState({ type: 'faq', returnTo: { type: 'main', tab: 'profile' } })}
            onContactSupport={() => setViewState({ type: 'contactSupport', returnTo: { type: 'main', tab: 'profile' } })}
            onFriendRequests={() => setViewState({ type: 'main', tab: 'connections', connectionsTab: 'pending' })}
            onLogout={handleLogout}
          />
        )}
      </PageTransition>
      
      <BottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        unreadMessages={0}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <LocationProvider>
            <Router />
            <Toaster />
          </LocationProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

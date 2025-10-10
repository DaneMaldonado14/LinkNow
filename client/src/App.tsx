import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "@/hooks/useLocation";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Landing from "@/pages/Landing";
import Consent from "@/pages/Consent";
import CreateProfile from "@/pages/CreateProfile";
import Discover from "@/pages/Discover";
import Messages from "@/pages/Messages";
import ChatRoom from "@/pages/ChatRoom";
import Connections from "@/pages/Connections";
import Profile from "@/pages/Profile";
import UserProfile from "@/pages/UserProfile";
import Settings from "@/pages/Settings";
import Analytics from "@/pages/Analytics";
import ChooseYourPlan from "@/pages/ChooseYourPlan";
import BottomNav from "@/components/BottomNav";

type ViewState = 
  | { type: 'main'; tab: 'discover' | 'messages' | 'connections' | 'profile' }
  | { type: 'chat'; userId: string; userName: string }
  | { type: 'userProfile'; userId: string }
  | { type: 'settings' }
  | { type: 'analytics' }
  | { type: 'choosePlan' };

function Router() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [viewState, setViewState] = useState<ViewState>({ type: 'main', tab: 'discover' });
  const [consentAccepted, setConsentAccepted] = useState(() => {
    return localStorage.getItem('consentAccepted') === 'true';
  });

  // Initialize location tracking for authenticated users
  useLocation();

  const currentUser = user as any;

  const handleConsentAccept = () => {
    localStorage.setItem('consentAccepted', 'true');
    setConsentAccepted(true);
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

  // Show loading state
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show landing page if not authenticated
  if (!isAuthenticated) {
    return <Landing />;
  }

  // Show consent page if user hasn't accepted terms yet
  if (!consentAccepted) {
    return <Consent onAccept={handleConsentAccept} />;
  }

  // Show profile creation if user doesn't have a profile
  if (!currentUser?.profile) {
    return <CreateProfile onComplete={() => window.location.reload()} />;
  }

  // Handle different view states
  if (viewState.type === 'chat') {
    return (
      <ChatRoom 
        userId={viewState.userId}
        userName={viewState.userName}
        onBack={() => setViewState({ type: 'main', tab: 'messages' })} 
      />
    );
  }

  if (viewState.type === 'userProfile') {
    return (
      <UserProfile
        userId={viewState.userId}
        onBack={() => setViewState({ type: 'main', tab: 'discover' })}
        onMessage={() => {
          // We'll get the user name from the UserProfile component
          setViewState({ 
            type: 'chat', 
            userId: viewState.userId,
            userName: 'User' // Placeholder, will be updated by the profile data
          });
        }}
      />
    );
  }

  if (viewState.type === 'settings') {
    return (
      <Settings 
        onBack={() => setViewState({ type: 'main', tab: 'profile' })}
        onUpgrade={() => setViewState({ type: 'choosePlan' })}
      />
    );
  }

  if (viewState.type === 'analytics') {
    return (
      <Analytics 
        onBack={() => setViewState({ type: 'main', tab: 'profile' })}
      />
    );
  }

  if (viewState.type === 'choosePlan') {
    return (
      <ChooseYourPlan 
        onBack={() => setViewState({ type: 'settings' })}
      />
    );
  }

  const activeTab = viewState.type === 'main' ? viewState.tab : 'discover';

  return (
    <div className="relative">
      {activeTab === 'discover' && (
        <Discover 
          onUserClick={(userId) => setViewState({ type: 'userProfile', userId })}
        />
      )}
      {activeTab === 'messages' && (
        <Messages 
          onChatClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
        />
      )}
      {activeTab === 'connections' && (
        <Connections 
          onUserClick={(userId) => setViewState({ type: 'userProfile', userId })}
          onMessageClick={(userId, userName) => setViewState({ type: 'chat', userId, userName })}
        />
      )}
      {activeTab === 'profile' && (
        <Profile 
          onSettings={() => setViewState({ type: 'settings' })}
          onAnalytics={() => setViewState({ type: 'analytics' })}
          onUpgrade={() => setViewState({ type: 'choosePlan' })}
        />
      )}
      
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setViewState({ type: 'main', tab })}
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
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

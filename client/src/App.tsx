import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Welcome from "@/pages/Welcome";
import LocationPermission from "@/pages/LocationPermission";
import CreateProfile from "@/pages/CreateProfile";
import Discover from "@/pages/Discover";
import Messages from "@/pages/Messages";
import ChatRoom from "@/pages/ChatRoom";
import Connections from "@/pages/Connections";
import Profile from "@/pages/Profile";
import UserProfile from "@/pages/UserProfile";
import Settings from "@/pages/Settings";
import BottomNav from "@/components/BottomNav";

type ViewState = 
  | { type: 'main'; tab: 'discover' | 'messages' | 'connections' | 'profile' }
  | { type: 'chat'; userId: string; userName: string }
  | { type: 'userProfile'; userId: string }
  | { type: 'settings' };

function Router() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [viewState, setViewState] = useState<ViewState>({ type: 'main', tab: 'discover' });

  if (!hasCompletedOnboarding) {
    if (onboardingStep === 1) {
      return <Welcome onComplete={() => setOnboardingStep(2)} />;
    }
    if (onboardingStep === 2) {
      return <LocationPermission onComplete={() => setOnboardingStep(3)} />;
    }
    if (onboardingStep === 3) {
      return <CreateProfile onComplete={() => setHasCompletedOnboarding(true)} />;
    }
  }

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
          const mockUsers: Record<string, string> = {
            '1': 'Sarah Johnson',
            '2': 'Mike Chen',
            '3': 'Emma Davis',
            '4': 'John Smith',
            '5': 'Lisa Martinez',
            '6': 'Alex Kim'
          };
          setViewState({ 
            type: 'chat', 
            userId: viewState.userId,
            userName: mockUsers[viewState.userId] || 'User'
          });
        }}
      />
    );
  }

  if (viewState.type === 'settings') {
    return (
      <Settings 
        onBack={() => setViewState({ type: 'main', tab: 'profile' })}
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
        />
      )}
      
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setViewState({ type: 'main', tab })}
        unreadMessages={3}
      />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

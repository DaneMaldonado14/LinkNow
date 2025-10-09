import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Welcome from "@/pages/Welcome";
import LocationPermission from "@/pages/LocationPermission";
import CreateProfile from "@/pages/CreateProfile";
import Discover from "@/pages/Discover";
import Messages from "@/pages/Messages";
import ChatRoom from "@/pages/ChatRoom";
import Connections from "@/pages/Connections";
import Profile from "@/pages/Profile";
import BottomNav from "@/components/BottomNav";

function Router() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [activeTab, setActiveTab] = useState<'discover' | 'messages' | 'connections' | 'profile'>('discover');
  const [showChatRoom, setShowChatRoom] = useState(false);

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

  if (showChatRoom) {
    return <ChatRoom onBack={() => setShowChatRoom(false)} />;
  }

  return (
    <div className="relative">
      {activeTab === 'discover' && <Discover />}
      {activeTab === 'messages' && <Messages />}
      {activeTab === 'connections' && <Connections />}
      {activeTab === 'profile' && <Profile />}
      
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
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

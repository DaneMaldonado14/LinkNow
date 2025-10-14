import { Compass, MessageCircle, Users, User, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BottomNavProps {
  activeTab: 'discover' | 'events' | 'messages' | 'connections' | 'profile';
  onTabChange: (tab: 'discover' | 'events' | 'messages' | 'connections' | 'profile') => void;
  unreadMessages?: number;
}

export default function BottomNav({ activeTab, onTabChange, unreadMessages = 0 }: BottomNavProps) {
  const tabs = [
    { id: 'discover' as const, icon: Compass, label: 'Discover' },
    { id: 'events' as const, icon: Calendar, label: 'Events' },
    { id: 'messages' as const, icon: MessageCircle, label: 'Messages' },
    { id: 'connections' as const, icon: Users, label: 'Connections' },
    { id: 'profile' as const, icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50">
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => {
                onTabChange(tab.id);
                console.log(`Navigated to ${tab.label}`);
              }}
              data-testid={`button-nav-${tab.id}`}
              className="flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl hover-elevate active-elevate-2 relative min-w-[60px]"
            >
              <div className="relative">
                <Icon 
                  className={`w-6 h-6 transition-colors ${
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
                />
                {tab.id === 'messages' && unreadMessages > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center p-0 text-xs rounded-full"
                  >
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </Badge>
                )}
              </div>
              <span 
                className={`text-xs font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

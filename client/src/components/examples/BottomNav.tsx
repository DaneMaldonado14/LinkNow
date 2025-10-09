import BottomNav from '../BottomNav';
import { useState } from 'react';

export default function BottomNavExample() {
  const [activeTab, setActiveTab] = useState<'discover' | 'messages' | 'connections' | 'profile'>('discover');

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Active: {activeTab}</p>
      </div>
      <BottomNav 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        unreadMessages={3}
      />
    </div>
  );
}

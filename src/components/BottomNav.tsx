import React from 'react';
import { Home, Swords, Gamepad2, Wallet, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottomNav({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const tabs = [
    { name: 'Home', icon: Home },
    { name: 'My Matches', icon: Swords },
    { name: 'Play', icon: Gamepad2, isPlay: true },
    { name: 'Wallet', icon: Wallet },
    { name: 'Profile', icon: User }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] z-50">
      <div className="flex justify-around items-center px-2 py-2 pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          const Icon = tab.icon;
          
          if (tab.isPlay) {
            return (
              <motion.button
                key={tab.name}
                whileTap={{ scale: 0.9 }}
                onClick={() => setActiveTab('Home')} // Assuming 'Play' just goes home for now or opens a modal
                className="relative -top-5 flex items-center justify-center w-14 h-14 bg-orange-500 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.15)] text-white border-4 border-white"
              >
                <Icon size={28} />
              </motion.button>
            );
          }

          return (
            <motion.button
              key={tab.name}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.name)}
              className={`flex flex-col items-center justify-center w-16 gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

import React from 'react';
import { LayoutDashboard, Paintbrush, Swords, Wallet, Users, Bell, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function AdminBottomNav({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const tabs = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Branding', icon: Paintbrush },
    { name: 'Tournaments', icon: Swords },
    { name: 'Wallet', icon: Wallet },
    { name: 'Users', icon: Users },
    { name: 'Notify', icon: Bell }
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch(err) {
      console.error("Logout err", err);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] z-50">
      <div className="flex justify-between items-center px-2 py-2 pb-4 overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.name;
          const Icon = tab.icon;
          return (
            <motion.button
              key={tab.name}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.name)}
              className={`flex flex-col items-center justify-center min-w-[4rem] gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </motion.button>
          );
        })}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex flex-col items-center justify-center min-w-[4rem] gap-1 text-red-500"
        >
          <LogOut size={22} strokeWidth={2} />
          <span className="text-[10px] font-medium">Logout</span>
        </motion.button>
      </div>
    </nav>
  );
}

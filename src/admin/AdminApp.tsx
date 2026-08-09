import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Dashboard from './Dashboard';
import BrandingManager from './BrandingManager';
import TournamentManager from './TournamentManager';
import WalletManager from './WalletManager';
import UserManager from './UserManager';
import NotificationManager from './NotificationManager';
import AdminBottomNav from './AdminBottomNav';
import { useAuth } from '../context/AuthContext';

export default function AdminApp() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const { branding } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--color-bg-creamy)] pb-20 flex flex-col">
      <header className="sticky top-0 z-50 bg-white border-b-2 border-orange-500 shadow-sm flex items-center justify-between px-4 py-3">
        <div className="font-bold text-gray-900 text-lg">
          {branding?.appName || 'Admin Panel'}
        </div>
        <div className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full font-bold">
          ADMIN
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'Dashboard' && <Dashboard key="dashboard" />}
          {activeTab === 'Branding' && <BrandingManager key="branding" />}
          {activeTab === 'Tournaments' && <TournamentManager key="tournaments" />}
          {activeTab === 'Wallet' && <WalletManager key="wallet" />}
          {activeTab === 'Users' && <UserManager key="users" />}
          {activeTab === 'Notify' && <NotificationManager key="notify" />}
        </AnimatePresence>
      </main>

      <AdminBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

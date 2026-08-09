import React, { useState, useEffect } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';
import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';
import Auth from './components/Auth';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Home from './components/Home';
import MyMatches from './components/MyMatches';
import Wallet from './components/Wallet';
import Profile from './components/Profile';
import AdminApp from './admin/AdminApp';
import { db } from './lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('Home');

  useEffect(() => {
    const initCapacitor = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setBackgroundColor({ color: '#FAF9F6' });
        } catch (e) {
          console.warn('StatusBar not available', e);
        }

        if (user) {
          try {
            let permStatus = await PushNotifications.checkPermissions();
            if (permStatus.receive === 'prompt') {
              permStatus = await PushNotifications.requestPermissions();
            }
            if (permStatus.receive === 'granted') {
              await PushNotifications.register();
            }
          } catch (e) {
            console.warn('PushNotifications not available', e);
          }
        }
      }
    };

    initCapacitor();
  }, [user]);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const listener = PushNotifications.addListener('registration', async (token) => {
        if (user && token.value) {
          try {
            await updateDoc(doc(db, 'users', user.uid), {
              fcmToken: token.value
            });
          } catch (error) {
            console.error('Error updating FCM token:', error);
          }
        }
      });
      return () => {
        listener.then(l => l.remove());
      };
    }
  }, [user]);


  if (loading) {
    return <div className="min-h-screen bg-[var(--color-bg-creamy)] flex items-center justify-center text-[var(--color-brand-orange)] font-semibold">Loading...</div>;
  }

  if (!user || !profile) {
    return <Auth />;
  }
  
  if (profile.banned) {
    return <div className="min-h-screen bg-[var(--color-bg-creamy)] flex items-center justify-center text-red-500 font-semibold p-6 text-center">Your account has been banned.</div>;
  }

  if (user.email === 'admin123@gmail.com') {
    return <AdminApp />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-creamy)] pb-20 flex flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto px-4 py-6 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'Home' && <Home key="home" />}
          {activeTab === 'My Matches' && <MyMatches key="matches" />}
          {activeTab === 'Wallet' && <Wallet key="wallet" />}
          {activeTab === 'Profile' && <Profile key="profile" />}
        </AnimatePresence>
      </main>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

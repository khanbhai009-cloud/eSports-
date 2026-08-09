import React from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { motion } from 'framer-motion';
import { LogOut, User as UserIcon, Mail, Share2, ChevronRight } from 'lucide-react';

export default function Profile() {
  const { user, profile } = useAuth();
  
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch(err) {
      console.error("Logout err", err);
    }
  };

  const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}&backgroundColor=F97316`;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 flex flex-col items-center shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-gray-100">
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-orange-100 mb-4 bg-gray-50">
          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">{profile?.username || 'Gamer'}</h2>
        <p className="text-sm text-gray-500 font-medium">{profile?.email}</p>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 text-orange-500 rounded-xl"><UserIcon size={18} /></div>
            <span className="font-medium text-gray-700">Account Details</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </div>
        <div className="p-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 text-orange-500 rounded-xl"><Mail size={18} /></div>
            <span className="font-medium text-gray-700">Support</span>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </div>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 text-orange-500 rounded-xl"><Share2 size={18} /></div>
            <div>
              <span className="block font-medium text-gray-700">Refer & Earn</span>
              <span className="text-xs text-gray-400 uppercase font-bold tracking-wide">Code: {profile?.referralCode || user?.uid.substring(0,6).toUpperCase()}</span>
            </div>
          </div>
          <button className="text-sm text-orange-500 font-semibold bg-orange-50 px-3 py-1.5 rounded-lg">Share</button>
        </div>
      </div>

      <motion.button 
        whileTap={{ scale: 0.98 }}
        onClick={handleLogout}
        className="w-full bg-white text-red-500 font-semibold py-4 rounded-2xl shadow-sm border border-red-100 flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
      >
        <LogOut size={18} /> Logout
      </motion.button>
    </div>
  );
}

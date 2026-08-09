import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function Header() {
  const { branding, user } = useAuth();

  // Deterministic avatar based on email/uid
  const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid || 'guest'}&backgroundColor=F97316`;

  return (
    <header className="sticky top-0 z-50 bg-white border-b-2 border-orange-500 shadow-sm flex flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        {branding?.logoUrl ? (
          <img src={branding.logoUrl} alt="App Logo" className="h-8 object-contain" />
        ) : (
          <div className="text-xl font-bold text-gray-900">Tournaments</div>
        )}
        <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
      {branding?.announcement && (
        <div className="bg-orange-500 text-white text-xs py-1.5 overflow-hidden whitespace-nowrap">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: '-100%' }}
            transition={{
              repeat: Infinity,
              duration: 15,
              ease: 'linear',
            }}
            className="inline-block px-4 font-medium"
          >
            {branding.announcement}
          </motion.div>
        </div>
      )}
    </header>
  );
}

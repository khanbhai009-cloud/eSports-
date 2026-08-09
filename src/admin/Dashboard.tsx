import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Users, Swords, Gamepad2, Trophy } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    tournaments: 0,
    activeMatches: 0,
    endedMatches: 0
  });

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setStats(s => ({ ...s, users: snap.size }));
    });
    
    const unsubTourneys = onSnapshot(collection(db, 'tournaments'), (snap) => {
      let active = 0;
      let ended = 0;
      snap.forEach(doc => {
        const data = doc.data();
        if (data.status === 'playing') active++;
        if (data.status === 'ended') ended++;
      });
      setStats(s => ({ 
        ...s, 
        tournaments: snap.size,
        activeMatches: active,
        endedMatches: ended
      }));
    });

    return () => {
      unsubUsers();
      unsubTourneys();
    };
  }, []);

  const statCards = [
    { title: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { title: 'Tournaments', value: stats.tournaments, icon: Gamepad2, color: 'text-purple-500', bg: 'bg-purple-50' },
    { title: 'Active Matches', value: stats.activeMatches, icon: Swords, color: 'text-orange-500', bg: 'bg-orange-50' },
    { title: 'Ended Matches', value: stats.endedMatches, icon: Trophy, color: 'text-green-500', bg: 'bg-green-50' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.08)] flex flex-col items-center text-center gap-2">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon size={24} />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{stat.title}</p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

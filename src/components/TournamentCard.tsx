import React, { useState, useEffect } from 'react';
import { Tournament } from '../types';
import { motion } from 'framer-motion';
import { Trophy, Users, Clock, Swords } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function TournamentCard({ tournament, onSelect }: { tournament: Tournament; onSelect: () => void; key?: React.Key }) {
  const { user } = useAuth();
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    if (!user) return;
    const checkJoined = async () => {
      const q = query(collection(db, 'tournaments', tournament.id, 'players'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      setHasJoined(!snap.empty);
    };
    checkJoined();
  }, [user, tournament.id]);

  const progress = (tournament.joinedCount / tournament.maxPlayers) * 100;

  let btnText = 'Join Match';
  if (tournament.status === 'ended') btnText = 'View Results';
  else if (hasJoined) btnText = 'View Lobby';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      className="bg-white rounded-2xl p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-gray-100 flex flex-col gap-3"
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
          <img 
            src={tournament.gameLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(tournament.gameName)}&background=F97316&color=fff`} 
            alt={tournament.gameName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg leading-tight">{tournament.gameName}</h3>
          <p className="text-xs text-gray-500 font-medium">{tournament.type || 'Solo'} • Entry: ₹{tournament.entryFee}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-400 uppercase font-semibold">Prize Pool</p>
          <p className="text-orange-500 font-bold">₹{tournament.prizePool}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 mt-2">
        <div className="flex justify-between text-xs font-medium text-gray-600">
          <span>{tournament.joinedCount}/{tournament.maxPlayers} Joined</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-orange-500"
          />
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={onSelect}
        className="mt-2 w-full py-3 bg-orange-500 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
      >
        {tournament.status === 'ended' ? <Trophy size={16} /> : hasJoined ? <Users size={16} /> : <Swords size={16} />}
        {btnText}
      </motion.button>
    </motion.div>
  );
}

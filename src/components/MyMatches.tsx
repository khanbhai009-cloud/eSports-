import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, getDocs, where } from 'firebase/firestore';
import { Tournament } from '../types';
import TournamentCard from './TournamentCard';
import { useAuth } from '../context/AuthContext';
import LobbyModal from './LobbyModal';
import { AnimatePresence, motion } from 'framer-motion';

export default function MyMatches() {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  useEffect(() => {
    if (!user) return;
    
    // In a real app with proper indexes, you'd query tournaments where players contains user.uid.
    // For prototype without complex rules/indexes setup, we fetch all and filter client side.
    const unsub = onSnapshot(collection(db, 'tournaments'), async (snap) => {
      const data: Tournament[] = [];
      for (const d of snap.docs) {
        const pSnap = await getDocs(query(collection(db, 'tournaments', d.id, 'players'), where('userId', '==', user.uid)));
        if (!pSnap.empty) {
          data.push({ id: d.id, ...d.data() } as Tournament);
        }
      }
      setTournaments(data.sort((a, b) => (b.unlockTimestamp || 0) - (a.unlockTimestamp || 0)));
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-gray-900">My Matches</h2>
      
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {loading ? (
            <div className="text-center py-10 text-gray-500">Loading your matches...</div>
          ) : tournaments.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm"
            >
              <p className="text-gray-500 font-medium">You haven't joined any matches yet.</p>
            </motion.div>
          ) : (
            tournaments.map(t => (
              <TournamentCard 
                key={t.id} 
                tournament={t} 
                onSelect={() => setSelectedTournament(t)}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedTournament && (
          <LobbyModal 
            tournament={selectedTournament} 
            onClose={() => setSelectedTournament(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

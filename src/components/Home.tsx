import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Tournament } from '../types';
import TournamentCard from './TournamentCard';
import { motion, AnimatePresence } from 'framer-motion';
import LobbyModal from './LobbyModal';

const FILTERS = ['All', 'Upcoming', 'Playing', 'Ended', 'BGMI', 'FF'];

export default function Home() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'tournaments'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Tournament[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Tournament);
      });
      // simple sort for demo, could be handled in query if indexes were created
      setTournaments(data.sort((a, b) => (b.unlockTimestamp || 0) - (a.unlockTimestamp || 0)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredTournaments = tournaments.filter(t => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Upcoming') return t.status === 'upcoming';
    if (activeFilter === 'Playing') return t.status === 'playing';
    if (activeFilter === 'Ended') return t.status === 'ended';
    if (activeFilter === 'BGMI') return t.gameName.toLowerCase().includes('bgmi');
    if (activeFilter === 'FF') return t.gameName.toLowerCase().includes('free fire') || t.gameName.toLowerCase() === 'ff';
    return true;
  });

  return (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full h-40 bg-gray-200 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.08)] relative"
      >
        <img 
          src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop" 
          alt="Banner" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
          <h2 className="text-white text-xl font-bold">Pro League 2026</h2>
        </div>
      </motion.div>

      <div className="flex overflow-x-auto gap-2 pb-2 hide-scrollbar -mx-4 px-4">
        {FILTERS.map(filter => (
          <motion.button
            key={filter}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveFilter(filter)}
            className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
              activeFilter === filter 
                ? 'bg-orange-500 text-white shadow-md' 
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {filter}
          </motion.button>
        ))}
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {loading ? (
            <div className="text-center py-10 text-gray-500">Loading tournaments...</div>
          ) : filteredTournaments.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 text-gray-500 bg-white rounded-2xl border border-gray-100"
            >
              No tournaments found for this filter.
            </motion.div>
          ) : (
            filteredTournaments.map(t => (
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

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, onSnapshot, addDoc, updateDoc, doc, runTransaction } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Tournament } from '../types';
import { ChevronDown, ChevronUp, Users, Trophy } from 'lucide-react';

export default function TournamentManager() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // New Tournament State
  const [newT, setNewT] = useState<Partial<Tournament>>({
    gameName: '', type: 'Solo', entryFee: 0, prizePool: '', maxPlayers: 100, gameLogo: ''
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tournaments'), (snap) => {
      const data: Tournament[] = [];
      snap.forEach(d => data.push({ id: d.id, ...d.data() } as Tournament));
      setTournaments(data.sort((a, b) => (b.unlockTimestamp || 0) - (a.unlockTimestamp || 0)));
    });
    return () => unsub();
  }, []);

  const handleCreate = async () => {
    try {
      await addDoc(collection(db, 'tournaments'), {
        ...newT,
        joinedCount: 0,
        status: 'upcoming',
        unlockTimestamp: Date.now() + 86400000 // 24h default
      });
      setShowCreate(false);
      setNewT({ gameName: '', type: 'Solo', entryFee: 0, prizePool: '', maxPlayers: 100, gameLogo: '' });
    } catch(err) {
      console.error(err);
    }
  };

  const handleUpdate = async (id: string, updates: Partial<Tournament>) => {
    try {
      await updateDoc(doc(db, 'tournaments', id), updates);
    } catch(err) {
      console.error(err);
    }
  };

  const handleSetResults = async (t: Tournament, first: string, second: string, third: string, prizeFirst: number) => {
    try {
      // Find user by gameUid to award prize...
      // For simplicity in prototype, we just set the text fields. 
      // If we need to award, we'd query players subcollection by gameUid to get userId, then transaction.
      // Let's just update the text fields for now as requested.
      await updateDoc(doc(db, 'tournaments', t.id), {
        firstPlace: first,
        secondPlace: second,
        thirdPlace: third,
        status: 'ended'
      });
      alert('Results saved!');
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Tournaments</h2>
        <button 
          onClick={() => setShowCreate(!showCreate)}
          className="bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md"
        >
          {showCreate ? 'Cancel' : '+ Create New'}
        </button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="bg-white p-5 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-orange-500 space-y-4 overflow-hidden"
          >
            <h3 className="font-semibold text-lg">New Tournament</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Game Name</label><input type="text" value={newT.gameName} onChange={e=>setNewT({...newT, gameName:e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Type</label><input type="text" value={newT.type} onChange={e=>setNewT({...newT, type:e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Entry Fee (₹)</label><input type="number" value={newT.entryFee} onChange={e=>setNewT({...newT, entryFee:Number(e.target.value)})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Prize Pool</label><input type="text" value={newT.prizePool} onChange={e=>setNewT({...newT, prizePool:e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Max Players</label><input type="number" value={newT.maxPlayers} onChange={e=>setNewT({...newT, maxPlayers:Number(e.target.value)})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Game Logo URL</label><input type="text" value={newT.gameLogo} onChange={e=>setNewT({...newT, gameLogo:e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 text-sm" /></div>
            </div>
            <button onClick={handleCreate} className="w-full py-3 bg-gray-900 text-white rounded-xl font-semibold mt-2">Publish Tournament</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {tournaments.map(t => (
          <div key={t.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div 
              className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50"
              onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                  <img src={t.gameLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(t.gameName)}&background=F97316&color=fff`} alt="logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{t.gameName}</h4>
                  <p className="text-xs text-gray-500 capitalize">{t.status} • {t.joinedCount}/{t.maxPlayers} Players</p>
                </div>
              </div>
              {expandedId === t.id ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
            </div>

            <AnimatePresence>
              {expandedId === t.id && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-gray-50 bg-gray-50/50">
                  <div className="p-4 space-y-5">
                    
                    {/* Status & Room */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                        <select 
                          value={t.status} 
                          onChange={(e) => handleUpdate(t.id, { status: e.target.value as any })}
                          className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm"
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="playing">Playing</option>
                          <option value="ended">Ended</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Unlock Timer</label>
                        <input 
                          type="datetime-local" 
                          // naive conversion for prototype
                          value={new Date((t.unlockTimestamp || Date.now()) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                          onChange={(e) => handleUpdate(t.id, { unlockTimestamp: new Date(e.target.value).getTime() })}
                          className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Room ID</label>
                        <input 
                          type="text" 
                          value={t.roomId || ''} 
                          onChange={(e) => handleUpdate(t.id, { roomId: e.target.value })}
                          className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm"
                          placeholder="e.g. 5432123"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Room Password</label>
                        <input 
                          type="text" 
                          value={t.roomPassword || ''} 
                          onChange={(e) => handleUpdate(t.id, { roomPassword: e.target.value })}
                          className="w-full p-2.5 border border-gray-200 rounded-xl bg-white text-sm"
                          placeholder="e.g. pass123"
                        />
                      </div>
                    </div>

                    {/* Results */}
                    {t.status === 'playing' || t.status === 'ended' ? (
                      <div className="bg-white p-4 rounded-xl border border-orange-200 shadow-[0_4px_15px_rgba(249,115,22,0.05)]">
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Trophy size={16} className="text-orange-500" /> Set Match Results</h4>
                        <div className="space-y-3">
                          <input type="text" placeholder="1st Place (Game UID/Username)" defaultValue={t.firstPlace} id={`first-${t.id}`} className="w-full p-2.5 border border-gray-200 rounded-lg text-sm bg-orange-50 focus:border-orange-500 focus:bg-white transition-colors outline-none" />
                          <input type="text" placeholder="2nd Place" defaultValue={t.secondPlace} id={`second-${t.id}`} className="w-full p-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-orange-500 focus:bg-white transition-colors outline-none" />
                          <input type="text" placeholder="3rd Place" defaultValue={t.thirdPlace} id={`third-${t.id}`} className="w-full p-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:border-orange-500 focus:bg-white transition-colors outline-none" />
                          <button 
                            onClick={() => {
                              const first = (document.getElementById(`first-${t.id}`) as HTMLInputElement).value;
                              const second = (document.getElementById(`second-${t.id}`) as HTMLInputElement).value;
                              const third = (document.getElementById(`third-${t.id}`) as HTMLInputElement).value;
                              handleSetResults(t, first, second, third, 0);
                            }}
                            className="w-full py-2 bg-orange-500 text-white rounded-lg font-semibold text-sm hover:bg-orange-600"
                          >
                            Save Results & End Match
                          </button>
                        </div>
                      </div>
                    ) : null}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

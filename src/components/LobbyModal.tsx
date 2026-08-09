import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tournament, MatchPlayer, Transaction } from '../types';
import { X, Copy, Trophy } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, doc, runTransaction, where, getDocs, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

export default function LobbyModal({ tournament, onClose }: { tournament: Tournament, onClose: () => void }) {
  const { user, profile } = useAuth();
  const [players, setPlayers] = useState<MatchPlayer[]>([]);
  const [hasJoined, setHasJoined] = useState(false);
  const [gameUid, setGameUid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'tournaments', tournament.id, 'players'));
    const unsub = onSnapshot(q, (snap) => {
      const p: MatchPlayer[] = [];
      let joined = false;
      snap.forEach(d => {
        const data = d.data() as MatchPlayer;
        if (data.userId === user.uid) joined = true;
        p.push({ id: d.id, ...data });
      });
      setPlayers(p);
      setHasJoined(joined);
    });
    return () => unsub();
  }, [user, tournament.id]);

  useEffect(() => {
    if (!tournament.unlockTimestamp) return;
    const updateTimer = () => {
      const now = Date.now();
      const diff = tournament.unlockTimestamp! - now;
      setTimeLeft(diff > 0 ? diff : 0);
    };
    updateTimer();
    const int = setInterval(updateTimer, 1000);
    return () => clearInterval(int);
  }, [tournament.unlockTimestamp]);

  const handleJoin = async () => {
    if (!user || !profile) return;
    if (!gameUid.trim()) {
      setError("Please enter your Game UID");
      return;
    }
    if (profile.walletBalance < tournament.entryFee) {
      setError("Insufficient wallet balance.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      // In a real production app, you'd use a Cloud Function for this atomicity.
      // We will do a client transaction for the prototype.
      await runTransaction(db, async (t) => {
        const userRef = doc(db, 'users', user.uid);
        const tourneyRef = doc(db, 'tournaments', tournament.id);
        
        const userSnap = await t.get(userRef);
        if (!userSnap.exists()) throw new Error("User not found");
        
        const currentBal = userSnap.data().walletBalance || 0;
        if (currentBal < tournament.entryFee) throw new Error("Insufficient balance");
        
        const tourneySnap = await t.get(tourneyRef);
        if (!tourneySnap.exists()) throw new Error("Tournament not found");
        const currentCount = tourneySnap.data().joinedCount || 0;
        if (currentCount >= tournament.maxPlayers) throw new Error("Tournament is full");

        // Deduct balance
        t.update(userRef, { walletBalance: currentBal - tournament.entryFee });
        // Increment count
        t.update(tourneyRef, { joinedCount: currentCount + 1 });
        
        // Add to players (using addDoc equivalent inside transaction requires creating a new doc ref)
        const newPlayerRef = doc(collection(db, 'tournaments', tournament.id, 'players'));
        t.set(newPlayerRef, {
          userId: user.uid,
          username: profile.username,
          gameUid: gameUid.trim(),
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}&backgroundColor=F97316`
        });
      });

      // Log transaction outside to avoid exceeding transaction limits/complexities
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        amount: tournament.entryFee,
        type: 'fee',
        timestamp: Date.now()
      });

    } catch (err: any) {
      setError(err.message || 'Failed to join match');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4 pb-0">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-md bg-[var(--color-bg-creamy)] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] relative z-10"
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-20">
          <h2 className="font-semibold text-xl text-gray-900">{tournament.gameName}</h2>
          <button onClick={onClose} className="p-2 bg-gray-50 rounded-full text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-32">
          
          {tournament.status === 'ended' ? (
            <div className="bg-white rounded-2xl p-5 border border-orange-200 shadow-sm">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><Trophy className="text-orange-500" /> Match Results</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-orange-50 p-3 rounded-xl border border-orange-100">
                  <span className="font-bold text-orange-600">1st</span>
                  <span className="font-medium text-gray-900">{tournament.firstPlace || 'TBA'}</span>
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                  <span className="font-bold text-gray-500">2nd</span>
                  <span className="font-medium text-gray-900">{tournament.secondPlace || 'TBA'}</span>
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                  <span className="font-bold text-orange-800">3rd</span>
                  <span className="font-medium text-gray-900">{tournament.thirdPlace || 'TBA'}</span>
                </div>
              </div>
            </div>
          ) : hasJoined ? (
            <div className="space-y-6">
              {tournament.unlockTimestamp && (
                <div className="bg-white p-5 rounded-2xl border-2 border-orange-500 shadow-[0_4px_20px_rgba(249,115,22,0.1)] text-center">
                  {timeLeft > 0 ? (
                    <>
                      <p className="text-sm font-medium text-gray-500 mb-1">Room details unlock in</p>
                      <p className="text-3xl font-bold text-orange-500 tracking-tight">{formatTime(timeLeft)}</p>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-green-600 mb-2">Room is ready!</p>
                      <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <span className="text-xs text-gray-500 uppercase font-semibold">ID</span>
                        <span className="font-mono font-bold">{tournament.roomId || 'Wait for admin'}</span>
                      </div>
                      <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <span className="text-xs text-gray-500 uppercase font-semibold">Pass</span>
                        <span className="font-mono font-bold">{tournament.roomPassword || 'Wait for admin'}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center justify-between">
                  Players Lobby
                  <span className="text-sm bg-orange-100 text-orange-600 px-3 py-1 rounded-full">{players.length}/{tournament.maxPlayers}</span>
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {players.map(p => (
                    <div key={p.id} className="flex flex-col items-center gap-1">
                      <img src={p.avatarUrl} alt={p.username} className="w-12 h-12 rounded-full border-2 border-white shadow-sm bg-gray-100" />
                      <span className="text-[10px] font-medium text-gray-700 truncate w-full text-center">{p.username}</span>
                    </div>
                  ))}
                  {Array.from({ length: Math.max(0, tournament.maxPlayers - players.length) }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1 opacity-50">
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 bg-gray-50" />
                      <span className="text-[10px] font-medium text-gray-400">Empty</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-semibold text-lg text-center mb-2">Join Match</h3>
              {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">{error}</p>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">In-Game UID / Character ID</label>
                <input 
                  type="text"
                  value={gameUid}
                  onChange={(e) => setGameUid(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g. 5123456789"
                />
              </div>
              <div className="flex justify-between items-center py-2 border-t border-gray-100 mt-4">
                <span className="text-gray-500 font-medium">Entry Fee</span>
                <span className="font-bold text-orange-500 text-lg">₹{tournament.entryFee}</span>
              </div>
              <div className="flex justify-between items-center pb-2">
                <span className="text-gray-500 font-medium text-sm">Your Wallet</span>
                <span className="font-bold text-gray-900 text-sm">₹{profile?.walletBalance || 0}</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleJoin}
                disabled={loading}
                className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-semibold shadow-md hover:bg-orange-600 disabled:opacity-70 mt-2"
              >
                {loading ? 'Joining...' : 'Confirm Join'}
              </motion.button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

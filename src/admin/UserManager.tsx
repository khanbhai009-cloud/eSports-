import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import { Ban, CheckCircle, Edit2 } from 'lucide-react';

export default function UserManager() {
  const [users, setUsers] = useState<(UserProfile & { id: string })[]>([]);
  const [editingBal, setEditingBal] = useState<string | null>(null);
  const [newBal, setNewBal] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snap) => {
      const data: any[] = [];
      snap.forEach(d => data.push({ id: d.id, ...d.data() }));
      setUsers(data);
    });
    return () => unsub();
  }, []);

  const toggleBan = async (u: UserProfile & { id: string }) => {
    try {
      await updateDoc(doc(db, 'users', u.id), { banned: !u.banned });
    } catch(err) {
      console.error(err);
    }
  };

  const saveBalance = async (id: string) => {
    try {
      await updateDoc(doc(db, 'users', id), { walletBalance: Number(newBal) });
      setEditingBal(null);
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Users</h2>
      
      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className={`bg-white p-4 rounded-2xl border ${u.banned ? 'border-red-200 bg-red-50/30' : 'border-gray-100'} shadow-sm`}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}&backgroundColor=F97316`} alt="avatar" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    {u.username}
                    {u.banned && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded text-center font-bold">BANNED</span>}
                  </h4>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
              </div>
              <button 
                onClick={() => toggleBan(u)}
                className={`p-2 rounded-xl ${u.banned ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'}`}
              >
                {u.banned ? <CheckCircle size={18} /> : <Ban size={18} />}
              </button>
            </div>

            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-100 mt-2">
              <span className="text-sm font-medium text-gray-600">Wallet</span>
              {editingBal === u.id ? (
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={newBal} 
                    onChange={e => setNewBal(e.target.value)}
                    className="w-20 px-2 py-1 rounded bg-white border border-gray-300 text-sm focus:outline-none focus:border-orange-500"
                  />
                  <button onClick={() => saveBalance(u.id)} className="bg-orange-500 text-white px-3 rounded text-xs font-semibold">Save</button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">₹{u.walletBalance || 0}</span>
                  <button onClick={() => { setEditingBal(u.id); setNewBal(String(u.walletBalance || 0)); }} className="text-orange-500"><Edit2 size={14} /></button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

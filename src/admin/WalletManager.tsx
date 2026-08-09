import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, onSnapshot, query, where, doc, updateDoc, runTransaction } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Transaction, UserProfile } from '../types';
import { Check, X } from 'lucide-react';

export default function WalletManager() {
  const [requests, setRequests] = useState<(Transaction & { userEmail?: string, username?: string })[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    // We get all withdraws. In a real app we'd have a status field. 
    // Since the previous user implementation didn't add status, we'll assume any withdraw without status 'approved' or 'rejected' is pending.
    const q = query(collection(db, 'transactions'), where('type', '==', 'withdraw'));
    const unsub = onSnapshot(q, async (snap) => {
      const data: any[] = [];
      snap.forEach(d => {
        const t = d.data() as Transaction;
        if (t.status !== 'approved' && t.status !== 'rejected') {
          data.push({ id: d.id, ...t });
        }
      });
      setRequests(data.sort((a, b) => b.timestamp - a.timestamp));
    });
    return () => unsub();
  }, []);

  const handleAction = async (t: Transaction, action: 'approved' | 'rejected') => {
    setLoading(t.id);
    try {
      if (action === 'approved') {
        // Balance was already deducted when user requested. Just update status.
        await updateDoc(doc(db, 'transactions', t.id), { status: 'approved' });
      } else {
        // Rejected. Refund the balance.
        await runTransaction(db, async (trans) => {
          const uRef = doc(db, 'users', t.userId);
          const uSnap = await trans.get(uRef);
          if (uSnap.exists()) {
            const bal = uSnap.data().walletBalance || 0;
            trans.update(uRef, { walletBalance: bal + t.amount });
          }
          trans.update(doc(db, 'transactions', t.id), { status: 'rejected' });
        });
      }
    } catch(err) {
      console.error(err);
      alert('Action failed');
    } finally {
      setLoading(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Withdraw Requests</h2>
      
      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-white rounded-2xl border border-gray-100">
            No pending requests.
          </div>
        ) : (
          requests.map(t => (
            <div key={t.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-gray-500 mb-1">User ID: <span className="font-mono text-[10px]">{t.userId}</span></p>
                  <p className="font-semibold text-gray-900">UPI: {t.upiId}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-500 text-lg">₹{t.amount}</p>
                  <p className="text-[10px] text-gray-400">{new Date(t.timestamp).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="flex gap-3 pt-3 border-t border-gray-50">
                <button 
                  onClick={() => handleAction(t, 'rejected')}
                  disabled={loading === t.id}
                  className="flex-1 py-2 flex items-center justify-center gap-1 bg-red-50 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-100 transition-colors"
                >
                  <X size={16} /> Reject (Refund)
                </button>
                <button 
                  onClick={() => handleAction(t, 'approved')}
                  disabled={loading === t.id}
                  className="flex-1 py-2 flex items-center justify-center gap-1 bg-green-500 text-white rounded-xl font-semibold text-sm shadow-md hover:bg-green-600 transition-colors"
                >
                  <Check size={16} /> Approve (Paid)
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}

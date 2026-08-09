import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Plus, History } from 'lucide-react';
import { db } from '../lib/firebase';
import { addDoc, collection, doc, onSnapshot, query, runTransaction, where, orderBy } from 'firebase/firestore';
import { Transaction } from '../types';

export default function Wallet() {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [action, setAction] = useState<'add' | 'withdraw' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'transactions'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const data: Transaction[] = [];
      snap.forEach(d => data.push({ id: d.id, ...d.data() } as Transaction));
      setTransactions(data.sort((a, b) => b.timestamp - a.timestamp));
    });
    return () => unsub();
  }, [user]);

  const handleAction = async () => {
    if (!user || !profile || !action) return;
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      setError("Enter a valid amount");
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      if (action === 'withdraw') {
        if (!upiId.trim()) throw new Error("Enter UPI ID");
        if (profile.walletBalance < val) throw new Error("Insufficient balance");
        
        // Deduct and create request
        await runTransaction(db, async (t) => {
          const uRef = doc(db, 'users', user.uid);
          const uSnap = await t.get(uRef);
          const bal = uSnap.data()?.walletBalance || 0;
          if (bal < val) throw new Error("Insufficient balance");
          t.update(uRef, { walletBalance: bal - val });
        });
        
        await addDoc(collection(db, 'transactions'), {
          userId: user.uid,
          amount: val,
          type: 'withdraw',
          timestamp: Date.now(),
          upiId: upiId.trim()
        });

      } else if (action === 'add') {
        // Prototype: directly add balance for demo purposes. In real app, integrate payment gateway.
        await runTransaction(db, async (t) => {
          const uRef = doc(db, 'users', user.uid);
          const uSnap = await t.get(uRef);
          const bal = uSnap.data()?.walletBalance || 0;
          t.update(uRef, { walletBalance: bal + val });
        });

        await addDoc(collection(db, 'transactions'), {
          userId: user.uid,
          amount: val,
          type: 'deposit',
          timestamp: Date.now()
        });
      }
      
      setAction(null);
      setAmount('');
      setUpiId('');
    } catch(err: any) {
      setError(err.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-500 rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(249,115,22,0.3)] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 opacity-20">
          <WalletIcon size={150} />
        </div>
        <p className="text-orange-100 font-medium text-sm mb-1">Total Balance</p>
        <h2 className="text-4xl font-bold mb-6">₹{profile?.walletBalance || 0}</h2>
        <div className="flex gap-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => { setAction('add'); setError(''); setAmount(''); }}
            className="flex-1 bg-white text-orange-600 font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <Plus size={18} /> Add
          </motion.button>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => { setAction('withdraw'); setError(''); setAmount(''); setUpiId(''); }}
            className="flex-1 bg-orange-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <ArrowUpRight size={18} /> Withdraw
          </motion.button>
        </div>
      </div>

      {action && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-2xl p-5 border border-orange-200 shadow-sm overflow-hidden"
        >
          <h3 className="font-semibold text-lg mb-3">
            {action === 'add' ? 'Add Balance' : 'Withdraw to UPI'}
          </h3>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Amount (₹)</label>
              <input 
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-orange-500"
                placeholder="0"
              />
            </div>
            {action === 'withdraw' && (
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">UPI ID</label>
                <input 
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-orange-500"
                  placeholder="name@upi"
                />
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setAction(null)}
                className="flex-1 py-3 text-gray-500 font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleAction}
                disabled={loading}
                className="flex-1 py-3 bg-orange-500 text-white rounded-xl font-semibold shadow-md disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <div>
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <History size={18} /> Recent Transactions
        </h3>
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">No transactions yet.</p>
          ) : (
            transactions.map(t => (
              <div key={t.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${t.type === 'deposit' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                    {t.type === 'deposit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div>
                    <p className="font-semibold text-sm capitalize">{t.type === 'fee' ? 'Match Entry Fee' : t.type}</p>
                    <p className="text-xs text-gray-400">{new Date(t.timestamp).toLocaleString()}</p>
                  </div>
                </div>
                <div className={`font-bold ${t.type === 'deposit' ? 'text-green-600' : 'text-gray-900'}`}>
                  {t.type === 'deposit' ? '+' : '-'}₹{t.amount}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

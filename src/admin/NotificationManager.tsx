import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BellRing } from 'lucide-react';

export default function NotificationManager() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      setMsg("Title and body are required");
      return;
    }
    setLoading(true);
    setMsg('');
    try {
      // In a real app, you would have a Cloud Function trigger on this collection to send via FCM HTTP v1 API
      await addDoc(collection(db, 'notifications_queue'), {
        title: title.trim(),
        body: body.trim(),
        timestamp: Date.now(),
        status: 'pending' // function would change to 'sent'
      });
      setMsg("Broadcast sent successfully! (Queued)");
      setTitle('');
      setBody('');
      setTimeout(() => setMsg(''), 4000);
    } catch(err: any) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <div className="bg-orange-500 rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(249,115,22,0.3)] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 opacity-20">
          <BellRing size={150} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Push Notifications</h2>
        <p className="text-orange-100 font-medium text-sm leading-relaxed max-w-[80%]">
          Send a broadcast notification to all users using the App. Note: Ensure Cloud Functions are set up to process the 'notifications_queue' collection.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)] space-y-4">
        {msg && (
          <div className={`p-3 rounded-xl text-sm font-medium ${msg.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
            {msg}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notification Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="e.g. Grand Finals Starting!"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notification Body</label>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[100px]"
            placeholder="Join the room now to secure your spot..."
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSend}
          disabled={loading}
          className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-semibold shadow-md hover:bg-orange-600 disabled:opacity-70 mt-4 flex items-center justify-center gap-2"
        >
          <BellRing size={18} /> {loading ? 'Sending...' : 'Send Broadcast'}
        </motion.button>
      </div>
    </motion.div>
  );
}

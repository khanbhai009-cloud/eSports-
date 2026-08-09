import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Branding } from '../types';

export default function BrandingManager() {
  const [branding, setBranding] = useState<Branding>({ logoUrl: '', announcement: '', appName: '', bannerUrl: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchBranding = async () => {
      const snap = await getDoc(doc(db, 'branding', 'app'));
      if (snap.exists()) {
        setBranding(snap.data() as Branding);
      }
    };
    fetchBranding();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setMsg('');
    try {
      await setDoc(doc(db, 'branding', 'app'), branding);
      setMsg('Saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      setMsg(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <h2 className="text-2xl font-bold text-gray-900">App Branding</h2>
      
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.08)] space-y-4">
        {msg && (
          <div className={`p-3 rounded-xl text-sm font-medium ${msg.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
            {msg}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">App Name</label>
          <input
            type="text"
            value={branding.appName || ''}
            onChange={e => setBranding(b => ({ ...b, appName: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL (Header)</label>
          <input
            type="text"
            value={branding.logoUrl}
            onChange={e => setBranding(b => ({ ...b, logoUrl: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          {branding.logoUrl && <img src={branding.logoUrl} alt="Logo Preview" className="h-10 object-contain mt-2 bg-gray-100 p-2 rounded-lg border border-gray-200" />}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Homepage Banner URL</label>
          <input
            type="text"
            value={branding.bannerUrl || ''}
            onChange={e => setBranding(b => ({ ...b, bannerUrl: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          {branding.bannerUrl && <img src={branding.bannerUrl} alt="Banner Preview" className="h-20 w-full object-cover mt-2 rounded-lg border border-gray-200" />}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Announcement Marquee</label>
          <input
            type="text"
            value={branding.announcement || ''}
            onChange={e => setBranding(b => ({ ...b, announcement: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="e.g. Welcome to the biggest tournament!"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={loading}
          className="w-full py-3.5 bg-orange-500 text-white rounded-xl font-semibold shadow-md hover:bg-orange-600 disabled:opacity-70 mt-4"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </motion.button>
      </div>
    </motion.div>
  );
}

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { AuthUser } from '../types';

interface Props {
  user: AuthUser | null;
  onUpdate: (updates: { name?: string; email?: string; password?: string }) => Promise<any>;
  onBack: () => void;
  darkMode: boolean;
}

function ProfileSettings({ user, onUpdate, onBack, darkMode }: Props) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      await onUpdate({ name, email, password: password || undefined });
      setMessage('Profile updated successfully');
      setPassword('');
    } catch (err: any) {
      setError(err?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <div className={`p-6 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl mb-6`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Profile Settings</h2>
          <button onClick={onBack} className={`text-sm ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
            Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={`block text-sm mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className={`w-full px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} border-2 border-transparent focus:border-purple-500 outline-none`} />
          </div>

          <div className="sm:col-span-2">
            <label className={`block text-sm mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} border-2 border-transparent focus:border-purple-500 outline-none`} />
          </div>

          <div className="sm:col-span-2">
            <label className={`block text-sm mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>New Password (optional)</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} border-2 border-transparent focus:border-purple-500 outline-none`} />
          </div>

          <div className="sm:col-span-2 flex items-center gap-3 mt-4">
            <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => { setName(user?.name || ''); setEmail(user?.email || ''); setPassword(''); setMessage(null); setError(null); }} className={`px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'}`}>
              Reset
            </button>
          </div>

          {message && <div className={`sm:col-span-2 text-green-400 mt-2`}>{message}</div>}
          {error && <div className={`sm:col-span-2 text-red-400 mt-2`}>{error}</div>}
        </form>
      </div>
    </motion.div>
  );
}

export default ProfileSettings;

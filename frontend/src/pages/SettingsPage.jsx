import { useState } from 'react';
import { Settings, User, Lock, Sliders, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [highRiskThreshold, setHighRiskThreshold] = useState(user?.preferences?.highRiskThreshold ?? 70);
  const [showTokenExplainability, setShowTokenExplainability] = useState(
    user?.preferences?.showTokenExplainability ?? true
  );
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.patch('/auth/profile', {
        name,
        preferences: { highRiskThreshold: Number(highRiskThreshold), showTokenExplainability },
      });
      sessionStorage.setItem('verihire_user', JSON.stringify(res.data.user));
      setProfileMsg('Profile and detection preferences saved.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to save preferences.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      const res = await api.patch('/auth/change-password', { currentPassword, newPassword });
      setPwMsg(res.data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Failed to update password.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-emerald-400" />
          Account &amp; Detection Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your profile details, risk-alert threshold preferences, and account password.
        </p>
      </div>

      {/* Profile & Preferences */}
      <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-emerald-400" /> Profile &amp; Preferences
        </h2>
        {profileMsg && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {profileMsg}
          </div>
        )}
        {profileErr && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {profileErr}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address (Read-only)</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950/50 border border-slate-800 text-sm text-slate-400"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 space-y-3">
          <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-sky-400" /> Risk Alert Sensitivity
          </p>
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>High-Risk Alert Threshold</span>
              <span className="font-mono text-emerald-400">{highRiskThreshold}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={95}
              value={highRiskThreshold}
              onChange={(e) => setHighRiskThreshold(e.target.value)}
              className="w-full accent-emerald-500"
            />
          </div>
          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showTokenExplainability}
              onChange={(e) => setShowTokenExplainability(e.target.checked)}
              className="accent-emerald-500"
            />
            Display ML TF-IDF token attribution on analysis reports
          </label>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">
          Save Preferences
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400" /> Change Password
        </h2>
        {pwMsg && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {pwMsg}
          </div>
        )}
        {pwErr && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {pwErr}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
            />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-sm font-semibold">
          Update Password
        </button>
      </form>
    </div>
  );
}

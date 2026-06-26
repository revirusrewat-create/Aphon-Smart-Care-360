/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, ShieldCheck, Activity, Smartphone, User, LogIn } from 'lucide-react';
import { AppDB } from '../lib/db';
import { auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

interface LoginFormProps {
  onLoginSuccess: (email: string) => void;
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const settings = AppDB.getSystemSettings();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate secure network authentication with AppDB users
    setTimeout(() => {
      const users = AppDB.getAppUsers();
      const matchedUser = users.find(
        (u) => u.username.trim().toLowerCase() === username.trim().toLowerCase() && u.password === password
      );

      if (matchedUser) {
        localStorage.setItem('star_user_email', matchedUser.username);
        localStorage.setItem('star_is_authenticated', 'true');
        onLoginSuccess(matchedUser.username);
      } else {
        setError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
      }
      setLoading(false);
    }, 600);
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        localStorage.setItem('star_user_email', result.user.email || '');
        localStorage.setItem('star_is_authenticated', 'true');
        onLoginSuccess(result.user.email || '');
      }
    } catch (err: any) {
      console.error(err);
      setError('ไม่สามารถเข้าสู่ระบบผ่าน Google ได้: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login_screen" className="min-h-screen bg-elegant-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans transition-colors relative overflow-hidden">
      {/* Decorative ambient blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-cyan-500 p-2.5 rounded-2xl shadow-xl shadow-indigo-500/10 flex items-center justify-center">
              {settings.logoBase64 ? (
                <img src={settings.logoBase64} alt="System Logo" className="h-10 w-10 object-contain rounded-lg" referrerPolicy="no-referrer" />
              ) : (
                <Activity className="h-8 w-8 text-white animate-pulse" />
              )}
            </div>
            <span className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-800 via-slate-900 to-indigo-950 dark:from-white dark:via-slate-100 dark:to-slate-400 bg-clip-text text-transparent">
              {settings.systemName || 'STAR Care 360'}
            </span>
          </div>
          <span className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold tracking-wide">
            {settings.schoolName || 'โรงเรียนบ้านนาโพน'}
          </span>
        </div>
        <h2 className="mt-4 text-center text-sm font-medium text-elegant-muted px-4">
          ระบบดูแลช่วยเหลือนักเรียนครบวงจร (Student Care Support System)
        </h2>
        <p className="mt-1 text-center text-[10px] text-indigo-600 dark:text-indigo-400 font-mono tracking-wider">
          SECURE CREDENTIAL SYSTEM & LIVE GOOGLE SHEETS SYNC
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4 sm:px-0">
        <div className="glass-panel py-8 px-4 rounded-3xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div id="login_error" className="bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                ชื่อผู้ใช้งาน หรือ อีเมล (Username / E-mail)
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="h-5 w-5" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-elegant-bg/40 border border-elegant-border rounded-xl text-elegant-text placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all shadow-inner"
                  placeholder="admin หรือ email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                รหัสผ่าน (Password)
              </label>
              <div className="mt-1.5 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-elegant-bg/40 border border-elegant-border rounded-xl text-elegant-text placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all shadow-inner"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 bg-elegant-bg border-elegant-border rounded-lg"
                />
                <label htmlFor="remember-me" className="ml-2 block text-slate-700 dark:text-slate-300">
                  จดจำบัญชีนี้ไว้
                </label>
              </div>
              <span className="text-xs text-elegant-muted select-none flex items-center gap-1 font-mono">
                <Smartphone className="h-3.5 w-3.5 text-cyan-400" /> Mobile-Ready
              </span>
            </div>

            <div>
              <button
                id="login_btn"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#16181D] focus:ring-indigo-500 transition-all font-sans cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    กำลังเข้าสู่ระบบ...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    เข้าสู่ระบบด้วยความปลอดภัย (SSL Encrypted)
                  </span>
                )}
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-elegant-border/30"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-elegant-card text-elegant-muted">หรือเลือกเข้าใช้งานด้วย</span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-elegant-border rounded-xl shadow-sm text-sm font-semibold text-elegant-text bg-elegant-bg/40 hover:bg-elegant-bg transition-all cursor-pointer gap-3"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" referrerPolicy="no-referrer" />
                เข้าใช้งานผ่าน Google Account
              </button>
            </div>
          </form>
        </div>

        <div className="mt-6 bg-elegant-card/40 p-4 rounded-2xl border border-elegant-border/30 text-center text-xs text-elegant-muted space-y-1">
          <p>เข้าสู่ระบบได้ด้วยรหัสโอนย้ายข้อมูลของท่าน ครูประจำชั้นหรือแอดมินเท่านั้น</p>
          <p className="text-indigo-400/80 font-normal">ระบบประเมินแนะแนวจิตวิทยา และเชื่อม Google Sheets อัตโนมัติ</p>
        </div>
      </div>
    </div>
  );
}

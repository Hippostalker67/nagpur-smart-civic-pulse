'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { Activity, Lock, Mail, ArrowRight, Sparkles, Shield, User } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const res = await login(email, password);
    setIsLoading(false);

    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.error || 'Login failed');
    }
  };

  const handleDemo = async (role: 'CITIZEN' | 'ADMIN') => {
    setIsLoading(true);
    await loginAsDemo(role);
    setIsLoading(false);
    if (role === 'ADMIN') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="container mx-auto max-w-md px-4 py-12 space-y-6 animate-fade-in">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-md shadow-sky-500/25">
          <Activity className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Welcome to Civic-Pulse
        </h1>
        <p className="text-xs text-slate-500">
          Nagpur & Wanadongri Urban Grievance Redressal Portal
        </p>
      </div>

      {/* 1-Click Quick Demo Switchers */}
      <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Instant 1-Click Demo Login (Hackathon Ready)</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleDemo('CITIZEN')}
            disabled={isLoading}
            className="p-2.5 bg-white hover:bg-slate-50 border border-indigo-200 rounded-xl text-left transition shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <User className="w-3.5 h-3.5 text-sky-600" />
              <span>Demo Citizen</span>
            </div>
            <div className="text-[10px] text-slate-500 truncate">Aarav (Resident)</div>
          </button>

          <button
            type="button"
            onClick={() => handleDemo('ADMIN')}
            disabled={isLoading}
            className="p-2.5 bg-white hover:bg-slate-50 border border-indigo-200 rounded-xl text-left transition shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Shield className="w-3.5 h-3.5 text-purple-600" />
              <span>Municipal Admin</span>
            </div>
            <div className="text-[10px] text-slate-500 truncate">IAS Officer (NMC)</div>
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@nagpur.in"
                className="w-full text-xs pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-sky-600/25 transition flex items-center justify-center gap-2"
          >
            <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-sky-600 hover:underline">
            Register as a Citizen
          </Link>
        </div>
      </div>
    </div>
  );
}

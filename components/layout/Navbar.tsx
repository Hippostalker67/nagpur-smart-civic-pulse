'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  Activity,
  PlusCircle,
  Search,
  MapPin,
  LayoutDashboard,
  ShieldCheck,
  Menu,
  X,
  User,
  LogOut,
  Sparkles,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, loginAsDemo, logout, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Home', href: '/', icon: Activity },
    { name: 'Report Issue', href: '/report', icon: PlusCircle, highlight: true },
    { name: 'Track Grievance', href: '/track', icon: Search },
    { name: 'Civic Map', href: '/map', icon: MapPin },
    { name: 'Citizen Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Municipal Admin', href: '/admin', icon: ShieldCheck, adminOnly: true },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Top Municipal Notification Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-1.5 flex justify-between items-center tracking-wide">
        <div className="flex items-center gap-2 container mx-auto max-w-7xl">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-emerald-400">NMC & NMRDA Smart City Portal</span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline text-slate-300">Nagpur & Wanadongri Urban Grievance Redressal</span>
          <div className="ml-auto flex items-center gap-4 text-slate-300">
            <span className="hidden md:inline">24x7 Helpline: <strong className="text-white">1800 233 3764</strong></span>
            <span className="bg-sky-900/80 text-sky-300 px-2 py-0.5 rounded text-[11px] font-mono font-medium">LM Studio AI: Online</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 text-lg sm:text-xl tracking-tight">Nagpur Smart</span>
                <span className="bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text text-transparent font-extrabold text-lg sm:text-xl">Civic-Pulse</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium -mt-1 hidden sm:block">Report. Track. Improve Nagpur.</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              if (link.adminOnly && user?.role !== 'ADMIN') {
                return null;
              }

              if (link.highlight) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`ml-2 px-3.5 py-2 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition-all shadow-sm ${
                      isActive
                        ? 'bg-sky-700 text-white shadow-sky-600/30'
                        : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-500/20 hover:shadow'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Report Issue</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Controls & Demo Switcher */}
          <div className="hidden sm:flex items-center gap-2.5">
            {/* Quick 1-Click Demo Switcher */}
            <div className="relative">
              <button
                onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100/80 text-indigo-950 text-xs font-semibold transition"
                title="Quickly switch between Citizen and Admin demo roles"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Demo Switcher</span>
                <ChevronDown className="w-3 h-3 text-indigo-500" />
              </button>

              {demoDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-fade-in"
                  onClick={() => setDemoDropdownOpen(false)}
                >
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Instant Demo Login
                  </div>
                  <button
                    onClick={() => loginAsDemo('CITIZEN')}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2.5 text-xs text-slate-700"
                  >
                    <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                      C
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">Demo Citizen</div>
                      <div className="text-[10px] text-slate-500">Aarav Sharma (Nagpur Resident)</div>
                    </div>
                  </button>
                  <button
                    onClick={() => loginAsDemo('ADMIN')}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2.5 text-xs text-slate-700"
                  >
                    <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                      A
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">Municipal Admin</div>
                      <div className="text-[10px] text-slate-500">Shri Rajesh Deshmukh (IAS)</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Auth status */}
            {!isLoading && (
              <>
                {user ? (
                  <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div className="hidden xl:block text-left">
                        <div className="text-xs font-semibold text-slate-800 line-clamp-1">{user.name}</div>
                        <div className="text-[10px] font-medium text-sky-600 flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${user.role === 'ADMIN' ? 'bg-purple-600' : 'bg-emerald-500'}`}></span>
                          {user.role === 'ADMIN' ? 'Municipal Officer' : 'Citizen'}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={logout}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      href="/login"
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-fade-in shadow-xl">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            if (link.adminOnly && user?.role !== 'ADMIN') return null;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3">
              Quick Demo Roles
            </div>
            <div className="grid grid-cols-2 gap-2 px-2">
              <button
                onClick={() => {
                  loginAsDemo('CITIZEN');
                  setMobileMenuOpen(false);
                }}
                className="py-2 px-3 bg-sky-50 border border-sky-200 rounded-lg text-xs font-semibold text-sky-800 text-center"
              >
                Demo Citizen
              </button>
              <button
                onClick={() => {
                  loginAsDemo('ADMIN');
                  setMobileMenuOpen(false);
                }}
                className="py-2 px-3 bg-purple-50 border border-purple-200 rounded-lg text-xs font-semibold text-purple-800 text-center"
              >
                Demo Admin
              </button>
            </div>

            {user ? (
              <div className="px-3 pt-2 flex items-center justify-between">
                <div className="text-xs text-slate-600">
                  Logged in as <strong className="text-slate-900">{user.name}</strong> ({user.role})
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs text-red-600 font-semibold hover:underline"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center text-xs font-semibold border border-slate-300 rounded-lg"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center text-xs font-semibold bg-slate-900 text-white rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

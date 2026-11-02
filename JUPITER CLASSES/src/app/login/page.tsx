'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Phone, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoading } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect safely inside useEffect
  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/');
    }
  }, [isLoading, user, router]);

  if (isLoading || user) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-indigo-950">
        <div className="w-8 h-8 rounded-full border-3 border-orange-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = login(phone, password);
    if (result.success) {
      router.replace('/');
    } else {
      setError(result.error || 'Login failed');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900">
        <div className="w-10 h-10 rounded-full border-4 border-orange-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 relative overflow-hidden">
      {/* Decorative orb glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-orange-400/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-orange-500/5 blur-2xl pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-7 sm:p-9 space-y-7 relative z-10">
        {/* Logo & Brand */}
        <div className="text-center space-y-3">
          <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden bg-white shadow-gold-glow border-2 border-orange-400/40">
            <img
              src="/logo.jpg"
              alt="Jupiter Classes Logo"
              className="w-full h-full object-contain p-1"
            />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Jupiter Classes
            </h1>
            <p className="text-xs text-orange-400/90 font-semibold tracking-[0.2em] uppercase mt-0.5">
              Learn | Grow | Succeed
            </p>
            <p className="text-xs text-indigo-300/70 mt-1.5">
              Padra, Vadodara • Standards 5 to 10 • GSEB & English Medium
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />
          <span className="text-[11px] text-indigo-300/60 font-medium uppercase tracking-widest">
            Faculty & Parent Login
          </span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Phone Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-indigo-200/80 uppercase tracking-wider">
              Registered Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-indigo-400/60 absolute left-4 top-1/2 -translate-y-1/2" />
              <span className="absolute left-10 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-300/60">
                +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="9825XXXXXX"
                autoComplete="tel"
                className="w-full pl-[4.5rem] pr-4 py-3.5 rounded-xl bg-white/5 border border-indigo-600/40 text-white text-sm font-mono placeholder:text-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-indigo-200/80 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-indigo-400/60 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-white/5 border border-indigo-600/40 text-white text-sm placeholder:text-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-indigo-400/50 hover:text-orange-400 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !phone || !password}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500 hover:from-orange-600 hover:via-orange-500 hover:to-orange-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-gold-glow transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In to Jupiter Classes</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Help (remove before real go-live) */}
        <div className="p-4 rounded-xl bg-indigo-800/20 border border-indigo-700/30 space-y-2">
          <p className="text-[11px] font-bold text-orange-400/80 uppercase tracking-wider">
            Demo Credentials (for testing)
          </p>
          <div className="grid grid-cols-1 gap-1.5 text-xs text-indigo-300/80">
            <div className="flex justify-between">
              <span>Faculty (Hitesh Sir):</span>
              <span className="font-mono text-white/80">9825012341 / jupiter@123</span>
            </div>
            <div className="flex justify-between">
              <span>Faculty (Neha Madam):</span>
              <span className="font-mono text-white/80">9825012342 / jupiter@123</span>
            </div>
            <div className="flex justify-between">
              <span>Parent (Rameshbhai):</span>
              <span className="font-mono text-white/80">9825100001 / parent@123</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-indigo-400/40">
          © 2026 Jupiter Classes, Padra, Vadodara • All Rights Reserved
        </p>
      </div>
    </div>
  );
}

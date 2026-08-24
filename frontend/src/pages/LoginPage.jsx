import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Lock, Mail, ArrowRight, Sparkles, User, Stethoscope, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { GlassCard } from '../components/ui/GlassCard';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { pageTransition } from '../lib/motion';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      redirectByRole(loggedInUser.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const redirectByRole = (role) => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    if (role === 'admin') navigate('/admin');
    else if (role === 'doctor') navigate('/doctor');
    else navigate('/patient');
  };

  // Helper for 1-click demo login
  const handleQuickDemo = async (demoRole, demoEmail, demoPass, demoName) => {
    setError('');
    setDemoLoading(true);
    setEmail(demoEmail);
    setPassword(demoPass);

    try {
      try {
        const loggedInUser = await login(demoEmail, demoPass);
        redirectByRole(loggedInUser.role);
        return;
      } catch (loginErr) {
        try {
          await authAPI.seedDemo();
        } catch (sErr) {
          await authAPI.register({
            name: demoName,
            email: demoEmail,
            password: demoPass,
            role: demoRole
          });
        }
        const user = await login(demoEmail, demoPass);
        redirectByRole(user.role);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Demo authentication failed. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex bg-base-950"
    >
      {/* Left brand panel — desktop only, pure JSX/markup addition, no logic here */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col justify-between p-12 bg-glass-surfaceStrong border-r border-glass-border">
        <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand/15 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 -right-20 w-96 h-96 rounded-full bg-accent/10 blur-[120px]" />

        <Link to="/" className="relative flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-brand flex items-center justify-center text-base-950 shadow-lg shadow-glow-primary group-hover:scale-105 transition-transform">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-ink-primary">
            Care<span className="text-brand">Flow</span>
          </span>
        </Link>

        <div className="relative">
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink-primary leading-[1.15]">
            Clinical care,<br />scheduled in seconds.
          </h1>
          <p className="mt-4 text-sm text-ink-muted max-w-sm leading-relaxed">
            AI pre-visit triage, atomic slot locking, and two-way Google Calendar sync — all in one portal for patients, doctors, and clinic admins.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-sm text-ink-secondary">
              <div className="w-9 h-9 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span>AI-driven symptom triage before every visit</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-ink-secondary">
              <div className="w-9 h-9 rounded-xl bg-statusSuccess/10 text-statusSuccess flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>Zero double-bookings, guaranteed atomically</span>
            </div>
          </div>
        </div>

        <p className="relative text-[11px] text-ink-muted">CareFlow &copy; 2026 — Intelligent Healthcare Appointment & Patient Follow-up Platform</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand/15 blur-[120px] lg:hidden" />
      <div className="pointer-events-none absolute bottom-0 -right-40 w-96 h-96 rounded-full bg-accent/10 blur-[120px] lg:hidden" />

      <div className="relative max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group lg:hidden">
            <div className="w-12 h-12 rounded-2xl bg-brand flex items-center justify-center text-base-950 shadow-lg shadow-glow-primary group-hover:scale-105 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <span className="font-display text-2xl font-bold tracking-tight text-ink-primary">
              Care<span className="text-brand">Flow</span>
            </span>
          </Link>
          <h2 className="font-display text-2xl font-bold text-ink-primary tracking-tight">
            Sign In to CareFlow
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Access your appointments, clinical triage, and medical records
          </p>
        </div>

        {/* 1-Click Demo Buttons Box */}
        <GlassCard padding="md">
          <div className="flex items-center gap-2 mb-3 text-xs font-bold text-brand uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Quick 1-Click Demo Logins</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={demoLoading || loading}
              onClick={() => handleQuickDemo('patient', 'patient@demo.com', 'patient123', 'John Doe (Patient)')}
              className="p-3 rounded-2xl border border-statusSuccess/30 bg-statusSuccess/10 hover:bg-statusSuccess/20 text-statusSuccess text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-60"
            >
              <User className="w-4 h-4" />
              <span>Patient</span>
            </button>

            <button
              type="button"
              disabled={demoLoading || loading}
              onClick={() => handleQuickDemo('doctor', 'doctor@demo.com', 'doctor123', 'Dr. Sarah Connor')}
              className="p-3 rounded-2xl border border-brand/30 bg-brand/10 hover:bg-brand/20 text-brand text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-60"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor</span>
            </button>

            <button
              type="button"
              disabled={demoLoading || loading}
              onClick={() => handleQuickDemo('admin', 'admin@demo.com', 'admin123', 'Clinic Administrator')}
              className="p-3 rounded-2xl border border-accent/30 bg-accent/10 hover:bg-accent/20 text-accent text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </button>
          </div>
        </GlassCard>

        {/* Login Form */}
        <GlassCard padding="lg">
          <Banner variant="error" message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />

            <Input
              label="Password"
              type="password"
              required
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />

            <Button type="submit" variant="primary" size="lg" className="w-full gap-2" loading={loading} disabled={demoLoading}>
              {!loading && (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
              {loading && <span>Signing in...</span>}
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-ink-muted">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-brand hover:underline">
              Create Account
            </Link>
          </div>
        </GlassCard>
      </div>
      </div>
    </motion.div>
  );
};

export default LoginPage;

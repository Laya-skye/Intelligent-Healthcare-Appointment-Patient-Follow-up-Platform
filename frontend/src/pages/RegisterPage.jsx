import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Lock, Mail, User, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/ui/GlassCard';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { pageTransition } from '../lib/motion';

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await register(name, email, password, role);
      if (role === 'doctor') navigate('/doctor');
      else if (role === 'admin') navigate('/admin');
      else navigate('/patient');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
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
      {/* Right form panel content moves first on mobile via order utilities; brand panel on the right on desktop for visual variety from Login */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden order-2 lg:order-1">
      <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand/15 blur-[120px] lg:hidden" />
      <div className="pointer-events-none absolute bottom-0 -left-40 w-96 h-96 rounded-full bg-accent/10 blur-[120px] lg:hidden" />

      <div className="relative max-w-md w-full space-y-6">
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
            Create an Account
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Join CareFlow to book appointments and track prescriptions
          </p>
        </div>

        <GlassCard padding="lg">
          <Banner variant="error" message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
            />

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
              minLength={6}
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-ink-secondary">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="block w-full px-3.5 py-2.5 text-xs rounded-xl border border-glass-border bg-white/5 text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand font-medium transition-colors"
              >
                <option className="bg-base-900" value="patient">Patient (Book Appointments & View Summaries)</option>
                <option className="bg-base-900" value="doctor">Doctor (Manage Queue & Clinical Summaries)</option>
                <option className="bg-base-900" value="admin">Administrator (Manage Doctors & Clinic Schedules)</option>
              </select>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full gap-2" loading={loading}>
              {!loading && (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
              {loading && <span>Creating Account...</span>}
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-ink-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand hover:underline">
              Sign In
            </Link>
          </div>
        </GlassCard>
      </div>
      </div>

      {/* Right brand panel — desktop only */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col justify-between p-12 bg-glass-surfaceStrong border-l border-glass-border order-2">
        <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/15 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 -left-20 w-96 h-96 rounded-full bg-brand/10 blur-[120px]" />

        <Link to="/" className="relative flex items-center gap-2.5 group self-end">
          <span className="font-display text-xl font-bold tracking-tight text-ink-primary">
            Care<span className="text-brand">Flow</span>
          </span>
          <div className="w-10 h-10 rounded-2xl bg-brand flex items-center justify-center text-base-950 shadow-lg shadow-glow-primary group-hover:scale-105 transition-transform">
            <Activity className="w-5 h-5" />
          </div>
        </Link>

        <div className="relative text-right">
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink-primary leading-[1.15]">
            Join the clinic,<br />run by clinical AI.
          </h1>
          <p className="mt-4 text-sm text-ink-muted max-w-sm ml-auto leading-relaxed">
            Whether you're booking a visit, running a queue, or managing a whole clinic — one account gets you a portal built for the job.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-end gap-3 text-sm text-ink-secondary">
              <span>Daily automated medication reminders</span>
              <div className="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 text-sm text-ink-secondary">
              <span>Two-way Google Calendar sync, out of the box</span>
              <div className="w-9 h-9 rounded-xl bg-statusSuccess/10 text-statusSuccess flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-[11px] text-ink-muted text-right">CareFlow &copy; 2026 — Intelligent Healthcare Appointment & Patient Follow-up Platform</p>
      </div>
    </motion.div>
  );
};

export default RegisterPage;

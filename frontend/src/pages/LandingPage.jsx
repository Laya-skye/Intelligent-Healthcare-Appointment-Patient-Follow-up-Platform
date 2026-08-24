import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Sparkles,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Clock,
  Bell,
  ArrowRight,
  BrainCircuit,
  Bot
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/ui/GlassCard';
import { StatTile } from '../components/ui/StatTile';
import { Button } from '../components/ui/Button';
import { BentoGrid } from '../components/ui/BentoGrid';
import { BentoCell } from '../components/ui/BentoCell';
import { pageTransition, staggerContainer, listItem } from '../lib/motion';

// Full static class strings (not template-interpolated) so Tailwind's JIT
// content scanner can detect and generate them — see components/ui/Badge.jsx.
const FEATURE_TONE_CLASSES = {
  brand: { iconWrap: 'bg-brand/10', icon: 'text-brand' },
  success: { iconWrap: 'bg-statusSuccess/10', icon: 'text-statusSuccess' },
  accent: { iconWrap: 'bg-accent/10', icon: 'text-accent' },
  warning: { iconWrap: 'bg-statusWarning/10', icon: 'text-statusWarning' },
};

const FEATURES = [
  {
    icon: BrainCircuit,
    tone: 'brand',
    title: 'AI Pre-Visit Triage',
    description: 'Symptoms are analyzed before the visit, flagging urgency and prepping diagnostic questions for the doctor.',
  },
  {
    icon: ShieldCheck,
    tone: 'success',
    title: 'Zero Double-Bookings',
    description: 'Atomic slot locking at the database level guarantees a time slot can never be booked twice.',
  },
  {
    icon: Clock,
    tone: 'accent',
    title: 'Google Calendar Sync',
    description: 'Confirmed appointments sync automatically to both patient and doctor calendars, two-way.',
  },
  {
    icon: Bell,
    tone: 'warning',
    title: 'Medication Reminders',
    description: 'Daily cron-driven reminders keep patients on track with post-visit prescriptions.',
  },
];

export const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();

  const getPortalLink = () => {
    if (!isAuthenticated) return '/login';
    if (user?.role === 'doctor') return '/doctor';
    if (user?.role === 'admin') return '/admin';
    return '/patient';
  };

  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen bg-base-950 flex flex-col justify-between relative overflow-hidden"
    >
      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-accent/10 blur-[120px]" />

      {/* Top Simple Nav */}
      <header className="relative h-20 bg-glass-surface backdrop-blur-xl border-b border-glass-border px-6 sm:px-12 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand flex items-center justify-center text-base-950 shadow-md shadow-glow-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-ink-primary">
            Care<span className="text-brand">Flow</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link to={getPortalLink()}>
              <Button variant="primary" size="md">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-xs font-bold text-ink-secondary hover:text-ink-primary transition-colors">
                Sign In
              </Link>
              <Link to="/register">
                <Button variant="primary" size="md">Create Account</Button>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Tag */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 border border-brand/30 text-brand text-xs font-bold mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Driven Healthcare Booking & Follow-Up System</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink-primary tracking-tight max-w-4xl mx-auto leading-[1.15]"
          >
            Book Doctor Slots in Seconds. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-brand via-brand-glow to-accent bg-clip-text text-transparent">
              Powered by Clinical AI.
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-5 text-sm sm:text-base text-ink-muted max-w-2xl mx-auto font-normal leading-relaxed"
          >
            CareFlow connects patients with certified doctors, analyzes symptoms with pre-visit AI triage, prevents double bookings atomically, and syncs automatically with Google Calendar.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link to={getPortalLink()}>
              <Button variant="primary" size="lg" className="gap-2">
                <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg">1-Click Demo Login</Button>
            </Link>
          </motion.div>

          {/* Stats Bar — bento: one hero claim, two paired, one wide bar */}
          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="mt-14 max-w-4xl mx-auto text-left">
            <BentoGrid cols={4}>
              <BentoCell span={2} rowSpan={2}>
                <motion.div variants={listItem} className="h-full">
                  <StatTile value="0%" label="Double Booking Conflict" tone="brand" emphasis />
                </motion.div>
              </BentoCell>
              <BentoCell span={1}>
                <motion.div variants={listItem} className="h-full"><StatTile value="100%" label="Google Calendar 2-Way Sync" tone="accent" /></motion.div>
              </BentoCell>
              <BentoCell span={1}>
                <motion.div variants={listItem} className="h-full"><StatTile value="AI Triage" label="Urgency & Clinical Questions" tone="success" /></motion.div>
              </BentoCell>
              <BentoCell span={2}>
                <motion.div variants={listItem} className="h-full"><StatTile value="Daily Cron" label="Medication Reminders" tone="warning" /></motion.div>
              </BentoCell>
            </BentoGrid>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 w-full">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-primary tracking-tight">Built for the whole clinical loop</h2>
          <p className="mt-2 text-sm text-ink-muted max-w-xl mx-auto">From first symptom to follow-up medication, every step is automated and synced.</p>
        </div>
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
        >
          <BentoGrid cols={4} className="gap-5">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              const toneClasses = FEATURE_TONE_CLASSES[feature.tone];
              const isHero = idx === 0;
              const isBar = idx === FEATURES.length - 1;
              const span = isHero ? 2 : isBar ? 2 : 1;
              const rowSpan = isHero ? 2 : 1;

              return (
                <BentoCell key={feature.title} span={span} rowSpan={rowSpan}>
                  <motion.div variants={listItem} className="h-full">
                    <GlassCard hoverable padding="lg" className={`h-full flex flex-col ${isHero ? 'justify-center' : ''}`}>
                      <div className={`rounded-2xl flex items-center justify-center mb-4 ${toneClasses.iconWrap} ${isHero ? 'w-16 h-16' : 'w-12 h-12'}`}>
                        <Icon className={`${toneClasses.icon} ${isHero ? 'w-8 h-8' : 'w-6 h-6'}`} />
                      </div>
                      <h3 className={`font-extrabold text-ink-primary mb-1.5 ${isHero ? 'text-xl' : 'text-sm'}`}>{feature.title}</h3>
                      <p className={`text-ink-muted leading-relaxed ${isHero ? 'text-sm' : 'text-xs'}`}>{feature.description}</p>
                    </GlassCard>
                  </motion.div>
                </BentoCell>
              );
            })}
          </BentoGrid>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative bg-glass-surface backdrop-blur-xl border-t border-glass-border py-6 text-center text-xs text-ink-muted">
        <p>CareFlow &copy; 2026 — Intelligent Healthcare Appointment & Patient Follow-up Platform</p>
      </footer>
    </motion.div>
  );
};

export default LandingPage;

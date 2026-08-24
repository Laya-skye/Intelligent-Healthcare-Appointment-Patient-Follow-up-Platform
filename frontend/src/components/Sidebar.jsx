import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Search,
  Calendar,
  CalendarDays,
  Bell,
  Activity,
  Bot,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AskHealthAIModal from './AskHealthAIModal';

export const Sidebar = ({ activeTab, onTabChange, isMobileOpen, setIsMobileOpen }) => {
  const { user } = useAuth();
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  // Deliberate: Admin portal uses its own indigo accent for role
  // distinction from the teal patient/doctor accent — don't unify.
  const isAdmin = user?.role === 'admin';

  const getNavItems = () => {
    if (user?.role === 'doctor') {
      return [
        { id: 'queue', label: 'Patient Queue', icon: LayoutDashboard },
        { id: 'completed', label: 'Completed Consults', icon: Calendar },
        { id: 'profile', label: 'Practice Schedule', icon: Stethoscope },
      ];
    }

    if (isAdmin) {
      return [
        { id: 'doctors', label: 'Doctor Directory & Leaves', icon: Stethoscope },
        { id: 'appointments', label: 'Clinic Appointments', icon: CalendarDays },
      ];
    }

    // Default: Patient
    return [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'book', label: 'Find Doctors', icon: Search },
      { id: 'appointments', label: 'My Appointments', icon: Calendar },
      { id: 'medications', label: 'Medication Reminders', icon: Bell },
    ];
  };

  const navItems = getNavItems();

  const handleItemClick = (id) => {
    if (onTabChange) {
      onTabChange(id);
    }
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const activeBg = isAdmin ? 'bg-indigo-600' : 'bg-teal-600';

  return (
    <>
      <motion.aside
        className="fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between lg:!translate-x-0"
        initial={false}
        animate={{ x: isMobileOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      >
        <div className="h-full flex flex-col justify-between">
          {/* Logo and Brand */}
          <div>
            <div className="h-20 flex items-center px-6 border-b border-slate-200">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                  <Activity className="w-5 h-5" />
                </div>
                <span className="font-display text-xl font-bold tracking-tight text-slate-900">
                  Care<span className="text-teal-600">Flow</span>
                </span>
              </Link>
            </div>

            {/* Navigation Links */}
            <nav className="p-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    className="relative w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-colors text-left"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavPill"
                        className={`absolute inset-0 rounded-2xl ${activeBg} shadow-sm`}
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <Icon
                      className={`relative w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`}
                    />
                    <span className={`relative ${isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom AI Widget */}
          <div className="p-4">
            <div className="bg-teal-50 rounded-2xl p-4 text-slate-900 relative overflow-hidden border border-teal-100">
              <div className="absolute -right-2 -bottom-2 opacity-10 pointer-events-none text-teal-600">
                <Bot className="w-20 h-20" />
              </div>

              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  </div>
                  <h4 className="text-xs font-extrabold tracking-tight">Need Help?</h4>
                </div>

                <p className="text-[11px] text-slate-600 leading-snug">
                  Our AI Assistant is here to help you 24/7
                </p>

                <button
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask Health AI</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Backdrop for mobile */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* AI Assistant Modal */}
      <AskHealthAIModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
      />
    </>
  );
};

export default Sidebar;

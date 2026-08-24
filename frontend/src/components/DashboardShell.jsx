import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import { pageTransition } from '../lib/motion';

// Shared authenticated-portal shell (Patient/Doctor/Admin). Extracted from what
// used to be identical hand-copied JSX in all three dashboards.
export const DashboardShell = ({ activeTab, onTabChange, children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header setIsMobileOpen={setIsMobileOpen} />
        <main className="p-4 sm:p-8 flex-1 max-w-7xl mx-auto w-full space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageTransition}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default DashboardShell;

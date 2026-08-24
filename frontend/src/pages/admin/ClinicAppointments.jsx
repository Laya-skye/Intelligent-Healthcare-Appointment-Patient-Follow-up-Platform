import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Search } from 'lucide-react';
import { Badge } from '../../components/ui/dashboard/Badge';
import { Card } from '../../components/ui/dashboard/Card';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/dashboard/EmptyState';
import { listItem } from '../../lib/motion';

export const ClinicAppointments = ({ appointments, loading }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = appointments.filter((appt) => {
    const statusMatch = filter === 'all' || appt.status === filter;
    const patientName = appt.patient?.name?.toLowerCase() || '';
    const docName = appt.doctor?.user?.name?.toLowerCase() || '';
    const spec = appt.doctor?.specialisation?.toLowerCase() || '';
    const query = search.toLowerCase();

    const searchMatch = !search || patientName.includes(query) || docName.includes(query) || spec.includes(query);
    return statusMatch && searchMatch;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <Card padding="sm" className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor, or specialty..."
            className="block w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 bg-slate-50 text-slate-900 placeholder:text-slate-400 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'booked', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                filter === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </Card>

      {/* Table / List */}
      {loading ? (
        <div className="py-16 text-center">
          <Spinner size="lg" className="mx-auto mb-3 text-indigo-600" />
          <p className="text-sm font-medium text-slate-500">Loading clinic appointment records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description="Try clearing your search query or switching filters."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Assigned Doctor</th>
                  <th className="px-5 py-3.5">Appointment Schedule</th>
                  <th className="px-5 py-3.5">AI Triage Urgency</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                <AnimatePresence>
                  {filtered.map((appt) => {
                    const startDate = new Date(appt.slotStart);
                    const patient = appt.patient || {};
                    const docUser = appt.doctor?.user || {};

                    return (
                      <motion.tr
                        key={appt._id}
                        variants={listItem}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900">{patient.name || 'Patient'}</div>
                          <div className="text-[11px] text-slate-500">{patient.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900">Dr. {docUser.name || 'Doctor'}</div>
                          <div className="text-[11px] text-indigo-600 font-semibold">{appt.doctor?.specialisation}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-slate-600 font-semibold">{startDate.toLocaleDateString()}</div>
                          <div className="text-[11px] text-slate-500">
                            {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {appt.preVisitSummary?.urgency ? (
                            <Badge type="urgency" value={appt.preVisitSummary.urgency} size="sm" />
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <Badge type="status" value={appt.status} />
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ClinicAppointments;

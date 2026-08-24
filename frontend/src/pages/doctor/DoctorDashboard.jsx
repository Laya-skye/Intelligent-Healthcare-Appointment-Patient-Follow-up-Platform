import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { doctorAPI } from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import AppointmentCard from './AppointmentCard';
import VisitNotesModal from './VisitNotesModal';
import DoctorProfile from './DoctorProfile';
import { Banner } from '../../components/ui/dashboard/Banner';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/dashboard/EmptyState';

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('queue'); // 'queue', 'completed', 'profile'
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAppointmentForNotes, setSelectedAppointmentForNotes] = useState(null);
  const [banner, setBanner] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await doctorAPI.getMyAppointments();
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Failed to fetch doctor appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSuccess = (updatedAppointment) => {
    setAppointments((prev) =>
      prev.map((a) => (a._id === updatedAppointment._id ? updatedAppointment : a))
    );
    setBanner('Consultation completed! AI patient-friendly summary created and prescription reminders scheduled.');
    setTimeout(() => setBanner(''), 6000);
  };

  const highUrgencyCount = appointments.filter(
    (a) => a.preVisitSummary?.urgency === 'High' && a.status === 'booked'
  ).length;
  const activeQueue = appointments.filter((a) => a.status === 'booked');
  const completedAppointments = appointments.filter((a) => a.status === 'completed');

  return (
    <DashboardShell activeTab={activeTab} onTabChange={setActiveTab}>
      {/* Welcome Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Dr. {user?.name || 'Physician'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Clinical consultation schedule & AI triage briefings
          </p>
        </div>

        {/* Quick Stat Badges */}
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm text-center">
            <span className="font-display text-xl font-bold text-teal-600">{activeQueue.length}</span>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Active Queue</p>
          </div>
          <div className="bg-rose-50 px-4 py-2 rounded-2xl border border-rose-200 text-center">
            <span className="font-display text-xl font-bold text-rose-600">{highUrgencyCount}</span>
            <p className="text-[10px] font-bold text-rose-600 uppercase">High Urgency</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm text-center">
            <span className="font-display text-xl font-bold text-sky-600">{completedAppointments.length}</span>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Completed</p>
          </div>
        </div>
      </div>

      <Banner variant="success" message={banner} onDismiss={() => setBanner('')} />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'queue', label: `Active Queue (${activeQueue.length})` },
          { id: 'completed', label: `Completed (${completedAppointments.length})` },
          { id: 'profile', label: 'My Practicing Schedule' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'queue' && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-16 text-center">
                <Spinner size="lg" className="mx-auto mb-3 text-teal-600" />
                <p className="text-sm font-medium text-slate-500">Loading patient schedule...</p>
              </div>
            ) : activeQueue.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No appointments in your queue"
                description="New patient bookings with AI pre-visit assessments will appear here automatically."
              />
            ) : (
              <div className="grid gap-4">
                {activeQueue.map((appt) => (
                  <AppointmentCard
                    key={appt._id}
                    appointment={appt}
                    onCompleteClick={(a) => setSelectedAppointmentForNotes(a)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'completed' && (
          <div className="space-y-4">
            {completedAppointments.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No completed consultations yet"
                description="Completed visits with clinical notes and AI summaries will be logged here."
              />
            ) : (
              <div className="grid gap-4">
                {completedAppointments.map((appt) => (
                  <AppointmentCard key={appt._id} appointment={appt} onCompleteClick={() => {}} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && <DoctorProfile />}
      </div>

      {/* Complete Notes Modal */}
      <VisitNotesModal
        appointment={selectedAppointmentForNotes}
        isOpen={Boolean(selectedAppointmentForNotes)}
        onClose={() => setSelectedAppointmentForNotes(null)}
        onCompleteSuccess={handleCompleteSuccess}
      />
    </DashboardShell>
  );
};

export default DoctorDashboard;

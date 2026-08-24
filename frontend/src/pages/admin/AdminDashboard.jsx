import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  Users,
  Calendar,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import DoctorManagement from './DoctorManagement';
import LeaveManagerModal from './LeaveManagerModal';
import ClinicAppointments from './ClinicAppointments';
import { Card } from '../../components/ui/dashboard/Card';
import { StatTile } from '../../components/ui/dashboard/StatTile';
import { Button } from '../../components/ui/dashboard/Button';
import { Banner } from '../../components/ui/dashboard/Banner';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/dashboard/EmptyState';
import { BentoGrid } from '../../components/ui/BentoGrid';
import { BentoCell } from '../../components/ui/BentoCell';
import { listItem, staggerContainer } from '../../lib/motion';

// Deliberate: Admin portal uses its own indigo accent — see Sidebar.jsx.
export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('doctors'); // 'doctors', 'appointments'
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [selectedDoctorForLeave, setSelectedDoctorForLeave] = useState(null);
  const [banner, setBanner] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    fetchStats();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const res = await adminAPI.getAllDoctors();
      setDoctors(res.data || []);
    } catch (err) {
      console.error('Failed to load doctors:', err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoadingAppointments(true);
      const res = await adminAPI.getAllAppointments();
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleDoctorCreated = (newDoctor) => {
    setDoctors((prev) => [newDoctor, ...prev]);
    setBanner(`Dr. ${newDoctor.user?.name} onboarded successfully!`);
    fetchStats();
    setTimeout(() => setBanner(''), 5000);
  };

  const handleLeaveAdded = (updatedDoctor) => {
    setDoctors((prev) =>
      prev.map((d) => (d._id === updatedDoctor._id ? updatedDoctor : d))
    );
    fetchAppointments();
    fetchStats();
  };

  const handleDeleteDoctor = async (doctorId, doctorName) => {
    if (!window.confirm(`Are you sure you want to remove Dr. ${doctorName}? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeletingId(doctorId);
      await adminAPI.deleteDoctor(doctorId);
      setDoctors((prev) => prev.filter((d) => d._id !== doctorId));
      setBanner(`Dr. ${doctorName} removed from clinic directory.`);
      fetchStats();
      setTimeout(() => setBanner(''), 5000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete doctor');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardShell activeTab={activeTab} onTabChange={setActiveTab}>
      {/* Admin Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Clinic Administration 🏥
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Manage doctor profiles, practice hours, leave conflict alerts, and audit logs
          </p>
        </div>

        <Button variant="admin" size="md" className="gap-2 self-start sm:self-auto" onClick={() => setIsDoctorModalOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>Onboard New Doctor</span>
        </Button>
      </div>

      {/* Metric Cards Row — bento: hero (Doctors) + 4-cell mirror + wide bar */}
      <motion.div variants={staggerContainer} initial="initial" animate="animate">
        <BentoGrid cols={4}>
          <BentoCell span={2} rowSpan={2}>
            <motion.div variants={listItem} className="h-full">
              <StatTile icon={Stethoscope} label="Doctors" value={stats?.totalDoctors ?? doctors.length} tone="admin" hoverable={false} emphasis />
            </motion.div>
          </BentoCell>
          <BentoCell span={1}>
            <motion.div variants={listItem} className="h-full"><StatTile icon={Users} label="Patients" value={stats?.totalPatients ?? '—'} tone="accent" hoverable={false} /></motion.div>
          </BentoCell>
          <BentoCell span={1}>
            <motion.div variants={listItem} className="h-full"><StatTile icon={CheckCircle2} label="Confirmed" value={stats?.bookedAppointments ?? '—'} tone="success" hoverable={false} /></motion.div>
          </BentoCell>
          <BentoCell span={1}>
            <motion.div variants={listItem} className="h-full"><StatTile icon={Calendar} label="Completed" value={stats?.completedAppointments ?? '—'} tone="accent" hoverable={false} /></motion.div>
          </BentoCell>
          <BentoCell span={1}>
            <motion.div variants={listItem} className="h-full"><StatTile icon={AlertTriangle} label="Cancelled" value={stats?.cancelledAppointments ?? '—'} tone="danger" hoverable={false} /></motion.div>
          </BentoCell>
          <BentoCell span={4}>
            <motion.div variants={listItem} className="h-full"><StatTile icon={Clock} label="Active Meds" value={stats?.activeMedications ?? '—'} tone="warning" hoverable={false} /></motion.div>
          </BentoCell>
        </BentoGrid>
      </motion.div>

      <Banner variant="success" message={banner} onDismiss={() => setBanner('')} />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('doctors')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'doctors'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Doctor Directory & Leave Management ({doctors.length})
        </button>

        <button
          onClick={() => {
            setActiveTab('appointments');
            fetchAppointments();
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'appointments'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Global Clinic Ledger ({appointments.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div>
        {activeTab === 'doctors' && (
          <div className="space-y-4">
            {loadingDoctors ? (
              <div className="py-16 text-center">
                <Spinner size="lg" className="mx-auto mb-3 text-indigo-600" />
                <p className="text-sm font-medium text-slate-500">Loading doctor profiles...</p>
              </div>
            ) : doctors.length === 0 ? (
              <EmptyState
                icon={Stethoscope}
                title="No doctors onboarded yet"
                action={<Button variant="admin" size="sm" onClick={() => setIsDoctorModalOpen(true)}>Onboard First Doctor</Button>}
              />
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {doctors.map((doc) => {
                    const docUser = doc.user || {};
                    const leaveCount = doc.leaveDays?.length || 0;

                    return (
                      <motion.div key={doc._id} variants={listItem} initial="initial" animate="animate" exit="exit" layout>
                        <Card hoverable padding="lg" className="flex flex-col justify-between h-full">
                          <div>
                            <div className="flex items-start justify-between gap-3 mb-4">
                              <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg">
                                  {docUser.name ? docUser.name.charAt(0) : 'D'}
                                </div>
                                <div>
                                  <h4 className="text-base font-bold text-slate-900">Dr. {docUser.name}</h4>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    {doc.specialisation}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleDeleteDoctor(doc._id, docUser.name)}
                                disabled={deletingId === doc._id}
                                className="text-slate-400 hover:text-rose-600 p-1.5 rounded-xl hover:bg-rose-50 transition-colors"
                                title="Remove Doctor"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-500">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>Hours: {doc.workingHours?.start} - {doc.workingHours?.end}</span>
                                </span>
                                <span className="font-semibold text-slate-900 bg-slate-50 px-2 py-0.5 rounded-md">
                                  {doc.slotDurationMins} min slots
                                </span>
                              </div>

                              <div className="flex items-start gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                                <span className="text-slate-600">
                                  <strong className="text-slate-900">Days:</strong> {doc.workingDays?.join(', ') || 'Mon-Fri'}
                                </span>
                              </div>

                              {leaveCount > 0 && (
                                <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5 font-medium">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>{leaveCount} leave day(s) registered on schedule.</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-2 flex items-center justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full gap-1.5 !border-rose-300 !text-rose-600 hover:!bg-rose-50"
                              onClick={() => setSelectedDoctorForLeave(doc)}
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Assign Leave Day</span>
                            </Button>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <ClinicAppointments appointments={appointments} loading={loadingAppointments} />
        )}
      </div>

      <DoctorManagement
        isOpen={isDoctorModalOpen}
        onClose={() => setIsDoctorModalOpen(false)}
        onDoctorCreated={handleDoctorCreated}
      />

      <LeaveManagerModal
        doctor={selectedDoctorForLeave}
        isOpen={Boolean(selectedDoctorForLeave)}
        onClose={() => setSelectedDoctorForLeave(null)}
        onLeaveAdded={handleLeaveAdded}
      />
    </DashboardShell>
  );
};

export default AdminDashboard;

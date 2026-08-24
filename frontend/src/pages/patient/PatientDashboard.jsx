import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Pill,
  CheckCircle2,
  Plus,
  ClipboardList,
  FileText,
  Star,
  ChevronRight,
  Bot,
  Heart,
  Brain,
  Bone,
  Baby,
  Smile,
  Activity,
  Droplets
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { patientAPI } from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import DoctorSearch from './DoctorSearch';
import AppointmentList from './AppointmentList';
import MedicationList from './MedicationList';
import SlotBookingModal from './SlotBookingModal';
import AskHealthAIModal from '../../components/AskHealthAIModal';
import { Card } from '../../components/ui/dashboard/Card';
import { StatTile } from '../../components/ui/dashboard/StatTile';
import { Button } from '../../components/ui/dashboard/Button';
import { Banner } from '../../components/ui/dashboard/Banner';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/dashboard/EmptyState';
import { BentoGrid } from '../../components/ui/BentoGrid';
import { BentoCell } from '../../components/ui/BentoCell';
import { staggerContainer, listItem } from '../../lib/motion';

const SPECIALTY_ITEMS = [
  { name: 'Cardiology', icon: Heart, color: 'bg-rose-50 text-rose-600' },
  { name: 'Dermatology', icon: Smile, color: 'bg-amber-50 text-amber-600' },
  { name: 'Neurology', icon: Brain, color: 'bg-sky-50 text-sky-600' },
  { name: 'Orthopedics', icon: Bone, color: 'bg-indigo-50 text-indigo-600' },
  { name: 'Pediatrics', icon: Baby, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'General Medicine', icon: Activity, color: 'bg-teal-50 text-teal-600' },
];

export const PatientDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'book', 'appointments', 'bookings', 'medications', 'records'
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [loadingReminders, setLoadingReminders] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);
  const [successBanner, setSuccessBanner] = useState('');
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    fetchReminders();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const res = await patientAPI.searchDoctors();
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
      const res = await patientAPI.getMyAppointments();
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchReminders = async () => {
    try {
      setLoadingReminders(true);
      const res = await patientAPI.getMyReminders();
      setReminders(res.data || []);
    } catch (err) {
      console.error('Failed to load reminders:', err);
    } finally {
      setLoadingReminders(false);
    }
  };

  const handleBookingSuccess = (newAppointment) => {
    setSuccessBanner('Appointment booked successfully! AI pre-visit briefing generated and confirmation email dispatched.');
    fetchAppointments();
    setActiveTab('appointments');
    setTimeout(() => setSuccessBanner(''), 6000);
  };

  const handleAppointmentCancelled = (cancelledId) => {
    setAppointments((prev) =>
      prev.map((a) => (a._id === cancelledId ? { ...a, status: 'cancelled' } : a))
    );
    setSuccessBanner('Appointment successfully cancelled. Notification email sent.');
    setTimeout(() => setSuccessBanner(''), 5000);
  };

  const upcomingAppointments = appointments.filter((a) => a.status === 'booked');
  const completedAppointments = appointments.filter((a) => a.status === 'completed');
  const activeMedCount = reminders.filter((r) => r.active).length;
  const nextAppointment = upcomingAppointments[0] || null;

  // Filter doctors based on global header search
  const filteredDoctors = doctors.filter((doc) => {
    if (!searchFilter) return true;
    const name = doc.user?.name?.toLowerCase() || '';
    const spec = doc.specialisation?.toLowerCase() || '';
    return name.includes(searchFilter.toLowerCase()) || spec.includes(searchFilter.toLowerCase());
  });

  return (
    <DashboardShell activeTab={activeTab} onTabChange={setActiveTab}>
      <Banner variant="success" message={successBanner} onDismiss={() => setSuccessBanner('')} />

      {/* TAB 1: MAIN DASHBOARD VIEW */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Center 2 Columns: Main Feed */}
          <div className="xl:col-span-2 space-y-8">
            {/* Welcome Heading */}
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back, {user?.name?.split(' ')[0] || 'Patient'} 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Book appointments, manage your health, and get reminders.
              </p>
            </div>

            {/* 4 Metric Stat Cards — bento: hero + paired + wide bar */}
            <motion.div variants={staggerContainer} initial="initial" animate="animate">
              <BentoGrid cols={4}>
                <BentoCell span={2} rowSpan={2}>
                  <motion.div variants={listItem} className="h-full" onClick={() => setActiveTab('appointments')}>
                    <StatTile icon={Calendar} label="Upcoming Appointments" value={upcomingAppointments.length} tone="brand" emphasis />
                  </motion.div>
                </BentoCell>
                <BentoCell span={1}>
                  <motion.div variants={listItem} className="h-full" onClick={() => setActiveTab('appointments')}>
                    <StatTile icon={ClipboardList} label="Completed Appointments" value={completedAppointments.length} tone="accent" />
                  </motion.div>
                </BentoCell>
                <BentoCell span={1}>
                  <motion.div variants={listItem} className="h-full" onClick={() => setActiveTab('medications')}>
                    <StatTile icon={CheckCircle2} label="Health Reminders" value={activeMedCount} tone="success" />
                  </motion.div>
                </BentoCell>
                <BentoCell span={2}>
                  <motion.div variants={listItem} className="h-full" onClick={() => setActiveTab('appointments')}>
                    <StatTile icon={FileText} label="Medical Records" value={appointments.length} tone="admin" />
                  </motion.div>
                </BentoCell>
              </BentoGrid>
            </motion.div>

            {/* Section: Find Top Doctors */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">Find Top Doctors</h2>
                <button onClick={() => setActiveTab('book')} className="text-xs font-bold text-teal-600 hover:underline">
                  View all
                </button>
              </div>

              {loadingDoctors ? (
                <Card padding="lg" className="text-center">
                  <Spinner size="md" className="mx-auto mb-2 text-teal-600" />
                  <span className="text-xs text-slate-500">Loading certified doctors...</span>
                </Card>
              ) : doctors.length === 0 ? (
                <EmptyState title="No doctors yet" description="No doctor profiles active yet. Check back shortly." />
              ) : (
                <BentoGrid cols={4}>
                  {doctors.slice(0, 4).map((doc, idx) => {
                    const ratings = ['4.8 (120)', '4.7 (98)', '4.9 (150)', '4.7 (110)'];
                    const clinics = ['City Hospital, Delhi', 'Skin Care Clinic, Delhi', 'Brain & Neuro Center', "Women's Care Clinic"];
                    const ratingStr = ratings[idx % ratings.length];
                    const clinicStr = clinics[idx % clinics.length];
                    const isTopMatch = idx === 0;
                    const avatarSize = isTopMatch ? 'w-28 h-28' : 'w-20 h-20';

                    return (
                      <BentoCell key={doc._id} span={isTopMatch ? 2 : 1}>
                        <Card
                          hoverable
                          padding="md"
                          className={`h-full flex ${isTopMatch ? 'flex-row items-center text-left gap-5' : 'flex-col justify-between text-center'}`}
                        >
                          <div className={isTopMatch ? 'shrink-0' : ''}>
                            <div className={`relative mx-auto ${avatarSize} mb-3`}>
                              <div className={`${avatarSize} rounded-full bg-teal-50 border-2 border-slate-100 overflow-hidden flex items-center justify-center font-bold text-teal-600 ${isTopMatch ? 'text-3xl' : 'text-xl'}`}>
                                {doc.user?.name ? doc.user.name.charAt(0) : 'D'}
                              </div>
                              <span className="absolute bottom-0 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
                            </div>
                          </div>

                          <div className={isTopMatch ? 'flex-1' : ''}>
                            {isTopMatch && (
                              <span className="inline-block mb-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                                Top Match
                              </span>
                            )}
                            <h4 className={`font-extrabold text-slate-900 truncate ${isTopMatch ? 'text-lg' : 'text-sm'}`}>
                              Dr. {doc.user?.name || 'Specialist'}
                            </h4>
                            <p className={`font-semibold text-teal-600 mt-0.5 ${isTopMatch ? 'text-xs' : 'text-[11px]'}`}>{doc.specialisation}</p>

                            <div className={`flex items-center gap-1 mt-1.5 text-slate-900 font-bold ${isTopMatch ? '' : 'justify-center'} text-[11px]`}>
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              <span>{ratingStr}</span>
                            </div>

                            <p className="text-[10px] text-slate-500 mt-1 truncate">{clinicStr}</p>

                            <Button variant="primary" size="sm" className="mt-4 w-full" onClick={() => setSelectedDoctorForBooking(doc)}>
                              Book Appointment
                            </Button>
                          </div>
                        </Card>
                      </BentoCell>
                    );
                  })}
                </BentoGrid>
              )}
            </div>

            {/* Section: Specialties */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">Specialties</h2>
                <button onClick={() => setActiveTab('book')} className="text-xs font-bold text-teal-600 hover:underline">
                  View all
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {SPECIALTY_ITEMS.map((spec, i) => {
                  const Icon = spec.icon;
                  return (
                    <Card
                      key={i}
                      hoverable
                      padding="md"
                      className="text-center"
                      onClick={() => {
                        setSearchFilter(spec.name);
                        setActiveTab('book');
                      }}
                    >
                      <div className={`w-12 h-12 rounded-full ${spec.color} mx-auto flex items-center justify-center mb-2.5`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900 truncate">{spec.name}</h4>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Widgets */}
          <div className="space-y-6">
            {/* Widget 1: Upcoming Appointment */}
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Upcoming Appointment</h3>
                <button onClick={() => setActiveTab('appointments')} className="text-xs font-bold text-teal-600 hover:underline">
                  View all
                </button>
              </div>

              {nextAppointment ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Calendar className="w-4 h-4 text-teal-600" />
                      <span>
                        {new Date(nextAppointment.slotStart).toLocaleDateString('en-US', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Confirmed
                    </span>
                  </div>

                  <div className="text-xs font-black text-slate-900">
                    {new Date(nextAppointment.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(nextAppointment.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="w-11 h-11 rounded-full bg-teal-50 text-teal-600 font-bold flex items-center justify-center text-sm shrink-0">
                      {nextAppointment.doctor?.user?.name ? nextAppointment.doctor.user.name.charAt(0) : 'D'}
                    </div>
                    <div className="overflow-hidden text-left">
                      <h5 className="text-xs font-bold text-slate-900 truncate">
                        Dr. {nextAppointment.doctor?.user?.name || 'Specialist'}
                      </h5>
                      <p className="text-[10px] font-semibold text-teal-600 truncate">
                        {nextAppointment.doctor?.specialisation || 'General Medicine'}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">CareFlow Medical Center</p>
                    </div>
                  </div>

                  <Button variant="outline" size="sm" className="w-full" onClick={() => setActiveTab('appointments')}>
                    View Details
                  </Button>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-500">
                  <p>No upcoming visits scheduled.</p>
                  <Button variant="primary" size="sm" className="mt-3" onClick={() => setActiveTab('book')}>
                    Book a Doctor
                  </Button>
                </div>
              )}
            </Card>

            {/* Widget 2: Quick Actions */}
            <Card padding="lg" className="space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">Quick Actions</h3>

              <div className="space-y-2.5">
                <QuickAction
                  icon={Calendar}
                  tone="bg-sky-50 text-sky-600"
                  title="Book New Appointment"
                  description="Find and book doctors"
                  onClick={() => setActiveTab('book')}
                />
                <QuickAction
                  icon={FileText}
                  tone="bg-indigo-50 text-indigo-600"
                  title="Medical Records & History"
                  description="Review doctor visit summaries"
                  onClick={() => setActiveTab('appointments')}
                />
                <QuickAction
                  icon={Pill}
                  tone="bg-amber-50 text-amber-600"
                  title="Set Medication Reminder"
                  description="Never miss your medicines"
                  onClick={() => setActiveTab('medications')}
                />
                <QuickAction
                  icon={Bot}
                  tone="bg-teal-50 text-teal-600"
                  title="AI Health Assistant"
                  description="Get health insights instantly"
                  onClick={() => setIsAIModalOpen(true)}
                />
              </div>
            </Card>

            {/* Widget 3: Health Tip for You */}
            <Card padding="lg" className="space-y-2 relative overflow-hidden">
              <div className="flex items-center gap-1.5 text-xs font-black text-teal-600">
                <span>Health Tip for You 🩵</span>
              </div>
              <p className="text-xs text-slate-900 font-semibold leading-relaxed">
                Drink plenty of water and get 7–8 hours of sleep daily.
              </p>
              <div className="pt-2 flex items-center gap-2 text-[10px] text-slate-500">
                <Droplets className="w-3.5 h-3.5 text-sky-500" />
                <span>Daily wellness recommendation</span>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: FIND DOCTORS */}
      {(activeTab === 'book' || activeTab === 'bookings') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">Find Top Doctors</h1>
              <p className="text-xs text-slate-500">Search practicing specialists and book instant slots</p>
            </div>
            <button onClick={() => setActiveTab('dashboard')} className="text-xs font-bold text-teal-600 hover:underline">
              &larr; Back to Dashboard
            </button>
          </div>

          <DoctorSearch
            doctors={filteredDoctors}
            loading={loadingDoctors}
            onSelectDoctor={(doc) => setSelectedDoctorForBooking(doc)}
          />
        </div>
      )}

      {/* TAB 3: APPOINTMENTS */}
      {(activeTab === 'appointments' || activeTab === 'records') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">My Appointments & Records</h1>
              <p className="text-xs text-slate-500">Track consultations, AI pre-visit assessments, and doctor notes</p>
            </div>
            <button onClick={() => setActiveTab('dashboard')} className="text-xs font-bold text-teal-600 hover:underline">
              &larr; Back to Dashboard
            </button>
          </div>

          <AppointmentList
            appointments={appointments}
            loading={loadingAppointments}
            onAppointmentCancelled={handleAppointmentCancelled}
          />
        </div>
      )}

      {/* TAB 4: MEDICATIONS */}
      {activeTab === 'medications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">Prescriptions & Reminders</h1>
              <p className="text-xs text-slate-500">Automated daily dosage notifications and active courses</p>
            </div>
            <button onClick={() => setActiveTab('dashboard')} className="text-xs font-bold text-teal-600 hover:underline">
              &larr; Back to Dashboard
            </button>
          </div>

          <MedicationList reminders={reminders} loading={loadingReminders} />
        </div>
      )}

      {/* Booking Modal */}
      <SlotBookingModal
        doctor={selectedDoctorForBooking}
        isOpen={Boolean(selectedDoctorForBooking)}
        onClose={() => setSelectedDoctorForBooking(null)}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* AI Assistant Modal */}
      <AskHealthAIModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} />
    </DashboardShell>
  );
};

const QuickAction = ({ icon: Icon, tone, title, description, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition-all text-left group"
  >
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl ${tone} flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h4 className="text-xs font-extrabold text-slate-900 group-hover:text-teal-600 transition-colors">{title}</h4>
        <p className="text-[10px] text-slate-500">{description}</p>
      </div>
    </div>
    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
  </button>
);

export default PatientDashboard;

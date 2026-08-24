import React, { useState } from 'react';
import { Calendar, AlertTriangle, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { Modal } from '../../components/ui/dashboard/Modal';
import { Button } from '../../components/ui/dashboard/Button';

export const LeaveManagerModal = ({ doctor, isOpen, onClose, onLeaveAdded }) => {
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) {
      setError('Please select a date for the leave day');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const res = await adminAPI.addLeaveDay(doctor._id, date);
      setResult(res.data);
      onLeaveAdded(res.data.doctor);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign doctor leave day');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen && Boolean(doctor)} onClose={handleClose} size="lg">
      {doctor && (
        <>
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Assign Doctor Leave</h3>
              <p className="text-xs text-slate-500">Dr. {doctor.user?.name} &bull; {doctor.specialisation}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Leave Day Registered</span>
                </div>
                <p>{result.message}</p>
                {result.affectedCount > 0 ? (
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-200 font-semibold">
                    ⚠️ {result.affectedCount} conflicting patient appointment(s) were automatically cancelled and patients were emailed.
                  </div>
                ) : (
                  <p>No existing patient appointments conflicted with this date.</p>
                )}
              </div>

              <Button variant="ghost" size="lg" className="w-full" onClick={handleClose}>
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-700 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Automated Conflict Resolution:</span>
                </div>
                <p className="leading-relaxed opacity-90">
                  Marking this date will instantly block all slots on the doctor's calendar. Any patient with an existing booked slot on this date will have their appointment safely cancelled and will receive an immediate email notification.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Select Leave Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 bg-slate-50 text-slate-900 transition-colors"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="py-2.5 px-4 rounded-xl text-slate-600 hover:bg-slate-100 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <Button type="submit" variant="destructive" size="lg" loading={loading} disabled={!date} className="gap-2">
                  {!loading && (
                    <>
                      <span>Confirm Leave Day</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                  {loading && <span>Processing Leaves...</span>}
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </Modal>
  );
};

export default LeaveManagerModal;

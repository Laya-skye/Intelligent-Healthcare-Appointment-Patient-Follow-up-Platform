import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Sparkles,
  CheckCircle2,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail
} from 'lucide-react';
import { Badge } from '../../components/ui/dashboard/Badge';
import { Card } from '../../components/ui/dashboard/Card';
import { Button } from '../../components/ui/dashboard/Button';
import { expandCollapse } from '../../lib/motion';

export const AppointmentCard = ({ appointment, onCompleteClick }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const patient = appointment.patient || {};
  const startDate = new Date(appointment.slotStart);
  const endDate = new Date(appointment.slotEnd);
  const preVisit = appointment.preVisitSummary || {};

  const isCompleted = appointment.status === 'completed';
  const isCancelled = appointment.status === 'cancelled';
  const isHighUrgency = preVisit.urgency === 'High' && !isCompleted && !isCancelled;

  return (
    <Card
      hoverable
      padding="none"
      className={`overflow-hidden ${isHighUrgency ? 'border-rose-300 ring-1 ring-rose-100' : ''}`}
    >
      {/* Top Patient Header */}
      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-lg shrink-0">
            {patient.name ? patient.name.charAt(0) : 'P'}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h4 className="text-base font-bold text-slate-900">{patient.name || 'Patient'}</h4>
              {preVisit.urgency && <Badge type="urgency" value={preVisit.urgency} size="sm" />}
              {isCompleted && <Badge type="status" value="completed" size="sm" />}
              {isCancelled && <Badge type="status" value="cancelled" size="sm" />}
            </div>

            <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500 font-medium flex-wrap">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {patient.email || 'No email'}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                {startDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                })}
              </span>
              <span className="flex items-center gap-1 font-bold text-slate-600">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          {!isCompleted && !isCancelled && (
            <Button variant="primary" size="sm" className="gap-1.5" onClick={() => onCompleteClick(appointment)}>
              <FileText className="w-4 h-4" />
              <span>Complete Consultation</span>
            </Button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Body Details */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div variants={expandCollapse} initial="initial" animate="animate" exit="exit" className="overflow-hidden">
            <div className="p-5 sm:p-6 space-y-4 bg-slate-50/60">
              {/* Patient Symptoms */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200">
                <h5 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Reported Symptoms</span>
                </h5>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {appointment.symptomsText || 'No initial symptoms described.'}
                </p>
              </div>

              {/* AI Pre-Visit Briefing */}
              {preVisit.chiefComplaint && (
                <div className="p-5 bg-teal-50/60 rounded-2xl border border-teal-100 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 font-bold text-xs text-slate-900 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      <span>AI Pre-Visit Briefing & Triage</span>
                    </div>
                    <Badge type="urgency" value={preVisit.urgency} size="sm" />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-900">Chief Complaint: </span>
                    <span className="text-xs text-slate-600 font-medium">{preVisit.chiefComplaint}</span>
                  </div>

                  {preVisit.questions && preVisit.questions.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-teal-100">
                      <p className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Suggested Diagnostic Questions for Patient:</span>
                      </p>
                      <div className="space-y-1.5">
                        {preVisit.questions.map((q, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 bg-white rounded-xl border border-teal-100 text-xs text-slate-600 font-medium flex items-start gap-2"
                          >
                            <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                              {idx + 1}
                            </span>
                            <span>{q}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Post-Visit Clinical Notes & Summary (if completed) */}
              {isCompleted && (
                <div className="p-5 bg-sky-50/60 rounded-2xl border border-sky-100 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>Physician Notes & AI Patient Summary</span>
                  </div>

                  <div className="text-xs text-slate-600">
                    <strong className="text-slate-900">Your Clinical Notes:</strong> {appointment.postVisitNotes}
                  </div>

                  {appointment.postVisitSummary && (
                    <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                      <strong className="text-sky-600 block mb-1">Generated Patient-Friendly Summary:</strong>
                      {appointment.postVisitSummary}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default AppointmentCard;

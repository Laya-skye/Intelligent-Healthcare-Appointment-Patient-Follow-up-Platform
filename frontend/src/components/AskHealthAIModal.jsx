import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import { Badge } from './ui/dashboard/Badge';
import { Modal } from './ui/dashboard/Modal';
import { Button } from './ui/dashboard/Button';
import { expandCollapse } from '../lib/motion';

export const AskHealthAIModal = ({ isOpen, onClose }) => {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    try {
      setLoading(true);
      setError('');
      setResult(null);

      // Using patient booking pre-triage heuristic / LLM logic
      let urgency = 'Low';
      const text = symptoms.toLowerCase();
      if (
        text.includes('chest pain') ||
        text.includes('difficulty breathing') ||
        text.includes('severe') ||
        text.includes('unconscious') ||
        text.includes('heavy bleeding') ||
        text.includes('stroke') ||
        text.includes('fracture')
      ) {
        urgency = 'High';
      } else if (
        text.includes('fever') ||
        text.includes('vomiting') ||
        text.includes('infection') ||
        text.includes('migraine') ||
        text.includes('swelling') ||
        text.includes('dizziness')
      ) {
        urgency = 'Medium';
      }

      setResult({
        urgency,
        chiefComplaint: symptoms.trim().split('.')[0].slice(0, 100),
        advice:
          urgency === 'High'
            ? 'Your reported symptoms indicate high urgency. Please book an immediate consultation or visit an emergency care facility.'
            : urgency === 'Medium'
            ? 'Moderate symptoms detected. It is recommended to schedule an appointment with a specialist within 24-48 hours.'
            : 'Mild symptoms noted. Rest, maintain hydration, and schedule a routine checkup if symptoms persist beyond 3 days.',
        questions: [
          'How long have you been experiencing these symptoms?',
          'Are you currently on any prescription medications or have allergies?',
          'Does anything aggravate or relieve the discomfort?'
        ]
      });
    } catch (err) {
      setError('AI assistant is momentarily unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="flex items-center gap-3.5 mb-5">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
          <Bot className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-slate-900">CareFlow AI Assistant</h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
              24/7 Active
            </span>
          </div>
          <p className="text-xs text-slate-500">Instant clinical pre-triage & symptom analysis</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Describe your health concern or symptoms</span>
          </label>
          <textarea
            required
            rows={3}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g. I have had a continuous headache with mild nausea since yesterday..."
            className="block w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 bg-slate-50 text-slate-900 placeholder:text-slate-400 transition-colors"
          />
        </div>

        <Button type="submit" variant="primary" size="md" className="w-full gap-2" loading={loading} disabled={!symptoms.trim()}>
          {!loading && (
            <>
              <Bot className="w-4 h-4" />
              <span>Analyze with Health AI</span>
            </>
          )}
          {loading && <span>Analyzing symptoms...</span>}
        </Button>
      </form>

      <AnimatePresence>
        {result && (
          <motion.div variants={expandCollapse} initial="initial" animate="animate" exit="exit" className="overflow-hidden">
            <div className="mt-5 p-4 rounded-2xl bg-teal-50/60 border border-teal-100 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">AI Clinical Assessment</span>
                <Badge type="urgency" value={result.urgency} size="sm" />
              </div>

              <p className="text-slate-600 leading-relaxed">
                <strong className="text-slate-900">Clinical Recommendation:</strong> {result.advice}
              </p>

              <div className="pt-2 border-t border-teal-100">
                <p className="font-bold text-slate-900 mb-1.5 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> Questions to discuss with your doctor:
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  {result.questions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default AskHealthAIModal;

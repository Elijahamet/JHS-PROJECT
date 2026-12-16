import React, { useState, useEffect } from 'react';
import {
  Calendar,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Megaphone,
  Coins,
  CalendarCheck,
  FileSpreadsheet,
  ArrowRight,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useApp } from '../../context/AppContext';

type TermOption = 'Term 1' | 'Term 2' | 'Term 3';

const TERM_OPTIONS: { id: TermOption; label: string; subtitle: string }[] = [
  { id: 'Term 1', label: 'Term 1', subtitle: 'First Term (Sept – Dec)' },
  { id: 'Term 2', label: 'Term 2', subtitle: 'Mid-Year Term (Jan – Apr)' },
  { id: 'Term 3', label: 'Term 3', subtitle: 'Promotional Term (May – Aug)' },
];

function incrementAcademicYear(yearStr: string): string {
  const match = yearStr.match(/(\d{4})\s*\/\s*(\d{4})/);
  if (match) {
    const start = parseInt(match[1], 10) + 1;
    const end = parseInt(match[2], 10) + 1;
    return `${start} / ${end}`;
  }
  const singleYear = yearStr.match(/\d{4}/);
  if (singleYear) {
    const start = parseInt(singleYear[0], 10) + 1;
    return `${start} / ${start + 1}`;
  }
  return '2025 / 2026';
}

export const TermSwitcherModal: React.FC = () => {
  const {
    currentSchool,
    currentUser,
    isTermManagerOpen,
    setIsTermManagerOpen,
    changeAcademicTerm,
    students,
    attendance,
    assessments,
    reportCards,
  } = useApp();

  const [selectedTerm, setSelectedTerm] = useState<TermOption>(currentSchool.currentTerm);
  const [academicYear, setAcademicYear] = useState<string>(currentSchool.academicYear);
  const [resetAttendance, setResetAttendance] = useState(false);
  const [resetAssessments, setResetAssessments] = useState(false);
  const [resetReportCards, setResetReportCards] = useState(false);
  const [applyTermFeeRebilling, setApplyTermFeeRebilling] = useState(false);
  const [postAnnouncement, setPostAnnouncement] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isTermManagerOpen) {
      setSelectedTerm(currentSchool.currentTerm);
      setAcademicYear(currentSchool.academicYear);
      setResetAttendance(false);
      setResetAssessments(false);
      setResetReportCards(false);
      setApplyTermFeeRebilling(false);
      setPostAnnouncement(false);
      setSavedNotice(false);
    }
  }, [isTermManagerOpen, currentSchool.currentTerm, currentSchool.academicYear]);

  if (currentUser.role !== 'school_admin') return null;

  const isMovingFromTerm3ToTerm1 =
    currentSchool.currentTerm === 'Term 3' &&
    selectedTerm === 'Term 1' &&
    academicYear === currentSchool.academicYear;

  const hasDestructiveAction =
    resetAttendance || resetAssessments || resetReportCards || applyTermFeeRebilling;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    changeAcademicTerm({
      term: selectedTerm,
      academicYear: academicYear.trim() || currentSchool.academicYear,
      resetAttendance,
      resetAssessments,
      resetReportCards,
      applyTermFeeRebilling,
      postAnnouncement,
    });
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      setIsTermManagerOpen(false);
    }, 900);
  };

  return (
    <Modal
      isOpen={isTermManagerOpen}
      onClose={() => setIsTermManagerOpen(false)}
      title="Change Academic Term & Session"
      subtitle={`Current active session: ${currentSchool.currentTerm} • ${currentSchool.academicYear}`}
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between w-full gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTermManagerOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={CheckCircle2}
            onClick={() => handleConfirm({ preventDefault: () => {} } as React.FormEvent)}
          >
            {savedNotice
              ? 'Term Updated!'
              : hasDestructiveAction
              ? `Apply New Term (${selectedTerm})`
              : `Switch to ${selectedTerm}`}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleConfirm} className="space-y-5 text-xs">
        {savedNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Academic term updated to {selectedTerm} ({academicYear}).
            </span>
          </div>
        )}

        {/* 1. Select New Active Term */}
        <div className="space-y-2">
          <label className="block text-slate-700 font-bold uppercase tracking-wider text-[11px]">
            1. Select Active Term
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TERM_OPTIONS.map((opt) => {
              const isSelected = selectedTerm === opt.id;
              const isCurrent = currentSchool.currentTerm === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedTerm(opt.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-sm'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{opt.label}</span>
                    {isCurrent && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] mt-1 ${
                      isSelected ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Academic Year */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-slate-700 font-bold uppercase tracking-wider text-[11px]">
              2. Academic Year
            </label>
            <button
              type="button"
              onClick={() => setAcademicYear((prev) => incrementAcademicYear(prev))}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Advance to Next Year (+1)</span>
            </button>
          </div>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="e.g. 2025 / 2026"
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          {isMovingFromTerm3ToTerm1 && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-between gap-2 text-[11px]">
              <span>Moving from Term 3 to Term 1? You may want to advance the academic year.</span>
              <button
                type="button"
                onClick={() => setAcademicYear((prev) => incrementAcademicYear(prev))}
                className="shrink-0 font-bold text-amber-900 underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Advance</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* 3. Optional New Term Transition Actions */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-slate-700 font-bold uppercase tracking-wider text-[11px]">
              3. Optional New Term Transition Actions
            </span>
            <span className="text-[10px] text-slate-500">Leave unchecked to switch label only</span>
          </div>

          <div className="space-y-2">
            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-200 cursor-pointer">
              <input
                type="checkbox"
                checked={applyTermFeeRebilling}
                onChange={(e) => setApplyTermFeeRebilling(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Coins className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Bill enrolled students for new term class tuition & feeding fees</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Adds configured class term fees across {students.length} enrolled student{students.length === 1 ? '' : 's'}.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-200 cursor-pointer">
              <input
                type="checkbox"
                checked={postAnnouncement}
                onChange={(e) => setPostAnnouncement(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Megaphone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Publish a school-wide &ldquo;Welcome to {selectedTerm}&rdquo; announcement</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Visible immediately to teachers, bursars, and parent portals.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={resetAttendance}
                onChange={(e) => setResetAttendance(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Clear current attendance log for the fresh term ({attendance.length} records)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Starts daily roll call from a clean slate for {selectedTerm}.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={resetAssessments}
                onChange={(e) => setResetAssessments(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-rose-600" />
                  <span>Clear previous term assessment marksheets ({assessments.length} entries)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Resets 30/70 continuous assessment marks for fresh {selectedTerm} scoring.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={resetReportCards}
                onChange={(e) => setResetReportCards(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Clear previous terminal report approvals ({reportCards.length} reports)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Clears prior term inspection queue so teachers submit fresh {selectedTerm} reports.
                </p>
              </div>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
};

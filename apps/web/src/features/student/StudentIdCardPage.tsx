/**
 * Student — ID Card
 * Shows the student's own ID card (mirrors the staff-side /students/:id/id-card page).
 */

import { CreditCard, Printer, Download, Loader2 } from 'lucide-react';
import { useMyStudentProfile } from '@/hooks/useStudentPortal';
import toast from 'react-hot-toast';
import { Logo } from '@/components/ui/Logo';

export default function StudentIdCardPage() {
  const { data: student, isLoading } = useMyStudentProfile();

  const handlePrint = () => {
    window.print();
    toast.success('Opening print dialog…');
  };

  if (isLoading) {
    return <div className="p-12 text-center text-gray-500"><Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />Loading…</div>;
  }
  if (!student) {
    return <div className="card p-8 text-center">Profile not found</div>;
  }

  const initials = `${student.firstName[0]}${student.lastName[0]}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-primary-600" />
            Student ID Card
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Your official college identification</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="btn-secondary">
            <Printer className="h-4 w-4" /> Print
          </button>
        </div>
      </div>

      {/* ID Card */}
      <div className="max-w-2xl mx-auto">
        <div className="rounded-xl overflow-hidden shadow-xl bg-white dark:bg-gray-800 print:shadow-none">
          {/* Top header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                <Logo />
              </div>
              <div>
                <div className="font-bold text-sm">Donna Barbar Polytechnic College</div>
                <div className="text-[10px] opacity-90">Student Identification Card</div>
              </div>
            </div>
            <div className="text-[10px] opacity-90">2025/2026</div>
          </div>

          {/* Body */}
          <div className="p-6 flex gap-4">
            {/* Photo placeholder */}
            <div className="flex-shrink-0">
              <div className="h-28 w-28 rounded-lg bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center text-primary-700 dark:text-primary-300 text-3xl font-bold">
                {initials}
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 space-y-1.5 text-sm">
              <div>
                <div className="text-[10px] text-gray-500 uppercase tracking-wider">Name</div>
                <div className="font-bold text-gray-900 dark:text-gray-100">
                  {student.firstName} {student.middleName ? student.middleName + ' ' : ''}{student.lastName}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider">Student ID</div>
                  <div className="font-mono font-semibold text-gray-900 dark:text-gray-100">{student.studentIdNumber}</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider">Program</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">{student.program?.code} · {student.program?.name}</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider">Level / Section</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Level {student.currentRegistration?.level ?? '—'}
                    {student.currentRegistration?.section && ` / Sec ${student.currentRegistration.section}`}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider">Status</div>
                  <span className="badge-success text-xs">{student.status}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom strip */}
          <div className="bg-gray-100 dark:bg-gray-900/50 px-6 py-3 flex items-center justify-between text-[10px] text-gray-600 dark:text-gray-400">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-gray-500">Department</div>
              <div className="font-medium text-gray-900 dark:text-gray-100">{student.program?.departmentName ?? '—'}</div>
            </div>
            <div className="font-mono text-right">
              <div className="text-[9px] uppercase tracking-wider text-gray-500">ID</div>
              <div className="font-semibold text-gray-900 dark:text-gray-100">{student.studentIdNumber}</div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-gray-500 print:hidden">
          This card is your official identification. Carry it at all times on campus.
        </p>
      </div>
    </div>
  );
}

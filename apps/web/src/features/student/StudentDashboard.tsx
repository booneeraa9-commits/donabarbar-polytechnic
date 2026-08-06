/**
 * Student Dashboard
 *
 * Personalized landing page for the student portal.
 * Shows: greeting, current registration, recent results, quick links.
 */

import { Link } from 'react-router-dom';
import {
  GraduationCap, BookOpen, BarChart3, Award, TrendingUp, FileText,
  CreditCard, Calendar, User, ArrowRight, Hash, School,
} from 'lucide-react';
import { useMyStudentProfile, useMyStudentResults, useMyStudentCourses } from '@/hooks/useStudentPortal';

export default function StudentDashboard() {
  const { data: student, isLoading } = useMyStudentProfile();
  const { data: results = [] } = useMyStudentResults();
  const { data: coursesData } = useMyStudentCourses();

  if (isLoading) {
    return <div className="p-12 text-center text-gray-500">Loading your portal…</div>;
  }
  if (!student) {
    return <div className="card p-8 text-center">Profile not found</div>;
  }

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  const average = results.length > 0
    ? Math.round((results.reduce((s, r) => s + r.percentage, 0) / results.length) * 100) / 100
    : 0;
  const passed = results.filter((r) => r.isPass).length;
  const failed = results.length - passed;
  const gpa = average >= 90 ? 'A' : average >= 80 ? 'B' : average >= 70 ? 'C' : average >= 60 ? 'D' : average >= 50 ? 'E' : 'F';

  const recentResults = results.slice(0, 4);
  const reg = student.currentRegistration;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {greeting}, {student.firstName} 👋
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
          <Hash className="h-3.5 w-3.5" />
          <span className="font-mono">{student.studentIdNumber}</span>
          {student.program && (
            <>
              <span>·</span>
              <School className="h-3.5 w-3.5" />
              <span>{student.program.name}</span>
            </>
          )}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Stat icon={BarChart3} label="Published Results" value={results.length} color="primary" />
        <Stat icon={Award} label="Average" value={`${average}%`} color={average >= 50 ? 'success' : 'danger'} />
        <Stat icon={TrendingUp} label="GPA" value={results.length > 0 ? gpa : '—'} color="primary" />
        <Stat icon={BookOpen} label="Courses" value={coursesData?.courses?.length ?? 0} color="primary" />
      </div>

      {/* Current registration card */}
      {reg && (
        <div className="card p-5 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-500/10 dark:to-primary-500/5 border-primary-200 dark:border-primary-500/30">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary-600 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Current Registration</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>{reg.academicYearName}</strong> · Level {reg.level}
                {reg.section && ` · Section ${reg.section}`}
                {reg.rollNumber && ` · Roll #${reg.rollNumber}`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent results */}
        <div className="card lg:col-span-2">
          <div className="card-header flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Results</h2>
            <Link to="/student/results" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="card-body p-0">
            {recentResults.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <BarChart3 className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No published results yet</p>
                <p className="text-xs mt-1">Your teachers will publish them after the approval workflow.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {recentResults.map((r) => (
                  <li key={r.id} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                      r.grade === 'A' ? 'bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-300' :
                      r.grade === 'F' ? 'bg-danger-100 text-danger-700 dark:bg-danger-500/20 dark:text-danger-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {r.grade}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 dark:text-gray-100 text-sm truncate">
                        {r.courseCode} — {r.courseName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {r.assessmentType} · {r.marksObtained}/{r.marksTotal} ({r.percentage}%) · {r.semesterName}
                      </div>
                    </div>
                    {r.isPass ? (
                      <span className="text-xs text-success-600">Pass</span>
                    ) : (
                      <span className="text-xs text-danger-600">Fail</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Quick Links</h2>
          </div>
          <div className="card-body space-y-2">
            <QuickLink to="/student/courses" icon={BookOpen} label="My Courses" sub="See your enrolled courses" />
            <QuickLink to="/student/results" icon={BarChart3} label="My Results" sub="All your published grades" />
            <QuickLink to="/student/transcript" icon={FileText} label="Transcript" sub="Print your academic record" />
            <QuickLink to="/student/id-card" icon={CreditCard} label="ID Card" sub="Download your student ID" />
          </div>
        </div>
      </div>

      {/* Summary stats */}
      {results.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Performance Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500 text-xs">Total Courses</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{results.length}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Passed</div>
              <div className="text-2xl font-bold text-success-600">{passed}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Failed</div>
              <div className="text-2xl font-bold text-danger-600">{failed}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Pass Rate</div>
              <div className="text-2xl font-bold text-primary-600">
                {results.length > 0 ? Math.round((passed / results.length) * 100) : 0}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }: any) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400',
    danger: 'bg-danger-50 text-danger-600 dark:bg-danger-500/10 dark:text-danger-400',
  };
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs">
        <div className={`h-7 w-7 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="h-4 w-4" />
        </div>
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
    </div>
  );
}

function QuickLink({ to, icon: Icon, label, sub }: any) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-2.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
    >
      <div className="h-8 w-8 rounded-md bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{label}</div>
        <div className="text-xs text-gray-500 truncate">{sub}</div>
      </div>
    </Link>
  );
}

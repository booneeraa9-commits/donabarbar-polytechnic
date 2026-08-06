/**
 * Student — My Results
 * Shows only the student's own PUBLISHED results.
 */

import { useState } from 'react';
import {
  BarChart3, Search, Loader2, Award, CheckCircle2, XCircle, FileSpreadsheet,
  TrendingUp, FileText,
} from 'lucide-react';
import { useMyStudentResults } from '@/hooks/useStudentPortal';
import { exportCsv } from '@/lib/export';
import toast from 'react-hot-toast';

export default function StudentResultsPage() {
  const { data: results = [], isLoading } = useMyStudentResults();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pass' | 'fail'>('all');

  const filtered = results.filter((r) => {
    if (filter === 'pass' && !r.isPass) return false;
    if (filter === 'fail' && r.isPass) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.courseCode?.toLowerCase().includes(q) ||
      r.courseName?.toLowerCase().includes(q) ||
      r.assessmentType?.toLowerCase().includes(q) ||
      r.semesterName?.toLowerCase().includes(q)
    );
  });

  const avg = results.length > 0
    ? Math.round((results.reduce((s, r) => s + r.percentage, 0) / results.length) * 100) / 100
    : 0;
  const passed = results.filter((r) => r.isPass).length;
  const failed = results.length - passed;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary-600" />
            My Results
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            All your published results · {avg}% average
          </p>
        </div>
        {results.length > 0 && (
          <button
            onClick={() => {
              exportCsv(
                `my-results-${new Date().toISOString().slice(0, 10)}.csv`,
                results.map((r) => ({
                  CourseCode: r.courseCode,
                  CourseName: r.courseName,
                  Assessment: r.assessmentType,
                  Marks: `${r.marksObtained}/${r.marksTotal}`,
                  Percentage: r.percentage,
                  Grade: r.grade,
                  Result: r.isPass ? 'Pass' : 'Fail',
                  Semester: r.semesterName,
                })),
              );
              toast.success(`Exported ${results.length} results`);
            }}
            className="btn-secondary"
          >
            <FileSpreadsheet className="h-4 w-4" /> Export CSV
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat icon={BarChart3} label="Total" value={results.length} color="primary" />
        <Stat icon={CheckCircle2} label="Passed" value={passed} color="success" />
        <Stat icon={XCircle} label="Failed" value={failed} color="danger" />
        <Stat icon={Award} label="Average" value={`${avg}%`} color="primary" />
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search by course, code, semester…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input pl-9"
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'pass', 'fail'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                filter === f
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {f === 'all' ? 'All' : f === 'pass' ? 'Passed' : 'Failed'}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            {results.length === 0 ? (
              <>
                <p className="font-medium text-gray-900 dark:text-gray-100">No results yet</p>
                <p className="text-sm mt-1">Your teachers will publish them after the approval workflow.</p>
              </>
            ) : (
              <p className="text-sm">No results match your filters</p>
            )}
          </div>
        ) : (
          <div className="table-wrapper border-0 rounded-none">
            <table className="table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Type</th>
                  <th>Marks</th>
                  <th>%</th>
                  <th>Grade</th>
                  <th>Result</th>
                  <th>Semester</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">{r.courseCode}</div>
                      <div className="text-xs text-gray-500">{r.courseName}</div>
                    </td>
                    <td className="text-xs">{r.assessmentType}</td>
                    <td className="text-sm">{r.marksObtained}/{r.marksTotal}</td>
                    <td>
                      <span className={r.isPass ? 'text-success-700 dark:text-success-400 font-semibold' : 'text-danger-700 dark:text-danger-400 font-semibold'}>
                        {r.percentage}%
                      </span>
                    </td>
                    <td className={`font-bold ${
                      r.grade === 'A' ? 'text-success-600' :
                      r.grade === 'F' ? 'text-danger-600' : 'text-gray-700 dark:text-gray-300'
                    }`}>{r.grade}</td>
                    <td>
                      {r.isPass ? (
                        <span className="text-success-600 flex items-center gap-1 text-sm">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                        </span>
                      ) : (
                        <span className="text-danger-600 flex items-center gap-1 text-sm">
                          <XCircle className="h-3.5 w-3.5" /> Fail
                        </span>
                      )}
                    </td>
                    <td className="text-xs">{r.semesterName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, color }: any) {
  const colors: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-400',
    danger: 'bg-danger-50 text-danger-600 dark:bg-danger-500/10 dark:text-danger-400',
  };
  return (
    <div className="card p-3">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs">
        <div className={`h-6 w-6 rounded flex items-center justify-center ${colors[color]}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        {label}
      </div>
      <div className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
    </div>
  );
}

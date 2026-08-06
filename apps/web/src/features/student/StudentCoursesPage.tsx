/**
 * Student — My Courses
 * Shows courses the student is registered for this semester.
 */

import { BookOpen, Loader2, Clock, School, Hash } from 'lucide-react';
import { useMyStudentCourses, useMyStudentProfile } from '@/hooks/useStudentPortal';

export default function StudentCoursesPage() {
  const { data: profile } = useMyStudentProfile();
  const { data: coursesData, isLoading } = useMyStudentCourses();

  const reg = coursesData?.registration ?? profile?.currentRegistration;
  const courses = coursesData?.courses ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary-600" />
          My Courses
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {reg?.academicYearName ? `${reg.academicYearName} · Level ${reg.level}` : 'No active registration'}
        </p>
      </div>

      {isLoading ? (
        <div className="card p-12 text-center text-gray-500">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />Loading…
        </div>
      ) : courses.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium text-gray-900 dark:text-gray-100">No courses found</p>
          <p className="text-sm mt-1">
            {reg
              ? 'No courses are assigned to your program at this level yet.'
              : 'You are not currently registered for any academic year.'}
          </p>
        </div>
      ) : (
        <>
          <div className="card p-4 bg-primary-50/50 dark:bg-primary-500/5 border-primary-200 dark:border-primary-500/20">
            <p className="text-sm text-primary-900 dark:text-primary-200">
              <strong>{courses.length}</strong> courses enrolled this semester · {courses.reduce((s, c) => s + (c.credits || 0), 0)} total credits
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div key={c.id} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Hash className="h-3.5 w-3.5 text-gray-400" />
                      <span className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">{c.code}</span>
                    </div>
                    <h3 className="mt-1 font-medium text-gray-900 dark:text-gray-100">{c.name}</h3>
                    {c.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                    )}
                  </div>
                  <span className="badge-info text-xs">Level {c.level}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <div className="font-bold text-primary-600">{c.credits}</div>
                    <div className="text-gray-500">Credits</div>
                  </div>
                  <div>
                    <div className="font-bold text-primary-600">{c.theoryHours}</div>
                    <div className="text-gray-500">Theory</div>
                  </div>
                  <div>
                    <div className="font-bold text-primary-600">{c.practicalHours}</div>
                    <div className="text-gray-500">Practical</div>
                  </div>
                </div>
                {c.departmentName && (
                  <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                    <School className="h-3 w-3" /> {c.departmentName}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

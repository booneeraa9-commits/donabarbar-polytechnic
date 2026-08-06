/**
 * Student Login Page
 * Public route at /student/login
 * Separate from the staff login (which is for admins, teachers, etc.)
 *
 * Students log in with their student ID number (e.g. "DBPC/2025/0001")
 * and a password issued by the registrar.
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { GraduationCap, Loader2, Eye, EyeOff, AlertCircle, Info, Hash } from 'lucide-react';
import { useStudentLogin } from '@/hooks/useStudentPortal';
import { useAuthStore } from '@/stores/authStore';
import { tokenStore } from '@/lib/api';
import toast from 'react-hot-toast';
import { Logo } from '@/components/ui/Logo';

interface FormData {
  studentIdNumber: string;
  password: string;
}

export default function StudentLoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const login = useStudentLogin();
  const [showPwd, setShowPwd] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: { studentIdNumber: '', password: '' },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await login.mutateAsync({
        studentIdNumber: data.studentIdNumber.trim().toUpperCase(),
        password: data.password,
      });
      // Persist tokens + set the user in the auth store
      tokenStore.set(res.tokens.accessToken, res.tokens.refreshToken);
      setUser(res.user);
      toast.success(`Welcome, ${res.student.firstName}!`);
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      toast.error((err as Error).message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary-50 via-white to-primary-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-600">
            <Logo />
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center justify-center gap-2">
            <GraduationCap className="h-7 w-7 text-primary-600" />
            Student Portal
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Sign in with your student ID and password
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
          <div>
            <label className="form-label">Student ID</label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                {...register('studentIdNumber', { required: 'Required' })}
                className="form-input pl-9 font-mono"
                placeholder="DBPC/2025/0001"
                autoComplete="username"
                autoFocus
              />
            </div>
            {errors.studentIdNumber && <p className="form-error">{errors.studentIdNumber.message}</p>}
            <p className="text-xs text-gray-500 mt-1">Format: DBPC/YEAR/NNNN</p>
          </div>

          <div>
            <label className="form-label">Password</label>
            <div className="relative">
              <input
                {...register('password', { required: 'Required' })}
                type={showPwd ? 'text' : 'password'}
                className="form-input pr-10"
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                title={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={login.isPending} className="btn-primary w-full">
            {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <GraduationCap className="h-4 w-4" />}
            Sign in to portal
          </button>

          <div className="rounded-md bg-primary-50 dark:bg-primary-500/10 border border-primary-200 dark:border-primary-500/30 p-3 flex gap-2 text-xs text-primary-900 dark:text-primary-200">
            <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <div>
              <strong>First time signing in?</strong> Your default password is{' '}
              <code className="px-1 py-0.5 rounded bg-white dark:bg-gray-800 font-mono">Student@123</code>.
              Change it after logging in.
            </div>
          </div>

          <div className="text-center pt-2 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500">
              Not a student?{' '}
              <Link to="/login" className="text-primary-600 hover:underline">
                Staff login
              </Link>
            </p>
          </div>
        </form>

        <div className="mt-4 text-center text-xs text-gray-500">
          <p>Try it out — sample student ID:</p>
          <div className="mt-1 space-y-1 font-mono text-gray-600 dark:text-gray-400">
            <div>DBPC/2025/0001 (Abel Tesfaye) · Student@123</div>
            <div>DBPC/2025/0003 (Yonas Bekele) · Student@123</div>
          </div>
        </div>
      </div>
    </div>
  );
}

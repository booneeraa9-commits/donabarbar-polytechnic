/**
 * Student — Change Password
 * Lets the student change their portal password.
 * (Mock mode is informational since passwords aren't real.)
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyRound, Eye, EyeOff, Check, AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useMyStudentProfile } from '@/hooks/useStudentPortal';

const schema = z.object({
  current: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min 8 characters').regex(/[A-Z]/, 'Must contain an uppercase letter').regex(/[0-9]/, 'Must contain a number'),
  confirm: z.string(),
}).refine((d) => d.newPassword === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

type FormData = z.infer<typeof schema>;

export default function StudentChangePasswordPage() {
  const { data: student } = useMyStudentProfile();
  const [show, setShow] = useState({ cur: false, n: false, c: false });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { current: '', newPassword: '', confirm: '' },
  });

  const onSubmit = (data: FormData) => {
    // In real mode, this would call /auth/change-password
    // In mock mode, we just simulate success
    if (data.current !== 'Student@123') {
      toast.error('Current password is incorrect (mock: try "Student@123")');
      return;
    }
    toast.success('✅ Password changed! (mock — not actually persisted)');
    reset();
  };

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <KeyRound className="h-6 w-6 text-primary-600" />
          Change Password
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {student ? `Update the password for ${student.studentIdNumber}` : 'Update your portal password'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div>
          <label className="form-label">Current password</label>
          <div className="relative">
            <input
              type={show.cur ? 'text' : 'password'}
              {...register('current')}
              className="form-input pr-10"
            />
            <button type="button" onClick={() => setShow((s) => ({ ...s, cur: !s.cur }))} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400">
              {show.cur ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.current && <p className="form-error">{errors.current.message}</p>}
        </div>

        <div>
          <label className="form-label">New password</label>
          <div className="relative">
            <input
              type={show.n ? 'text' : 'password'}
              {...register('newPassword')}
              className="form-input pr-10"
            />
            <button type="button" onClick={() => setShow((s) => ({ ...s, n: !s.n }))} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400">
              {show.n ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.newPassword && <p className="form-error">{errors.newPassword.message}</p>}
          <p className="text-xs text-gray-500 mt-1">Min 8 chars, 1 uppercase, 1 number</p>
        </div>

        <div>
          <label className="form-label">Confirm new password</label>
          <div className="relative">
            <input
              type={show.c ? 'text' : 'password'}
              {...register('confirm')}
              className="form-input pr-10"
            />
            <button type="button" onClick={() => setShow((s) => ({ ...s, c: !s.c }))} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400">
              {show.c ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirm && <p className="form-error">{errors.confirm.message}</p>}
        </div>

        <div className="rounded-md bg-primary-50 dark:bg-primary-500/10 border border-primary-200 dark:border-primary-500/30 p-3 flex gap-2 text-xs text-primary-900 dark:text-primary-200">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <div>
            In mock mode, the default password is <code className="px-1 py-0.5 rounded bg-white dark:bg-gray-800 font-mono">Student@123</code>.
            Changes aren't actually persisted in mock mode.
          </div>
        </div>

        <button type="submit" className="btn-primary w-full">
          <Check className="h-4 w-4" /> Update password
        </button>
      </form>
    </div>
  );
}

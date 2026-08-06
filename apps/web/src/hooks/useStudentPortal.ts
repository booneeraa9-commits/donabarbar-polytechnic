/**
 * Student portal hooks.
 * Used by the student self-service pages (login, dashboard, my-results, etc.)
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import type { ApiResponse } from '@dbpcms/shared';

export interface StudentProfile {
  id: string;
  studentIdNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  gender: string;
  birthDate: string;
  age?: number;
  nationalId?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  photoUrl?: string | null;
  qrCodeUrl?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  program?: { id: string; code: string; name: string; departmentName?: string } | null;
  status: string;
  admissionDate: string;
  currentRegistration?: { academicYearName?: string; level: number; section?: string; rollNumber?: string } | null;
}

function unwrap<T>(res: ApiResponse<T>): T {
  if (!res.success) throw new Error('Request failed');
  return res.data;
}

export function useStudentLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { studentIdNumber: string; password: string }) => {
      const res = await apiClient.post<ApiResponse<{ user: any; student: StudentProfile; tokens: { accessToken: string; refreshToken: string } }>>(
        '/student-portal/login',
        input,
      );
      return unwrap(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student-portal'] });
    },
  });
}

export function useMyStudentProfile() {
  return useQuery({
    queryKey: ['student-portal', 'me'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<StudentProfile>>('/student-portal/me');
      return unwrap(res.data);
    },
  });
}

export function useMyStudentResults() {
  return useQuery({
    queryKey: ['student-portal', 'results'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<any[]>>('/student-portal/results');
      return unwrap(res.data);
    },
  });
}

export function useMyStudentCourses() {
  return useQuery({
    queryKey: ['student-portal', 'courses'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ registration: any; courses: any[] }>>('/student-portal/courses');
      return unwrap(res.data);
    },
  });
}

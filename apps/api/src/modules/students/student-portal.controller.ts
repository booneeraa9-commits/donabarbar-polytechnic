/**
 * Student Portal Controller
 *
 * Endpoints for the student self-service portal:
 *   POST /api/v1/student-portal/login      — student logs in with student ID + password
 *   GET  /api/v1/student-portal/me         — current student's full profile
 *   GET  /api/v1/student-portal/results    — only PUBLISHED results for this student
 *   GET  /api/v1/student-portal/transcript — full academic record
 *   GET  /api/v1/student-portal/courses    — courses the student is registered for this semester
 *
 * All endpoints (except login) require auth + the 'student' role.
 */

import { Request, Response } from 'express';
import { prisma } from '../../infra/database/client';
import { sendSuccess } from '../../common/utils/response';
import { UnauthorizedError, NotFoundError, ForbiddenError } from '../../common/errors/AppError';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { verifyPassword } from '../../common/utils/password';
import crypto from 'crypto';
import { signAccessToken, signRefreshToken } from '../../common/utils/tokens';
import { getCurrentUser } from '../../common/decorators/current-user.decorator';
import { resultsService } from '../results/results.service';

/**
 * Student login.
 *   POST /api/v1/student-portal/login
 *   { studentIdNumber: "DBPC/2025/0001", password: "..." }
 *
 * The student has a User account (linked via Student.userId). We find the
 * student by their studentIdNumber, then verify the password on their User
 * record. On success, issue normal JWT tokens + return the student profile.
 */
export const studentLogin = asyncHandler(async (req: Request, res: Response) => {
  const { studentIdNumber, password } = req.body || {};
  if (!studentIdNumber || !password) {
    throw new UnauthorizedError('Student ID and password are required');
  }

  // Find the student
  const student = await prisma.student.findFirst({
    where: { studentIdNumber: String(studentIdNumber).toUpperCase() },
    include: { user: true, program: { include: { department: true } } },
  });
  if (!student) throw new UnauthorizedError('Invalid student ID or password');
  if (!student.user) throw new UnauthorizedError('No login account linked to this student. Please contact the registrar.');
  if (student.user.status !== 'ACTIVE') throw new UnauthorizedError('Account is not active');

  // Verify password
  const valid = await verifyPassword(password, student.user.passwordHash);
  if (!valid) {
    // Increment failed login count (best-effort)
    await prisma.user.update({
      where: { id: student.user.id },
      data: { failedLoginCount: { increment: 1 } },
    }).catch(() => {});
    throw new UnauthorizedError('Invalid student ID or password');
  }

  // Reset failed login count + update last login
  await prisma.user.update({
    where: { id: student.user.id },
    data: {
      failedLoginCount: 0,
      lastLoginAt: new Date(),
      lastLoginIp: req.ip ?? null,
    },
  });

  // Issue tokens
  const accessToken = signAccessToken({
    sub: student.user.id,
    email: student.user.email,
    roles: ['student'],
  });
  const refreshToken = signRefreshToken({ sub: student.user.id, jti: crypto.randomUUID() });

  sendSuccess(res, {
    user: {
      id: student.user.id,
      email: student.user.email,
      firstName: student.firstName,
      lastName: student.lastName,
      roles: ['student'],
      permissions: ['result:view_own'],
    },
    student: serializeStudent(student),
    tokens: { accessToken, refreshToken },
  });
});

/**
 * Get the current student's own profile.
 */
export const getMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const caller = getCurrentUser(req);
  if (!caller) throw new UnauthorizedError();
  if (!caller.roles.includes('student')) throw new ForbiddenError('Student access only');

  const student = await prisma.student.findFirst({
    where: { userId: caller.id },
    include: {
      program: { include: { department: true } },
      registrations: {
        include: { academicYear: true },
        orderBy: { registeredAt: 'desc' },
      },
    },
  });
  if (!student) throw new NotFoundError('Student profile not found');

  sendSuccess(res, serializeStudent(student));
});

/**
 * Get the current student's published results.
 */
export const getMyResults = asyncHandler(async (req: Request, res: Response) => {
  const caller = getCurrentUser(req);
  if (!caller) throw new UnauthorizedError();
  if (!caller.roles.includes('student')) throw new ForbiddenError('Student access only');

  const student = await prisma.student.findFirst({ where: { userId: caller.id } });
  if (!student) throw new NotFoundError('Student profile not found');

  const results = await resultsService.listForStudent(student.id);
  sendSuccess(res, results);
});

/**
 * Get the current student's full transcript.
 */
export const getMyTranscript = asyncHandler(async (req: Request, res: Response) => {
  const caller = getCurrentUser(req);
  if (!caller) throw new UnauthorizedError();
  if (!caller.roles.includes('student')) throw new ForbiddenError('Student access only');

  const student = await prisma.student.findFirst({ where: { userId: caller.id } });
  if (!student) throw new NotFoundError('Student profile not found');

  const transcript = await resultsService.getTranscript(student.id);
  sendSuccess(res, transcript);
});

/**
 * Get the current student's registered courses for the current semester.
 */
export const getMyCourses = asyncHandler(async (req: Request, res: Response) => {
  const caller = getCurrentUser(req);
  if (!caller) throw new UnauthorizedError();
  if (!caller.roles.includes('student')) throw new ForbiddenError('Student access only');

  const student = await prisma.student.findFirst({
    where: { userId: caller.id },
    include: {
      registrations: {
        where: { isActive: true },
        include: {
          academicYear: { include: { semesters: true } },
        },
        orderBy: { registeredAt: 'desc' },
        take: 1,
      },
    },
  });
  if (!student) throw new NotFoundError('Student profile not found');

  const currentReg = student.registrations[0];
  if (!currentReg) {
    return sendSuccess(res, { registration: null, courses: [] });
  }

  // Get courses for the student's program at their level
  const courses = await prisma.course.findMany({
    where: {
      programId: student.programId,
      level: currentReg.level,
      deletedAt: null,
      isActive: true,
    },
    include: { department: true },
    orderBy: { code: 'asc' },
  });

  return sendSuccess(res, {
    registration: {
      academicYear: currentReg.academicYear,
      level: currentReg.level,
      section: currentReg.section,
      rollNumber: currentReg.rollNumber,
    },
    courses,
  });
});

/**
 * Get the current student's ID card data.
 */
export const getMyIdCard = asyncHandler(async (req: Request, res: Response) => {
  const caller = getCurrentUser(req);
  if (!caller) throw new UnauthorizedError();
  if (!caller.roles.includes('student')) throw new ForbiddenError('Student access only');

  const student = await prisma.student.findFirst({
    where: { userId: caller.id },
    include: { program: { include: { department: true } } },
  });
  if (!student) throw new NotFoundError('Student profile not found');

  sendSuccess(res, serializeStudent(student));
});

function serializeStudent(s: any) {
  return {
    id: s.id,
    studentIdNumber: s.studentIdNumber,
    firstName: s.firstName,
    middleName: s.middleName,
    lastName: s.lastName,
    gender: s.gender,
    birthDate: s.birthDate,
    age: s.age ?? null,
    nationalId: s.nationalId,
    phone: s.phone,
    email: s.email,
    address: s.address,
    photoUrl: s.photoUrl,
    qrCodeUrl: s.qrCodeUrl,
    guardianName: s.guardianName,
    guardianPhone: s.guardianPhone,
    emergencyContactName: s.emergencyContactName,
    emergencyContactPhone: s.emergencyContactPhone,
    previousSchool: s.previousSchool,
    program: s.program ? {
      id: s.program.id,
      code: s.program.code,
      name: s.program.name,
      departmentName: s.program.department?.name,
    } : null,
    status: s.status,
    admissionDate: s.admissionDate,
  };
}

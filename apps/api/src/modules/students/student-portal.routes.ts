/**
 * Student Portal Routes
 *
 *   POST /api/v1/student-portal/login       — public (login)
 *   GET  /api/v1/student-portal/me          — current student
 *   GET  /api/v1/student-portal/results     — my published results
 *   GET  /api/v1/student-portal/transcript  — my full transcript
 *   GET  /api/v1/student-portal/courses     — my courses this semester
 *   GET  /api/v1/student-portal/id-card     — my ID card
 */

import { Router } from 'express';
import * as ctrl from './student-portal.controller';
import { requireAuth } from '../../common/guards/auth.guard';

const router = Router();

// Public — student login
router.post('/login', ctrl.studentLogin);

// All other endpoints need auth
router.use(requireAuth);
router.get('/me', ctrl.getMyProfile);
router.get('/results', ctrl.getMyResults);
router.get('/transcript', ctrl.getMyTranscript);
router.get('/courses', ctrl.getMyCourses);
router.get('/id-card', ctrl.getMyIdCard);

export default router;

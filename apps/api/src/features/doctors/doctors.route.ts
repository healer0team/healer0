import { Hono } from 'hono';
import { requireAuth, requireActiveAccount } from '../../infra/middleware/auth';
import { requireProfile, requireVerifiedDoctor } from '../../infra/middleware/profile';
import { requireRole } from '../../infra/middleware/role';
import { 
  getOverviewHandler, getProfileHandler, updateProfileHandler, 
  updateSettingsHandler, addQualificationHandler, getReviewsHandler,
  getDoctorDirectoryHandler, getPublicDoctorProfileHandler, listSpecializationsHandler,
  getVerificationStatusHandler, submitVerificationHandler, getVerificationFileHandler,
  listAdminVerificationsHandler, approveVerificationHandler, rejectVerificationHandler,
} from './doctors.controller';

const doctorsRouter = new Hono();

// All doctor routes require an active authenticated session
doctorsRouter.use('*', requireAuth, requireActiveAccount);

// 1. Directory Routes (accessible to all authenticated users including patients)
doctorsRouter.get('/directory', getDoctorDirectoryHandler);
doctorsRouter.get('/specializations', listSpecializationsHandler);

// 2. Doctor Verification Routes (accessible to unverified doctors to submit/view their own status)
doctorsRouter.get('/verification', requireProfile('doctor'), getVerificationStatusHandler);
doctorsRouter.post('/verification', requireProfile('doctor'), submitVerificationHandler);
doctorsRouter.get('/verification/files/:verificationId/:docType', getVerificationFileHandler);

// 3. Super Admin Verification Management Routes
const adminVerificationRouter = new Hono();
adminVerificationRouter.use('*', requireRole('super_admin'));
adminVerificationRouter.get('/verifications', listAdminVerificationsHandler);
adminVerificationRouter.patch('/verifications/:id/approve', approveVerificationHandler);
adminVerificationRouter.patch('/verifications/:id/reject', rejectVerificationHandler);
doctorsRouter.route('/admin', adminVerificationRouter);

// Public doctor profile by ID (placed after /verification and /admin so static segments match first)
doctorsRouter.get('/:id/public', getPublicDoctorProfileHandler);

// 4. Doctor Self-Management Routes (strictly requires a verified doctor profile)
const doctorSelfRouter = new Hono();
doctorSelfRouter.use('*', requireProfile('doctor'), requireVerifiedDoctor());

doctorSelfRouter.get('/overview', getOverviewHandler);
doctorSelfRouter.get('/profile', getProfileHandler);
doctorSelfRouter.put('/profile', updateProfileHandler);
doctorSelfRouter.put('/settings', updateSettingsHandler);
doctorSelfRouter.post('/qualifications', addQualificationHandler);
doctorSelfRouter.get('/reviews', getReviewsHandler);

doctorsRouter.route('/', doctorSelfRouter);

export { doctorsRouter };

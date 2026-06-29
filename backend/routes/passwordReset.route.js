import express from 'express';
import { requestPasswordReset, verifyPasswordResetOTP, resetPassword } from '../controller/passwordReset.controller.js';

const router = express.Router();

// Request reset OTP
router.post('/request', requestPasswordReset);

// Verify reset OTP
router.post('/verify', verifyPasswordResetOTP);

// Reset password
router.post('/reset', resetPassword);

export default router;

import express from "express";
import {
    generateAndSendEmailOTP,
    verifyEmailOTP,
    resendEmailOTP,
    toggleEmailOTP,
    getEmailOTPStatus
} from "../controller/emailOTP.controller.js";
import secureRoute from "../middleware/secureRoute.js";

const router = express.Router();

// Generate and send OTP via email (no auth required as user isn't logged in yet)
router.post("/generate", generateAndSendEmailOTP);

// Verify email OTP (no auth required as user isn't logged in yet)
router.post("/verify", verifyEmailOTP);

// Resend email OTP (no auth required as user isn't logged in yet)
router.post("/resend", resendEmailOTP);

// Toggle email OTP on/off (requires authentication)
router.post("/toggle", secureRoute, toggleEmailOTP);

// Get email OTP status (requires authentication)
router.get("/status", secureRoute, getEmailOTPStatus);

export default router;

import express from "express";
import {
    setupTOTP,
    verifyAndEnableTOTP,
    verifyTOTP,
    disableTOTP,
    getTOTPStatus,
    regenerateBackupCodes
} from "../controller/totp.controller.js";
import secureRoute from "../middleware/secureRoute.js";

const router = express.Router();

// Setup TOTP - generate secret and QR code
router.post("/setup", secureRoute, setupTOTP);

// Verify TOTP token and enable 2FA
router.post("/verify-enable", secureRoute, verifyAndEnableTOTP);

// Verify TOTP during login (no auth required as user isn't logged in yet)
router.post("/verify", verifyTOTP);

// Disable TOTP
router.post("/disable", secureRoute, disableTOTP);

// Get TOTP status
router.get("/status", secureRoute, getTOTPStatus);

// Regenerate backup codes
router.post("/regenerate-backup-codes", secureRoute, regenerateBackupCodes);

export default router;

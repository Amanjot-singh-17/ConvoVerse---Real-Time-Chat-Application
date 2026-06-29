import User from '../models/user.model.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { sendOTPEmail } from '../utils/emailService.js';

// Helper to mask email
const maskEmail = (email) => email.replace(/(.{2})(.*)(@.*)/, '$1***$3');

// POST /api/password-reset/request
export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // Do not reveal existence; respond success
      return res.status(200).json({ message: 'If an account exists, an OTP has been sent' });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.passwordResetOTP = otp;
    user.passwordResetOTPExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Reuse OTP email sender (subject is generic). Could customize later.
    const emailResult = await sendOTPEmail(user.email, otp, user.name || 'User');
    if (!emailResult.success) {
      return res.status(500).json({ message: 'Failed to send reset OTP email' });
    }

    return res.status(200).json({
      message: 'If an account exists, an OTP has been sent',
      email: maskEmail(user.email),
      expiresIn: 600,
    });
  } catch (error) {
    console.error('Error requesting password reset:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/password-reset/verify
export const verifyPasswordResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.passwordResetOTP || !user.passwordResetOTPExpiry) {
      return res.status(400).json({ message: 'No OTP found. Please request a new one.' });
    }

    if (new Date() > user.passwordResetOTPExpiry) {
      user.passwordResetOTP = null;
      user.passwordResetOTPExpiry = null;
      await user.save();
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    if (String(user.passwordResetOTP) !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Mark verified window for password update
    user.passwordResetOTP = null;
    user.passwordResetOTPExpiry = null;
    user.passwordResetVerifiedUntil = new Date(Date.now() + 10 * 60 * 1000); // 10-min window to reset password
    await user.save();

    return res.status(200).json({ message: 'OTP verified. You can now reset your password.' });
  } catch (error) {
    console.error('Error verifying password reset OTP:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/password-reset/reset
export const resetPassword = async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Email, password and confirm password are required' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.passwordResetVerifiedUntil || new Date() > user.passwordResetVerifiedUntil) {
      return res.status(400).json({ message: 'Reset session expired. Please verify OTP again.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.confirmpassword = hashedPassword; // keep schema consistency
    user.passwordResetVerifiedUntil = null;
    await user.save();

    return res.status(200).json({ message: 'Password reset successful. You can now login.' });
  } catch (error) {
    console.error('Error resetting password:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

import User from '../models/user.model.js';
import { sendOTPEmail } from '../utils/emailService.js';
import crypto from 'crypto';

// Generate and send email OTP for signup verification (no email OTP enabled check)
export const generateSignupEmailOTP = async (req, res) => {
    try {
        console.log('generateSignupEmailOTP called with:', { body: req.body });
        const { userId } = req.body;

        if (!userId) {
            console.error('No userId provided in request');
            return res.status(400).json({ message: 'User ID is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            console.error(`User not found with ID: ${userId}`);
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate a fresh random 6-digit OTP for signup
        const otp = String(crypto.randomInt(100000, 1000000));

        // Set OTP and expiry in database
        user.emailOTP = otp;
        user.emailOTPExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
        await user.save();

        // Send OTP via email
        const emailResult = await sendOTPEmail(user.email, otp, user.name);
        
        if (!emailResult.success) {
            return res.status(500).json({ 
                message: 'Failed to send OTP email',
                error: emailResult.error 
            });
        }

        res.status(200).json({
            message: 'Please verify your email to complete registration. OTP sent to your email.',
            userId: user._id,
            requiresEmailOTP: true,
            email: user.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'), // Mask email
            expiresIn: 300 // 5 minutes in seconds
        });
    } catch (error) {
        console.error('Error in generateSignupEmailOTP:', {
            error: error.message,
            stack: error.stack,
            userId: req.body.userId
        });
        res.status(500).json({ 
            message: 'An unexpected error occurred',
            ...(process.env.NODE_ENV === 'development' && { error: error.message })
        });
    }
};

// Generate and send email OTP using TOTP mechanism
export const generateAndSendEmailOTP = async (req, res) => {
    try {
        const { userId } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.emailOTPEnabled) {
            return res.status(400).json({ message: 'Email OTP is disabled for this user' });
        }

        // Generate a fresh random 6-digit OTP for login
        const otp = String(crypto.randomInt(100000, 1000000));

        // Set OTP and expiry in database
        user.emailOTP = otp;
        user.emailOTPExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
        await user.save();

        // Send OTP via email
        const emailResult = await sendOTPEmail(user.email, otp, user.name);
        
        if (!emailResult.success) {
            return res.status(500).json({ 
                message: 'Failed to send OTP email',
                error: emailResult.error 
            });
        }

        res.status(200).json({
            message: 'OTP sent successfully to your email',
            email: user.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'), // Mask email
            expiresIn: 300 // 5 minutes in seconds
        });
    } catch (error) {
        console.error('Error generating email OTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Verify email OTP
export const verifyEmailOTP = async (req, res) => {
    try {
        const { userId, otp } = req.body;

        if (!otp) {
            return res.status(400).json({ message: 'OTP is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if OTP exists and hasn't expired
        if (!user.emailOTP || !user.emailOTPExpiry) {
            return res.status(400).json({ message: 'No OTP found. Please request a new one.' });
        }

        if (new Date() > user.emailOTPExpiry) {
            // Clear expired OTP
            user.emailOTP = null;
            user.emailOTPExpiry = null;
            await user.save();
            return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
        }

        // Verify OTP by direct match
        if (user.emailOTP !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Clear OTP after successful verification
        user.emailOTP = null;
        user.emailOTPExpiry = null;
        await user.save();

        res.status(200).json({
            message: 'OTP verified successfully',
            verified: true
        });
    } catch (error) {
        console.error('Error verifying email OTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Resend email OTP
export const resendEmailOTP = async (req, res) => {
    try {
        const { userId } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user can request new OTP (rate limiting)
        if (user.emailOTPExpiry && new Date() < new Date(user.emailOTPExpiry.getTime() - 4 * 60 * 1000)) {
            const remainingTime = Math.ceil((user.emailOTPExpiry.getTime() - 4 * 60 * 1000 - Date.now()) / 1000);
            return res.status(429).json({ 
                message: `Please wait ${remainingTime} seconds before requesting a new OTP` 
            });
        }

        // Generate new OTP
        return generateAndSendEmailOTP(req, res);
    } catch (error) {
        console.error('Error resending email OTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Enable/Disable email OTP
export const toggleEmailOTP = async (req, res) => {
    try {
        const userId = req.user._id;
        const { enabled, password } = req.body;

        if (typeof enabled !== 'boolean') {
            return res.status(400).json({ message: 'Enabled status is required' });
        }

        if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify password
        const bcrypt = await import('bcryptjs');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        // Update email OTP status
        user.emailOTPEnabled = enabled;
        
        // Clear any existing OTP if disabling
        if (!enabled) {
            user.emailOTP = null;
            user.emailOTPExpiry = null;
        }
        
        await user.save();

        res.status(200).json({
            message: `Email OTP ${enabled ? 'enabled' : 'disabled'} successfully`,
            emailOTPEnabled: user.emailOTPEnabled
        });
    } catch (error) {
        console.error('Error toggling email OTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get email OTP status
export const getEmailOTPStatus = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('emailOTPEnabled');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            emailOTPEnabled: user.emailOTPEnabled || false
        });
    } catch (error) {
        console.error('Error getting email OTP status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Clean expired OTPs (utility function)
export const cleanExpiredOTPs = async () => {
    try {
        const result = await User.updateMany(
            { emailOTPExpiry: { $lt: new Date() } },
            { 
                $unset: { 
                    emailOTP: 1, 
                    emailOTPExpiry: 1 
                } 
            }
        );
        console.log(`Cleaned ${result.modifiedCount} expired OTPs`);
    } catch (error) {
        console.error('Error cleaning expired OTPs:', error);
    }
};

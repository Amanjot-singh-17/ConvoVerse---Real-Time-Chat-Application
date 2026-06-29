import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import User from '../models/user.model.js';
import crypto from 'crypto';

// Generate TOTP secret and QR code for user
export const setupTOTP = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate secret
        const secret = speakeasy.generateSecret({
            name: `ConvoVerse (${user.email})`,
            issuer: 'ConvoVerse',
            length: 32,
        });

        // Save secret to user (but don't enable TOTP yet)
        user.totpSecret = secret.base32;
        await user.save();

        // Generate QR code
        const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

        res.status(200).json({
            message: 'TOTP setup initiated',
            secret: secret.base32,
            qrCode: qrCodeUrl,
            manualEntryKey: secret.base32,
        });
    } catch (error) {
        console.error('Error setting up TOTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Verify TOTP token and enable 2FA
export const verifyAndEnableTOTP = async (req, res) => {
    try {
        const userId = req.user._id;
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ message: 'TOTP token is required' });
        }

        const user = await User.findById(userId);
        if (!user || !user.totpSecret) {
            return res.status(400).json({ message: 'TOTP not set up' });
        }

        // Verify the token
        const verified = speakeasy.totp.verify({
            secret: user.totpSecret,
            encoding: 'base32',
            token: token,
            window: 2, // Allow 2 time steps before/after current time
        });

        if (!verified) {
            return res.status(400).json({ message: 'Invalid TOTP token' });
        }

        // Generate backup codes
        const backupCodes = [];
        for (let i = 0; i < 10; i++) {
            backupCodes.push({
                code: crypto.randomBytes(4).toString('hex').toUpperCase(),
                used: false,
            });
        }

        // Enable TOTP and save backup codes
        user.totpEnabled = true;
        user.backupCodes.splice(0, user.backupCodes.length, ...backupCodes);
        await user.save();

        res.status(200).json({
            message: 'TOTP enabled successfully',
            backupCodes: backupCodes.map(bc => bc.code),
        });
    } catch (error) {
        console.error('Error verifying TOTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Verify TOTP token during login
export const verifyTOTP = async (req, res) => {
    try {
        const { userId, token, isBackupCode } = req.body;

        if (!token) {
            return res.status(400).json({ message: 'Token is required' });
        }

        const user = await User.findById(userId);
        if (!user || !user.totpEnabled) {
            return res.status(400).json({ message: 'TOTP not enabled' });
        }

        let verified = false;

        if (isBackupCode) {
            // Check backup codes
            const backupCode = user.backupCodes.find(
                bc => bc.code === token.toUpperCase() && !bc.used
            );
            
            if (backupCode) {
                backupCode.used = true;
                await user.save();
                verified = true;
            }
        } else {
            // Verify TOTP token
            verified = speakeasy.totp.verify({
                secret: user.totpSecret,
                encoding: 'base32',
                token: token,
                window: 2,
            });
        }

        if (!verified) {
            return res.status(400).json({ message: 'Invalid token' });
        }

        res.status(200).json({
            message: 'TOTP verification successful',
            verified: true,
        });
    } catch (error) {
        console.error('Error verifying TOTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Disable TOTP
export const disableTOTP = async (req, res) => {
    try {
        const userId = req.user._id;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ message: 'Password is required to disable TOTP' });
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

        // Disable TOTP
        user.totpEnabled = false;
        user.totpSecret = null;
        user.backupCodes.splice(0, user.backupCodes.length);
        await user.save();

        res.status(200).json({ message: 'TOTP disabled successfully' });
    } catch (error) {
        console.error('Error disabling TOTP:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get TOTP status
export const getTOTPStatus = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('totpEnabled');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            totpEnabled: user.totpEnabled || false,
        });
    } catch (error) {
        console.error('Error getting TOTP status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Regenerate backup codes
export const regenerateBackupCodes = async (req, res) => {
    try {
        const userId = req.user._id;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }

        const user = await User.findById(userId);
        if (!user || !user.totpEnabled) {
            return res.status(400).json({ message: 'TOTP not enabled' });
        }

        // Verify password
        const bcrypt = await import('bcryptjs');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        // Generate new backup codes
        const backupCodes = [];
        for (let i = 0; i < 10; i++) {
            backupCodes.push({
                code: crypto.randomBytes(4).toString('hex').toUpperCase(),
                used: false,
            });
        }

        user.backupCodes.splice(0, user.backupCodes.length, ...backupCodes);
        await user.save();

        res.status(200).json({
            message: 'Backup codes regenerated successfully',
            backupCodes: backupCodes.map(bc => bc.code),
        });
    } catch (error) {
        console.error('Error regenerating backup codes:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

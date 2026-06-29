// @ts-nocheck
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

/**
 * Secure Route Middleware
 * Verifies JWT token and attaches user to request object
 */
const secureRoute = async (req, res, next) => {
    try {
        // 1. Get token from cookies or Authorization header
        let token = req.cookies?.jwt;
        
        // If token not in cookies, check Authorization header
        if (!token && req.headers?.authorization) {
            const authHeader = req.headers.authorization;
            if (authHeader.startsWith('Bearer ')) {
                token = authHeader.split(' ')[1];
            }
        }

        // 2. Check if token exists
        if (!token) {
            console.warn('No authentication token provided', {
                path: req.path,
                method: req.method,
                hasAuthHeader: !!req.headers?.authorization,
                hasCookie: !!req.cookies?.jwt
            });
            return res.status(401).json({
                success: false,
                message: 'Not authorized. Please log in.',
                code: 'NO_AUTH_TOKEN'
            });
        }

        // 3. Verify token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_TOKEN);
        } catch (verifyError) {
            if (verifyError.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Session expired. Please log in again.',
                    code: 'TOKEN_EXPIRED'
                });
            }
            console.warn('Invalid token:', verifyError.message);
            return res.status(403).json({
                success: false,
                message: 'Invalid or malformed token',
                code: 'INVALID_TOKEN'
            });
        }

        // 4. Check if user still exists
        const user = await User.findById(decoded.userId).select('-password -__v');
        if (!user) {
            // Clear the invalid token cookie if it exists
            res.clearCookie('jwt', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict'
            });
            
            return res.status(404).json({
                success: false,
                message: 'User no longer exists',
                code: 'USER_NOT_FOUND'
            });
        }

        // 5. Check if user account is active
        if (user.status === 'suspended' || user.status === 'deleted') {
            return res.status(403).json({
                success: false,
                message: 'Account is not active',
                code: 'ACCOUNT_INACTIVE'
            });
        }

        // 6. Attach user to request object
        req.user = user;
        next();

    } catch (error) {
        console.error('Secure Route Error:', {
            error: error.message,
            stack: error.stack,
            path: req.originalUrl,
            method: req.method
        });

        res.status(500).json({
            success: false,
            message: 'Authentication failed',
            ...(process.env.NODE_ENV === 'development' && { 
                error: error.message,
                stack: error.stack 
            })
        });
    }
};

export default secureRoute;


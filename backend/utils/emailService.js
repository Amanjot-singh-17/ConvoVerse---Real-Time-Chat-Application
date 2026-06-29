import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter for sending emails
const createTransporter = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.error('Missing SMTP configuration. Please check your .env file.');
        throw new Error('Email service configuration is incomplete');
    }

    console.log('Creating SMTP transporter with host:', process.env.SMTP_HOST);
    
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT, 10),
        secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
        tls: {
            // Do not fail on invalid certs
            rejectUnauthorized: false
        },
        debug: true, // Enable debug logging
        logger: true // Log to console
    });
};

// Send OTP email
export const sendOTPEmail = async (email, otp, userName) => {
    console.log(`Attempting to send OTP to ${email}`);
    if (!email || !otp) {
        console.error('Missing email or OTP');
        return { success: false, error: 'Missing email or OTP' };
    }
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: {
                name: 'ConvoVerse',
                address: process.env.SMTP_USER
            },
            to: email,
            subject: 'ConvoVerse - Your Login Verification Code',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>ConvoVerse OTP</title>
                    <style>
                        body {
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                            line-height: 1.6;
                            color: #333;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border-radius: 10px;
                            overflow: hidden;
                            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px 20px;
                            text-align: center;
                        }
                        .header h1 {
                            margin: 0;
                            font-size: 28px;
                            font-weight: bold;
                        }
                        .content {
                            padding: 40px 30px;
                            text-align: center;
                        }
                        .otp-container {
                            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                            color: white;
                            padding: 20px;
                            border-radius: 10px;
                            margin: 30px 0;
                            display: inline-block;
                        }
                        .otp-code {
                            font-size: 36px;
                            font-weight: bold;
                            letter-spacing: 8px;
                            margin: 0;
                            font-family: 'Courier New', monospace;
                        }
                        .otp-label {
                            font-size: 14px;
                            margin-bottom: 10px;
                            opacity: 0.9;
                        }
                        .warning {
                            background-color: #fff3cd;
                            border: 1px solid #ffeaa7;
                            color: #856404;
                            padding: 15px;
                            border-radius: 5px;
                            margin: 20px 0;
                        }
                        .footer {
                            background-color: #f8f9fa;
                            padding: 20px;
                            text-align: center;
                            font-size: 12px;
                            color: #6c757d;
                        }
                        .btn {
                            display: inline-block;
                            padding: 12px 30px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            text-decoration: none;
                            border-radius: 25px;
                            margin: 20px 0;
                            font-weight: bold;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>💬 ConvoVerse</h1>
                            <p>Secure Login Verification</p>
                        </div>
                        
                        <div class="content">
                            <h2>Hello ${userName}!</h2>
                            <p>We received a login request for your ConvoVerse account. Please use the verification code below to complete your login:</p>
                            
                            <div class="otp-container">
                                <div class="otp-label">Your Verification Code</div>
                                <div class="otp-code">${otp}</div>
                            </div>
                            
                            <div class="warning">
                                <strong>⚠️ Security Notice:</strong><br>
                                • This code will expire in 5 minutes<br>
                                • Never share this code with anyone<br>
                                • If you didn't request this, please ignore this email
                            </div>
                            
                            <p>If you're having trouble, you can contact our support team.</p>
                        </div>
                        
                        <div class="footer">
                            <p>This is an automated message from ConvoVerse. Please do not reply to this email.</p>
                            <p>&copy; 2024 ConvoVerse. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `
ConvoVerse - Login Verification Code

Hello ${userName}!

We received a login request for your ConvoVerse account. Please use the verification code below to complete your login:

Verification Code: ${otp}

Security Notice:
- This code will expire in 5 minutes
- Never share this code with anyone
- If you didn't request this, please ignore this email

This is an automated message from ConvoVerse.
© 2024 ConvoVerse. All rights reserved.
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Message sent successfully:', info.messageId);
        return { 
            success: true,
            messageId: info.messageId 
        };
    } catch (error) {
        console.error('Error sending email:', {
            message: error.message,
            code: error.code,
            stack: error.stack,
            response: error.response
        });
        return { 
            success: false, 
            error: 'Failed to send email',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        };
    }
};

// Send welcome email with 2FA setup info
export const sendWelcomeEmail = async (email, userName) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: {
                name: 'ConvoVerse',
                address: process.env.SMTP_USER
            },
            to: email,
            subject: 'Welcome to ConvoVerse! 🎉',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Welcome to ConvoVerse</title>
                    <style>
                        body {
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                            line-height: 1.6;
                            color: #333;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border-radius: 10px;
                            overflow: hidden;
                            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px 20px;
                            text-align: center;
                        }
                        .content {
                            padding: 40px 30px;
                        }
                        .feature {
                            background-color: #f8f9fa;
                            padding: 20px;
                            border-radius: 10px;
                            margin: 20px 0;
                            border-left: 4px solid #667eea;
                        }
                        .footer {
                            background-color: #f8f9fa;
                            padding: 20px;
                            text-align: center;
                            font-size: 12px;
                            color: #6c757d;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>💬 Welcome to ConvoVerse!</h1>
                            <p>Your account has been created successfully</p>
                        </div>
                        
                        <div class="content">
                            <h2>Hello ${userName}!</h2>
                            <p>Welcome to ConvoVerse! We're excited to have you join our community.</p>
                            
                            <div class="feature">
                                <h3>🔐 Enhanced Security</h3>
                                <p>Your account is protected with email-based two-factor authentication. You'll receive a verification code via email each time you log in.</p>
                            </div>
                            
                            <div class="feature">
                                <h3>💬 Real-time Chat</h3>
                                <p>Connect with friends and family through our secure, real-time messaging platform.</p>
                            </div>
                            
                            <div class="feature">
                                <h3>🛡️ Privacy First</h3>
                                <p>Your conversations are private and secure. We prioritize your privacy and data protection.</p>
                            </div>
                            
                            <p>If you have any questions or need help getting started, don't hesitate to reach out to our support team.</p>
                            
                            <p>Happy chatting!</p>
                            <p><strong>The ConvoVerse Team</strong></p>
                        </div>
                        
                        <div class="footer">
                            <p>&copy; 2024 ConvoVerse. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('Welcome email sent successfully:', result.messageId);
        return { success: true, messageId: result.messageId };
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return { success: false, error: error.message };
    }
};

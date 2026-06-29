import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthProvider';
import { useNavigate, useLocation } from 'react-router-dom';

export default function TOTPVerification() {
  const [isBackupCode, setIsBackupCode] = useState(false);
  const { setAuthUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  
  // Get userId from location state (passed from login)
  const userId = location.state?.userId;

  // Redirect if no userId
  React.useEffect(() => {
    if (!userId) {
      navigate('/login');
    }
  }, [userId, navigate]);

  const verifyTOTP = async (data) => {
    try {
      // First verify the TOTP
      const verifyRes = await axios.post('/api/totp/verify', {
        userId: userId,
        token: data.token,
        isBackupCode: isBackupCode
      });

      if (verifyRes.data.verified) {
        // Complete the login process
        const loginRes = await axios.post('/api/user/complete-totp-login', {
          userId: userId
        });

        if (loginRes.data) {
          toast.success('Login successful!');
          localStorage.setItem('messenger', JSON.stringify(loginRes.data));
          setAuthUser(loginRes.data);
          navigate('/home');
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Invalid token');
      reset();
    }
  };

  const toggleBackupCode = () => {
    setIsBackupCode(!isBackupCode);
    reset();
  };

  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
      <style>{`
        .login-container {
          background: linear-gradient(180deg, rgba(35, 46, 79, 0.50) 0%, rgba(21, 26, 54, 0.50) 100%);
          box-shadow: 0 20px 60px -15px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          transition: backdrop-filter 220ms ease, -webkit-backdrop-filter 220ms ease, background 220ms ease, box-shadow 220ms ease, border-color 220ms ease;
        }
        .login-container:hover {
          background: linear-gradient(180deg, rgba(35, 46, 79, 0.80) 0%, rgba(21, 26, 54, 0.80) 100%);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border-color: rgba(255, 255, 255, 0.22);
          box-shadow: 0 26px 70px -18px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }
      `}</style>
      <div className="relative z-10 w-full max-w-md mx-auto py-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="login-container text-white rounded-2xl overflow-hidden ring-1 ring-white/10"
      >
        <div className="p-1 bg-gradient-to-r from-[#8a2be2] to-[#00bfff]">
          <div className="bg-[#0f0c29] rounded-t-xl p-8">
        {/* Logo / Heading */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#8a2be2] to-[#00bfff]">
            🔐 Two-Factor Authentication
          </h1>
          <p className="mt-2 text-sm text-gray-300">
            {isBackupCode ? 'Enter a backup code' : 'Enter the code from your authenticator app'}
          </p>
        </div>

        <form onSubmit={handleSubmit(verifyTOTP)} className="space-y-6">
          <div>
            <label className="text-sm text-gray-300">
              {isBackupCode ? 'Backup Code' : '6-Digit Code'}
            </label>
            <input
              type="text"
              placeholder={isBackupCode ? 'XXXXXXXX' : '123456'}
              maxLength={isBackupCode ? 8 : 6}
              {...register("token", { 
                required: true,
                pattern: isBackupCode ? /^[A-Z0-9]{8}$/ : /^\d{6}$/,
                minLength: isBackupCode ? 8 : 6,
                maxLength: isBackupCode ? 8 : 6
              })}
              className="w-full mt-1 px-4 py-3 rounded-xl bg-[#1a1740] border border-[#2a2649] placeholder-gray-400 text-white focus:ring-2 focus:ring-[#8a2be2] focus:border-transparent outline-none text-center text-lg font-mono uppercase"
              autoFocus
            />
            {errors.token && (
              <p className="text-red-500 text-sm mt-1">
                {isBackupCode 
                  ? 'Please enter a valid 8-character backup code' 
                  : 'Please enter a valid 6-digit code'
                }
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8a2be2] to-[#00bfff] hover:from-[#9a3bf0] hover:to-[#00c8ff] hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
          >
            Verify & Login
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={toggleBackupCode}
              className="text-sm text-[#8a2be2] hover:text-[#00bfff] underline"
            >
              {isBackupCode 
                ? 'Use authenticator app instead' 
                : 'Use backup code instead'
              }
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm text-gray-400 hover:text-gray-300 underline"
            >
              Back to login
            </button>
          </div>
        </form>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-[#0f172a]/40 rounded-lg border border-white/10">
          <p className="text-xs text-blue-300">
            <strong>Need help?</strong><br />
            • Open your authenticator app (Google Authenticator, Authy, etc.)<br />
            • Find the ConvoVerse entry<br />
            • Enter the 6-digit code shown<br />
            • If you lost access, use a backup code instead
          </p>
        </div>
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}


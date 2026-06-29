import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function TOTPSetup() {
  const [step, setStep] = useState(1); // 1: Setup, 2: Verify
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const setupTOTP = async () => {
    try {
      const res = await axios.post('/api/totp/setup');
      setQrCode(res.data.qrCode);
      setSecret(res.data.secret);
      setStep(2);
      toast.success('TOTP setup initiated. Scan the QR code with your authenticator app.');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to setup TOTP');
    }
  };

  const verifyAndEnable = async (data) => {
    try {
      const res = await axios.post('/api/totp/verify-enable', {
        token: data.token
      });
      setBackupCodes(res.data.backupCodes);
      setStep(3);
      toast.success('TOTP enabled successfully!');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Invalid TOTP token');
    }
  };

  const downloadBackupCodes = () => {
    const content = `ConvoVerse Backup Codes\n\nSave these backup codes in a safe place. Each code can only be used once.\n\n${backupCodes.join('\n')}\n\nGenerated on: ${new Date().toLocaleString()}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'convoverse-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-green-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 text-white animate-rotateShadow"
      >
        {/* Logo / Heading */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-teal-500">
            🔐 TOTP Setup
          </h1>
          <p className="mt-2 text-sm text-gray-300">Enable Two-Factor Authentication</p>
        </div>

        {/* Step 1: Initial Setup */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <p className="text-gray-300 mb-4">
                Two-Factor Authentication adds an extra layer of security to your account.
              </p>
              <p className="text-sm text-gray-400 mb-6">
                You'll need an authenticator app like Google Authenticator or Authy.
              </p>
            </div>
            
            <button
              onClick={setupTOTP}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
            >
              Setup TOTP
            </button>

            <Link
              to="/home"
              className="block w-full py-2 text-center rounded-xl border border-gray-500 hover:bg-white/10 transition-colors duration-200"
            >
              Skip for now
            </Link>
          </motion.div>
        )}

        {/* Step 2: QR Code and Verification */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <p className="text-gray-300 mb-4">
                Scan this QR code with your authenticator app:
              </p>
              
              {qrCode && (
                <div className="bg-white p-4 rounded-xl mb-4 inline-block">
                  <img src={qrCode} alt="TOTP QR Code" className="w-48 h-48" />
                </div>
              )}
              
              <div className="bg-gray-800 p-3 rounded-lg mb-4">
                <p className="text-xs text-gray-400 mb-1">Manual entry key:</p>
                <p className="text-sm font-mono break-all">{secret}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(verifyAndEnable)} className="space-y-4">
              <div>
                <label className="text-sm text-gray-300">Enter 6-digit code from your app</label>
                <input
                  type="text"
                  placeholder="123456"
                  maxLength="6"
                  {...register("token", { 
                    required: true, 
                    pattern: /^\d{6}$/,
                    minLength: 6,
                    maxLength: 6 
                  })}
                  className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-green-400 outline-none text-center text-lg font-mono"
                />
                {errors.token && (
                  <p className="text-red-500 text-sm mt-1">
                    Please enter a valid 6-digit code
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
              >
                Verify & Enable TOTP
              </button>
            </form>
          </motion.div>
        )}

        {/* Step 3: Backup Codes */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="text-green-400 text-4xl mb-2">✅</div>
              <h2 className="text-xl font-semibold mb-2">TOTP Enabled!</h2>
              <p className="text-gray-300 mb-4">
                Save these backup codes in a safe place. Each can only be used once.
              </p>
            </div>

            <div className="bg-gray-800 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                {backupCodes.map((code, index) => (
                  <div key={index} className="bg-gray-700 p-2 rounded text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={downloadBackupCodes}
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors duration-200 font-semibold"
              >
                Download Backup Codes
              </button>
              
              <Link
                to="/home"
                className="block w-full py-2 text-center rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
              >
                Continue to App
              </Link>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

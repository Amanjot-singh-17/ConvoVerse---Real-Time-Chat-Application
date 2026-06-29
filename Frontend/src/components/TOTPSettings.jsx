import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function TOTPSettings() {
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDisableForm, setShowDisableForm] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [backupCodes, setBackupCodes] = useState([]);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    checkTOTPStatus();
  }, []);

  const checkTOTPStatus = async () => {
    try {
      const res = await axios.get('/api/totp/status');
      setTotpEnabled(res.data.totpEnabled);
    } catch (error) {
      console.error(error);
      toast.error('Failed to check TOTP status');
    } finally {
      setLoading(false);
    }
  };

  const disableTOTP = async (data) => {
    try {
      await axios.post('/api/totp/disable', {
        password: data.password
      });
      setTotpEnabled(false);
      setShowDisableForm(false);
      toast.success('TOTP disabled successfully');
      reset();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to disable TOTP');
    }
  };

  const regenerateBackupCodes = async (data) => {
    try {
      const res = await axios.post('/api/totp/regenerate-backup-codes', {
        password: data.password
      });
      setBackupCodes(res.data.backupCodes);
      setShowBackupCodes(true);
      toast.success('Backup codes regenerated successfully');
      reset();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to regenerate backup codes');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 text-white">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          🔐 Two-Factor Authentication
        </h2>
        <p className="text-gray-300 mt-2">
          Manage your account's two-factor authentication settings
        </p>
      </div>

      <div className="space-y-6">
        {/* Current Status */}
        <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Status</h3>
              <p className="text-sm text-gray-400">
                Two-factor authentication is currently {totpEnabled ? 'enabled' : 'disabled'}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              totpEnabled 
                ? 'bg-green-900/50 text-green-300 border border-green-500/30' 
                : 'bg-red-900/50 text-red-300 border border-red-500/30'
            }`}>
              {totpEnabled ? 'Enabled' : 'Disabled'}
            </div>
          </div>
        </div>

        {/* Enable TOTP */}
        {!totpEnabled && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30"
          >
            <h3 className="font-semibold mb-2">Enable Two-Factor Authentication</h3>
            <p className="text-sm text-gray-300 mb-4">
              Add an extra layer of security to your account by enabling 2FA.
            </p>
            <a
              href="/totp-setup"
              className="inline-block px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:scale-105 transition-transform duration-200 font-medium"
            >
              Enable TOTP
            </a>
          </motion.div>
        )}

        {/* Disable TOTP */}
        {totpEnabled && (
          <div className="space-y-4">
            <div className="p-4 bg-yellow-900/20 rounded-lg border border-yellow-500/30">
              <h3 className="font-semibold mb-2">Disable Two-Factor Authentication</h3>
              <p className="text-sm text-gray-300 mb-4">
                This will remove the extra security layer from your account.
              </p>
              
              {!showDisableForm ? (
                <button
                  onClick={() => setShowDisableForm(true)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 font-medium"
                >
                  Disable TOTP
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onSubmit={handleSubmit(disableTOTP)}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-sm text-gray-300">Enter your password to confirm</label>
                    <input
                      type="password"
                      placeholder="Your password"
                      {...register("password", { required: true })}
                      className="w-full mt-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-red-400 outline-none"
                    />
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">Password is required</p>
                    )}
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 font-medium"
                    >
                      Confirm Disable
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDisableForm(false);
                        reset();
                      }}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors duration-200 font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Regenerate Backup Codes */}
            <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-500/30">
              <h3 className="font-semibold mb-2">Backup Codes</h3>
              <p className="text-sm text-gray-300 mb-4">
                Generate new backup codes in case you lose access to your authenticator app.
              </p>
              
              <form onSubmit={handleSubmit(regenerateBackupCodes)} className="space-y-3">
                <div>
                  <label className="text-sm text-gray-300">Enter your password</label>
                  <input
                    type="password"
                    placeholder="Your password"
                    {...register("password", { required: true })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">Password is required</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:scale-105 transition-transform duration-200 font-medium"
                >
                  Regenerate Backup Codes
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Show Backup Codes */}
        {showBackupCodes && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-900/20 rounded-lg border border-green-500/30"
          >
            <h3 className="font-semibold mb-2">Your New Backup Codes</h3>
            <p className="text-sm text-gray-300 mb-4">
              Save these codes in a safe place. Each code can only be used once.
            </p>
            
            <div className="bg-gray-800 p-4 rounded-lg mb-4">
              <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                {backupCodes.map((code, index) => (
                  <div key={index} className="bg-gray-700 p-2 rounded text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={downloadBackupCodes}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200 font-medium"
              >
                Download Codes
              </button>
              <button
                onClick={() => setShowBackupCodes(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors duration-200 font-medium"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

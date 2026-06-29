import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthProvider';

export default function EmailOTPSettings() {
  const [loading, setLoading] = useState(false);
  const [emailOTPStatus, setEmailOTPStatus] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [actionType, setActionType] = useState(''); // 'enable' or 'disable'
  const { authUser } = useAuth();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    fetchEmailOTPStatus();
  }, []);

  const fetchEmailOTPStatus = async () => {
    try {
      const res = await axios.get('/api/email-otp/status');
      setEmailOTPStatus(res.data.emailOTPEnabled);
    } catch (error) {
      console.error('Error fetching email OTP status:', error);
      toast.error('Failed to fetch email OTP status');
    }
  };

  const handleToggleEmailOTP = (action) => {
    setActionType(action);
    setShowPasswordModal(true);
  };

  const confirmAction = async (data) => {
    try {
      setLoading(true);
      
      const res = await axios.post('/api/email-otp/toggle', {
        password: data.password,
        enable: actionType === 'enable'
      });

      if (res.data.success) {
        setEmailOTPStatus(actionType === 'enable');
        toast.success(
          actionType === 'enable' 
            ? 'Email OTP enabled successfully!' 
            : 'Email OTP disabled successfully!'
        );
        setShowPasswordModal(false);
        reset();
      }
    } catch (error) {
      console.error('Error toggling email OTP:', error);
      toast.error(error?.response?.data?.message || 'Failed to update email OTP settings');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowPasswordModal(false);
    setActionType('');
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-indigo-900 p-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 text-white"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500">
              📧 Email OTP Settings
            </h1>
            <p className="mt-2 text-gray-300">
              Manage your email-based two-factor authentication
            </p>
          </div>

          {/* Current Status */}
          <div className="mb-8 p-6 bg-gray-800/50 rounded-xl border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Email OTP Status</h3>
                <p className="text-sm text-gray-300 mt-1">
                  {emailOTPStatus 
                    ? 'Email OTP is currently enabled for your account' 
                    : 'Email OTP is currently disabled for your account'
                  }
                </p>
              </div>
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                emailOTPStatus 
                  ? 'bg-green-900/50 text-green-300 border border-green-500/50' 
                  : 'bg-red-900/50 text-red-300 border border-red-500/50'
              }`}>
                {emailOTPStatus ? 'Enabled' : 'Disabled'}
              </div>
            </div>
          </div>

          {/* Email Information */}
          <div className="mb-8 p-6 bg-blue-900/20 rounded-xl border border-blue-500/20">
            <h3 className="text-lg font-semibold text-blue-300 mb-3">📧 Your Email</h3>
            <p className="text-white font-mono">{authUser?.user?.email}</p>
            <p className="text-sm text-blue-300 mt-2">
              OTP codes will be sent to this email address when enabled
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            {!emailOTPStatus ? (
              <button
                onClick={() => handleToggleEmailOTP('enable')}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
              >
                🔒 Enable Email OTP
              </button>
            ) : (
              <button
                onClick={() => handleToggleEmailOTP('disable')}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
              >
                🔓 Disable Email OTP
              </button>
            )}
          </div>

          {/* Information */}
          <div className="mt-8 space-y-4">
            <div className="p-4 bg-yellow-900/20 rounded-lg border border-yellow-500/20">
              <h4 className="text-yellow-300 font-semibold mb-2">ℹ️ How Email OTP Works</h4>
              <ul className="text-sm text-yellow-200 space-y-1">
                <li>• When enabled, you'll receive a 6-digit code via email during login</li>
                <li>• Codes expire after 5 minutes for security</li>
                <li>• You can request a new code if needed</li>
                <li>• This adds an extra layer of security to your account</li>
              </ul>
            </div>

            <div className="p-4 bg-red-900/20 rounded-lg border border-red-500/20">
              <h4 className="text-red-300 font-semibold mb-2">⚠️ Important Notes</h4>
              <ul className="text-sm text-red-200 space-y-1">
                <li>• Make sure you have access to your email account</li>
                <li>• Check spam/junk folders if you don't receive codes</li>
                <li>• Password confirmation is required to enable/disable this feature</li>
                <li>• Contact support if you lose access to your email</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Password Confirmation Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/20 text-white max-w-md w-full"
          >
            <h3 className="text-xl font-bold mb-4 text-center">
              {actionType === 'enable' ? '🔒 Enable Email OTP' : '🔓 Disable Email OTP'}
            </h3>
            
            <p className="text-sm text-gray-300 mb-6 text-center">
              Please enter your password to confirm this action
            </p>

            <form onSubmit={handleSubmit(confirmAction)} className="space-y-4">
              <div>
                <label className="text-sm text-gray-300">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  {...register("password", { required: true, minLength: 6 })}
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-indigo-400 outline-none"
                  autoFocus
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">
                    Password is required (min 6 characters)
                  </p>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 rounded-xl bg-gray-600 hover:bg-gray-500 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${
                    actionType === 'enable'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                      : 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    'Confirm'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

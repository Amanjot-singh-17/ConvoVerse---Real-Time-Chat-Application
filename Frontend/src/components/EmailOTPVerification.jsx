import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthProvider';
import { useNavigate, useLocation } from 'react-router-dom';

// Dynamic greeting based on time
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: 'Good Morning', emoji: '🌅' };
  if (hour < 18) return { text: 'Good Afternoon', emoji: '☀️' };
  return { text: 'Good Evening', emoji: '🌙' };
};

// Time-based background gradient
const getTimeBasedGradient = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'from-purple-900 via-pink-800 to-orange-700';
  if (hour >= 12 && hour < 18) return 'from-blue-900 via-purple-800 to-indigo-700';
  return 'from-gray-900 via-purple-900 to-violet-800';
};

export default function EmailOTPVerification() {
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [greeting, setGreeting] = useState(getGreeting());
  const cardRef = useRef(null);
  
  const { setAuthUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  
  const userId = location.state?.userId;

  // 3D Card tilt effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), { stiffness: 100, damping: 15 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), { stiffness: 100, damping: 15 });

  const handleMouseMove = (e) => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const percentX = (e.clientX - centerX) / (rect.width / 2);
      const percentY = (e.clientY - centerY) / (rect.height / 2);
      mouseX.set(percentX);
      mouseY.set(percentY);
    }
    setMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting(getGreeting());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const particles = Array.from({ length: 45 }).map((_, i) => {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = 5 + col * 13;
    const y = 8 + row * 16;
    const size = 2 + ((i * 3) % 4);
    const delay = (i % 10) * 0.6;
    const duration = 12 + (i % 6) * 3;
    return { x, y, size, delay, duration };
  });

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }
    sendOTP();
  }, [userId, navigate]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const sendOTP = async () => {
    try {
      setResendLoading(true);
      const res = await axios.post('/api/email-otp/generate', {
        userId: userId
      });
      
      toast.success(res.data.message);
      setCountdown(60);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setResendLoading(false);
    }
  };

  const verifyOTP = async (data) => {
    try {
      setLoading(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      
      const verifyRes = await axios.post('/api/email-otp/verify', {
        userId: userId,
        otp: data.otp
      });

      if (verifyRes.data.verified) {
        const loginRes = await axios.post('/api/user/complete-email-otp-login', {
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
      toast.error(error?.response?.data?.message || 'Invalid OTP');
      reset();
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (countdown > 0) return;
    
    try {
      setResendLoading(true);
      const res = await axios.post('/api/email-otp/resend', {
        userId: userId
      });
      
      toast.success('OTP resent successfully!');
      setCountdown(60);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br ${getTimeBasedGradient()} text-white overflow-hidden relative transition-colors duration-[3000ms]`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient mesh background */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(123,47,247,0.4), transparent 50%),
                       radial-gradient(circle at ${100 - mousePosition.x/10}% ${100 - mousePosition.y/10}%, rgba(0,198,255,0.3), transparent 50%),
                       linear-gradient(135deg, rgba(59,130,246,0.2), rgba(123,47,247,0.2))`
        }}
      />

      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.size}px`, height: `${p.size}px` }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      {/* Main content container */}
      <div className="relative min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
          {/* Left side - Info */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="hidden md:block"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-2xl font-bold">
                C
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                ConvoVerse
              </span>
            </div>

            <h1 className="text-5xl font-bold mb-4">
              {greeting.text}
              <motion.span
                className="inline-block ml-3"
                animate={{
                  rotate: [0, 14, -8, 14, -4, 10, 0],
                  scale: [1, 1.2, 1.2, 1.2, 1.2, 1.2, 1]
                }}
                transition={{
                  duration: 2.5,
                  ease: 'easeInOut',
                  times: [0, 0.2, 0.4, 0.6, 0.8, 0.9, 1],
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              >
                {greeting.emoji}
              </motion.span>
            </h1>

            <p className="text-xl text-gray-300 mb-8">
              We've sent a verification code to your email. Please enter it below to complete your registration.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span>Secure Verification</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span>Email Confirmation</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span>Quick Access</span>
              </div>
            </div>
          </motion.div>

          {/* Right side - OTP Form with 3D tilt */}
          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
              transformPerspective: 1000
            }}
            className="relative"
          >
            {/* Animated border */}
            <motion.div
              className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur opacity-75"
              animate={{
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />

            <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-white/10">
              <div className="mb-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">Verify Your Email</h2>
                <p className="text-gray-400 text-sm">Enter the 6-digit code we sent to your email</p>
              </div>

              <form onSubmit={handleSubmit(verifyOTP)} className="space-y-6">
                <div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    {...register("otp", { 
                      required: true,
                      pattern: {
                        value: /^\d{6}$/,
                        message: "OTP must be 6 digits"
                      }
                    })}
                    className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all text-center text-3xl tracking-[0.5em] font-bold"
                    autoComplete="off"
                  />
                  {errors.otp && (
                    <p className="text-sm text-rose-400 mt-2 text-center">
                      {errors.otp.message || "Please enter a valid 6-digit code"}
                    </p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full py-3.5 rounded-xl font-semibold text-white overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-purple-600 via-cyan-600 to-blue-600"
                    animate={{
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'linear'
                    }}
                    style={{ backgroundSize: '200% 100%' }}
                  />
                  <span className="relative z-10 flex items-center justify-center">
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Verifying...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Verify Email
                      </>
                    )}
                  </span>
                </motion.button>

                {/* Confetti effect */}
                {showConfetti && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {[...Array(30)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 rounded-full"
                        style={{
                          background: ['#7B2FF7', '#00C6FF', '#3B82F6', '#EC4899', '#F59E0B'][i % 5],
                          left: `${50 + (Math.random() - 0.5) * 20}%`,
                          top: '50%'
                        }}
                        initial={{ opacity: 1, scale: 0 }}
                        animate={{
                          opacity: [1, 1, 0],
                          scale: [0, 1, 0.5],
                          x: (Math.random() - 0.5) * 400,
                          y: (Math.random() - 0.5) * 400,
                          rotate: Math.random() * 360
                        }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                      />
                    ))}
                  </div>
                )}

                <div className="text-center">
                  <p className="text-sm text-gray-400 mb-2">Didn't receive the code?</p>
                  {countdown > 0 ? (
                    <p className="text-sm text-cyan-400 font-medium">
                      Resend available in {countdown}s
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={resendOTP}
                      disabled={resendLoading}
                      className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50"
                    >
                      {resendLoading ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Sending...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Resend Code
                        </span>
                      )}
                    </button>
                  )}
                </div>

                <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="text-sm text-gray-400">
                      <p className="font-medium text-gray-300 mb-1">Check your inbox</p>
                      <p>The verification code was sent to your email. It may take a few minutes to arrive.</p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

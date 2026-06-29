import React, { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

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

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [greeting, setGreeting] = useState(getGreeting());
  const cardRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    watch
  } = useForm();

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

  const submitEmail = async (data) => {
    try {
      setLoading(true);
      const normalized = (data.email || "").trim().toLowerCase();
      setEmail(normalized);
      const res = await axios.post("/api/password-reset/request", { email: normalized });
      if (res.status === 200) {
        toast.success("If an account exists, an OTP has been sent.");
        setStep(2);
      }
    } catch (err) {
      console.error(err);
      toast("If an account exists, an OTP has been sent.");
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const submitOTP = async (data) => {
    try {
      setLoading(true);
      const res = await axios.post("/api/password-reset/verify", { email, otp: data.otp });
      if (res.status === 200) {
        toast.success("OTP verified. You can reset your password now.");
        setStep(3);
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const submitNewPassword = async (data) => {
    try {
      setLoading(true);
      const payload = {
        email,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };
      const res = await axios.post("/api/password-reset/reset", payload);
      if (res.status === 200) {
        toast.success("Password reset successful. Please login.");
        navigate("/login");
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
  };

  const getStepTitle = () => {
    if (step === 1) return "Reset Password";
    if (step === 2) return "Verify OTP";
    return "New Password";
  };

  const getStepSubtitle = () => {
    if (step === 1) return "Enter your email to receive a reset code";
    if (step === 2) return "Enter the 6-digit code sent to your email";
    return "Create a new secure password";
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
              Don't worry! It happens. Enter your email and we'll send you a code to reset your password.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span>Quick & Secure Process</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span>Email Verification</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span>Secure Password Reset</span>
              </div>
            </div>
          </motion.div>

          {/* Right side - Form with 3D tilt */}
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
              {/* Progress indicator */}
              <div className="flex items-center justify-center mb-6">
                {[1, 2, 3].map((s) => (
                  <React.Fragment key={s}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      step >= s ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white' : 'bg-gray-700 text-gray-400'
                    }`}>
                      {s}
                    </div>
                    {s < 3 && (
                      <div className={`w-12 h-1 mx-2 rounded transition-all ${
                        step > s ? 'bg-gradient-to-r from-purple-600 to-cyan-600' : 'bg-gray-700'
                      }`} />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold mb-2">{getStepTitle()}</h2>
                <p className="text-gray-400 text-sm">{getStepSubtitle()}</p>
              </div>

              {/* Step 1: Email */}
              {step === 1 && (
                <form onSubmit={handleSubmit(submitEmail)} className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">Email Address</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...register("email", { required: true })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    />
                    {errors.email && <p className="text-sm text-rose-400 mt-1">Email is required</p>}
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
                    <span className="relative z-10">{loading ? "Sending..." : "Send Reset Code"}</span>
                  </motion.button>

                  <p className="text-center text-sm text-gray-400">
                    Remember your password?{' '}
                    <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
                      Sign in
                    </Link>
                  </p>
                </form>
              )}

              {/* Step 2: OTP */}
              {step === 2 && (
                <form onSubmit={handleSubmit(submitOTP)} className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">
                      Enter code sent to <span className="text-cyan-400">{email}</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      {...register("otp", { required: true, minLength: 6, maxLength: 6 })}
                      className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all text-center text-2xl tracking-widest font-bold"
                    />
                    {errors.otp && <p className="text-sm text-rose-400 mt-1">Valid 6-digit code required</p>}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-1/3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                    >
                      Back
                    </button>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="relative w-2/3 py-3 rounded-xl font-semibold text-white overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-600" />
                      <span className="relative z-10">{loading ? "Verifying..." : "Verify Code"}</span>
                    </motion.button>
                  </div>
                </form>
              )}

              {/* Step 3: New Password */}
              {step === 3 && (
                <form onSubmit={handleSubmit(submitNewPassword)} className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...register("password", { required: true, minLength: 6 })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    />
                    {errors.password && <p className="text-sm text-rose-400 mt-1">Password must be at least 6 characters</p>}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      {...register("confirmPassword", {
                        required: true,
                        validate: (v) => v === getValues("password") || "Passwords do not match",
                      })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    />
                    {errors.confirmPassword && (
                      <p className="text-sm text-rose-400 mt-1">{errors.confirmPassword.message || "Confirm password required"}</p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-1/3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                    >
                      Back
                    </button>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="relative w-2/3 py-3 rounded-xl font-semibold text-white overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-600" />
                      <span className="relative z-10">{loading ? "Resetting..." : "Reset Password"}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

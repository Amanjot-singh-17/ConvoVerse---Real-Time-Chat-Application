import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

// Dynamic greeting based on time
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: 'Good Morning', emoji: '🌅', color: 'from-amber-400 to-orange-500' };
  if (hour < 18) return { text: 'Good Afternoon', emoji: '☀️', color: 'from-yellow-400 to-amber-500' };
  return { text: 'Good Evening', emoji: '🌙', color: 'from-indigo-400 to-purple-500' };
};

// Time-based background gradient
const getTimeBasedGradient = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'from-purple-900 via-pink-800 to-orange-700';
  if (hour >= 12 && hour < 18) return 'from-blue-900 via-purple-800 to-indigo-700';
  return 'from-gray-900 via-purple-900 to-violet-800';
};

export default function Signup() {
  const { setAuthUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const [nameValue, setNameValue] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = useState('');
  const [selectedGender, setSelectedGender] = useState('male');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [greeting, setGreeting] = useState(getGreeting());
  const cardRef = useRef(null);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  // 3D Card tilt effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), { stiffness: 100, damping: 15 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), { stiffness: 100, damping: 15 });

  // Handle mouse move for 3D tilt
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

  // Update greeting periodically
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

  // Set gender value when it changes
  useEffect(() => {
    setValue("gender", selectedGender);
  }, [selectedGender, setValue]);

  const password = watch("password", "");

  const onSubmit = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    try {
      const res = await axios.post("/api/user/signup", {
        name: (data.name || "").trim(),
        email: (data.email || "").trim().toLowerCase(),
        password: data.password,
        confirmpassword: data.confirmpassword,
        gender: data.gender || "other",
      });

      if (res.data) {
        if (res.data.requiresEmailOTP) {
          toast.success("Account created! Please verify your email to complete registration.");
          navigate('/email-otp-verify', { state: { userId: res.data.userId } });
        } else {
          toast.success("Signup successful!");
          localStorage.setItem("messenger", JSON.stringify(res.data));
          setAuthUser(res.data);
          navigate("/");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Error: " + (err?.response?.data?.message || "Something went wrong"));
    } finally {
      setIsSubmitting(false);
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
          {/* Left side - Greeting */}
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
              Join thousands of users experiencing seamless communication with our AI‑powered platform.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Secure & Private</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span>End-to-End Encrypted</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span>Lightning Fast</span>
              </div>
            </div>
          </motion.div>

          {/* Right side - Signup Form with 3D tilt */}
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
              <motion.div 
                className="mb-8"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-3xl font-bold mb-2">Create Account</h2>
                <p className="text-gray-400">Join ConvoVerse today</p>
              </motion.div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Name Input with floating label */}
                <motion.div 
                  className="relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <motion.label
                    htmlFor="name"
                    className="absolute left-3 text-sm font-medium text-gray-400 pointer-events-none transition-all duration-300"
                    animate={{
                      y: nameFocused || nameValue ? -24 : 12,
                      scale: nameFocused || nameValue ? 0.85 : 1,
                      color: nameFocused ? 'rgb(34, 211, 238)' : 'rgb(156, 163, 175)'
                    }}
                  >
                    Full Name
                  </motion.label>
                  <motion.input
                    id="name"
                    type="text"
                    {...register("name", { 
                      required: true,
                      onChange: (e) => setNameValue(e.target.value)
                    })}
                    onFocus={() => setNameFocused(true)}
                    onBlur={(e) => {
                      setNameFocused(false);
                      setNameValue(e.target.value);
                    }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    whileFocus={{ scale: 1.01 }}
                  />
                  {errors.name && (
                    <motion.p 
                      className="text-sm text-rose-400 mt-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      Name is required
                    </motion.p>
                  )}
                </motion.div>

                {/* Email Input with floating label */}
                <motion.div 
                  className="relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <motion.label
                    htmlFor="email"
                    className="absolute left-3 text-sm font-medium text-gray-400 pointer-events-none transition-all duration-300"
                    animate={{
                      y: emailFocused || emailValue ? -24 : 12,
                      scale: emailFocused || emailValue ? 0.85 : 1,
                      color: emailFocused ? 'rgb(34, 211, 238)' : 'rgb(156, 163, 175)'
                    }}
                  >
                    Email Address
                  </motion.label>
                  <motion.input
                    id="email"
                    type="email"
                    {...register("email", { 
                      required: true,
                      onChange: (e) => setEmailValue(e.target.value)
                    })}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={(e) => {
                      setEmailFocused(false);
                      setEmailValue(e.target.value);
                    }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    whileFocus={{ scale: 1.01 }}
                  />
                  {errors.email && (
                    <motion.p 
                      className="text-sm text-rose-400 mt-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      Email is required
                    </motion.p>
                  )}
                </motion.div>

                {/* Password Input with floating label */}
                <motion.div 
                  className="relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <motion.label
                    htmlFor="password"
                    className="absolute left-3 text-sm font-medium text-gray-400 pointer-events-none transition-all duration-300"
                    animate={{
                      y: passwordFocused || passwordValue ? -24 : 12,
                      scale: passwordFocused || passwordValue ? 0.85 : 1,
                      color: passwordFocused ? 'rgb(34, 211, 238)' : 'rgb(156, 163, 175)'
                    }}
                  >
                    Password
                  </motion.label>
                  <motion.input
                    id="password"
                    type="password"
                    {...register("password", { 
                      required: true, 
                      minLength: 6,
                      onChange: (e) => setPasswordValue(e.target.value)
                    })}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={(e) => {
                      setPasswordFocused(false);
                      setPasswordValue(e.target.value);
                    }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    whileFocus={{ scale: 1.01 }}
                  />
                  {errors.password && (
                    <motion.p 
                      className="text-sm text-rose-400 mt-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      Password must be at least 6 characters
                    </motion.p>
                  )}
                </motion.div>

                {/* Confirm Password Input with floating label */}
                <motion.div 
                  className="relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <motion.label
                    htmlFor="confirmpassword"
                    className="absolute left-3 text-sm font-medium text-gray-400 pointer-events-none transition-all duration-300"
                    animate={{
                      y: confirmPasswordFocused || confirmPasswordValue ? -24 : 12,
                      scale: confirmPasswordFocused || confirmPasswordValue ? 0.85 : 1,
                      color: confirmPasswordFocused ? 'rgb(34, 211, 238)' : 'rgb(156, 163, 175)'
                    }}
                  >
                    Confirm Password
                  </motion.label>
                  <motion.input
                    id="confirmpassword"
                    type="password"
                    {...register("confirmpassword", {
                      required: true,
                      validate: (value) => value === password || "Passwords do not match",
                      onChange: (e) => setConfirmPasswordValue(e.target.value)
                    })}
                    onFocus={() => setConfirmPasswordFocused(true)}
                    onBlur={(e) => {
                      setConfirmPasswordFocused(false);
                      setConfirmPasswordValue(e.target.value);
                    }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                    whileFocus={{ scale: 1.01 }}
                  />
                  {errors.confirmpassword && (
                    <motion.p 
                      className="text-sm text-rose-400 mt-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      {errors.confirmpassword.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Gender Selection */}
                <motion.div
                  className="space-y-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Select Gender
                  </label>
                  <div className="flex gap-4">
                    {/* Male Option */}
                    <motion.label
                      className={`flex-1 cursor-pointer`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <input
                        type="radio"
                        {...register("gender", { required: true })}
                        value="male"
                        checked={selectedGender === 'male'}
                        onChange={(e) => setSelectedGender(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`px-4 py-3 rounded-xl border-2 transition-all ${
                        selectedGender === 'male'
                          ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-blue-400/50'
                      }`}>
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xl">👨</span>
                          <span className="font-medium">Male</span>
                        </div>
                      </div>
                    </motion.label>

                    {/* Female Option */}
                    <motion.label
                      className={`flex-1 cursor-pointer`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <input
                        type="radio"
                        {...register("gender", { required: true })}
                        value="female"
                        checked={selectedGender === 'female'}
                        onChange={(e) => setSelectedGender(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`px-4 py-3 rounded-xl border-2 transition-all ${
                        selectedGender === 'female'
                          ? 'border-pink-500 bg-pink-500/20 text-pink-400'
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-pink-400/50'
                      }`}>
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xl">👩</span>
                          <span className="font-medium">Female</span>
                        </div>
                      </div>
                    </motion.label>

                    {/* Other Option */}
                    <motion.label
                      className={`flex-1 cursor-pointer`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <input
                        type="radio"
                        {...register("gender", { required: true })}
                        value="other"
                        checked={selectedGender === 'other'}
                        onChange={(e) => setSelectedGender(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`px-4 py-3 rounded-xl border-2 transition-all ${
                        selectedGender === 'other'
                          ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-purple-400/50'
                      }`}>
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xl">⚧️</span>
                          <span className="font-medium">Other</span>
                        </div>
                      </div>
                    </motion.label>
                  </div>
                  {errors.gender && (
                    <motion.p
                      className="text-sm text-rose-400 mt-1"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      Please select a gender
                    </motion.p>
                  )}
                </motion.div>

                {/* Submit Button with gradient animation */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full py-3.5 rounded-xl font-semibold text-white overflow-hidden group"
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
                  <span className="relative z-10">
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Creating Account...
                      </span>
                    ) : 'Create Account'}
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
                </motion.div>

                <motion.p 
                  className="text-center text-sm text-gray-400"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                >
                  Already have an account?{' '}
                  <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
                    Sign in
                  </Link>
                </motion.p>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

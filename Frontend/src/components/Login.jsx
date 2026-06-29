// import React from "react";
// import {useForm} from "react-hook-form";
// import axios from "axios";
// import {useAuth} from "../context/AuthProvider"
// import {Link} from "react-router-dom";


// export default function Login(){
//         const {authUser,setAuthUser}=useAuth();
    
//     const { register, handleSubmit, formState: { errors }, } = useForm();
//     const onSubmit =  async (data) => {
//         const userInfo={
//             email:data.email,
//             password:data.password,
//         };
//       await  axios.post("/api/user/login",userInfo)
//         .then((response)=>{
//             console.log(response.data);
//             if (response.data){
//                 alert("Login successful!");
//             }
//             localStorage.setItem("messenger",JSON.stringify(response.data));
//            setAuthUser(response.data);
//         }).catch((error)=>{
//             console.error(error);
//             if (error.response){
//                 alert("Error:" + error.response.data.message);
//             }
//         });
//     }
//     return (
//         <>
//         <div className=" flex h-screen items-center justify-center">
//                 <form onSubmit={handleSubmit(onSubmit)} className="border border-black px-6 py-3 rounded-md space-y-3 w-97">
//                     <h1 className="text-blue-600 font-bold text-3xl items-center" > ConvoVerse</h1>
//                     <h2 className="text-2xl items-center">Login With your <span className="text-blue-600 font-semibold">Account </span> </h2>

                    

//                     {/* email */}
//                     <label className="input input-bordered flex items-center gap-2">
//                         <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             viewBox="0 0 16 16"
//                             fill="currentColor"
//                             className="h-4 w-4 opacity-70">
//                             <path
//                                 d="M2.5 3A1.5 1.5 0 0 0 1 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0 1 15 5.293V4.5A1.5 1.5 0 0 0 13.5 3h-11Z" />
//                             <path
//                                 d="M15 6.954 8.978 9.86a2.25 2.25 0 0 1-1.956 0L1 6.954V11.5A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5V6.954Z" />
//                         </svg>
//                         <input type="text" className="grow" placeholder="Email" {...register("email", { required: true })}/>
//                     </label>
//                     {errors.email && <span className="text-red-600 text-sm font-semibold">**This field is required**</span>}



//                     {/* password */}
//                     <label className="input input-bordered flex items-center gap-2">
//                         <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             viewBox="0 0 16 16"
//                             fill="currentColor"
//                             className="h-4 w-4 opacity-70">
//                             <path
//                                 fillRule="evenodd"
//                                 d="M14 6a4 4 0 0 1-4.899 3.899l-1.955 1.955a.5.5 0 0 1-.353.146H5v1.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2.293a.5.5 0 0 1 .146-.353l3.955-3.955A4 4 0 1 1 14 6Zm-4-2a.75.75 0 0 0 0 1.5.5.5 0 0 1 .5.5.75.75 0 0 0 1.5 0 2 2 0 0 0-2-2Z"
//                                 clipRule="evenodd" />
//                         </svg>
//                         <input type="password" className="grow" placeholder="password"   {...register("password", { required: true })} />
//                     </label>
//                     {errors.password && <span className="text-red-600 text-sm font-semibold">**This field is required**</span>}

                    
//                     <div className="flex justify-center">
//                         {/* text and button */}

//                         <input type="submit" value="Log IN" className="text-white bg-blue-600 rounded-lg w-full py-2 cursor-pointer"></input>

//                     </div>
//                     <p>Don't have any Account ?<Link to={"/signup"} className="text-blue-600 bold cursor-pointer underline "> Signup</Link></p>


//                 </form>
//             </div>
//         </>
//     )
// }
// import React from "react";
// import { useForm } from "react-hook-form";
// import axios from "axios";
// import { useAuth } from "../context/AuthProvider";
// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";

// export default function Login() {
//   const { setAuthUser } = useAuth();
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm();

//   const onSubmit = async (data) => {
//     try {
//       const res = await axios.post("/api/user/login", {
//         email: data.email,
//         password: data.password,
//       });

//       if (res.data) {
//         alert("Login successful!");
//         localStorage.setItem("messenger", JSON.stringify(res.data));
//         setAuthUser(res.data);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Error: " + (err?.response?.data?.message || "Something went wrong"));
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-pink-900 px-4">
//       <motion.form
//         onSubmit={handleSubmit(onSubmit)}
//         initial={{ opacity: 0, y: 30 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="w-full max-w-md bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 shadow-xl space-y-6 text-white"
//       >
//         {/* Logo / Heading */}
//         <div className="text-center">
//           <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-400 to-fuchsia-500">
//             💬 ConvoVerse
//           </h1>
//           <p className="mt-2 text-sm text-gray-300">Login with your account</p>
//         </div>

//         {/* Email */}
//         <div>
//           <label className="text-sm text-gray-300">Email</label>
//           <input
//             type="email"
//             placeholder="you@example.com"
//             {...register("email", { required: true })}
//             className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-pink-500 outline-none"
//           />
//           {errors.email && <p className="text-red-500 text-sm mt-1">**Email is required**</p>}
//         </div>

//         {/* Password */}
//         <div>
//           <label className="text-sm text-gray-300">Password</label>
//           <input
//             type="password"
//             placeholder="••••••••"
//             {...register("password", { required: true })}
//             className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-pink-500 outline-none"
//           />
//           {errors.password && <p className="text-red-500 text-sm mt-1">**Password is required**</p>}
//         </div>

//         {/* Submit Button */}
//         <button
//           type="submit"
//           className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-600 to-red-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
//         >
//           Log In
//         </button>

//         {/* Signup Link */}
//         <p className="text-center text-sm text-gray-400">
//           Don't have an account?{" "}
//           <Link to="/signup" className="text-pink-400 hover:underline font-medium">
//             Sign up
//           </Link>
//         </p>
//       </motion.form>
//     </div>
//   );
// }

// import React from "react";
// import { useForm } from "react-hook-form";
// import axios from "axios";
// import { useAuth } from "../context/AuthProvider";
// import { Link } from "react-router-dom";
// import { motion } from "framer-motion";

// export default function Login() {
//   const { setAuthUser } = useAuth();
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm();

//   const onSubmit = async (data) => {
//     try {
//       const res = await axios.post("/api/user/login", {
//         email: data.email,
//         password: data.password,
//       });

//       if (res.data) {
//         alert("Login successful!");
//         localStorage.setItem("messenger", JSON.stringify(res.data));
//         setAuthUser(res.data);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Error: " + (err?.response?.data?.message || "Something went wrong"));
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-blue-900 px-4">
//       <motion.form
//         onSubmit={handleSubmit(onSubmit)}
//         initial={{ opacity: 0, y: 30 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="w-full max-w-md bg-white/5 backdrop-blur-lg p-8 rounded-2xl border border-white/10 shadow-xl space-y-6 text-white"
//       >
//         {/* Logo / Heading */}
//         <div className="text-center">
//           <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500">
//             💬 ConvoVerse
//           </h1>
//           <p className="mt-2 text-sm text-gray-300">Login with your account</p>
//         </div>

//         {/* Email */}
//         <div>
//           <label className="text-sm text-gray-300">Email</label>
//           <input
//             type="email"
//             placeholder="you@example.com"
//             {...register("email", { required: true })}
//             className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-sky-400 outline-none"
//           />
//           {errors.email && <p className="text-red-500 text-sm mt-1">**Email is required**</p>}
//         </div>

//         {/* Password */}
//         <div>
//           <label className="text-sm text-gray-300">Password</label>
//           <input
//             type="password"
//             placeholder="••••••••"
//             {...register("password", { required: true })}
//             className="w-full mt-1 px-4 py-2 rounded-xl bg-white/10 border border-white/20 placeholder-gray-400 text-white focus:ring-2 focus:ring-sky-400 outline-none"
//           />
//           {errors.password && <p className="text-red-500 text-sm mt-1">**Password is required**</p>}
//         </div>

//         {/* Submit Button */}
//         <button
//           type="submit"
//           className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:scale-105 transition-transform duration-200 font-semibold shadow-lg"
//         >
//           Log In
//         </button>

//         {/* Signup Link */}
//         <p className="text-center text-sm text-gray-400">
//           Don't have an account?{" "}
//           <Link to="/signup" className="text-sky-400 hover:underline font-medium">
//             Sign up
//           </Link>
//         </p>
//       </motion.form>
//     </div>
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

export default function Login() {
  const { setAuthUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [greeting, setGreeting] = useState(getGreeting());
  const cardRef = useRef(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // 3D Card tilt effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), { stiffness: 100, damping: 15 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), { stiffness: 100, damping: 15 });

  // Handle mouse move for 3D tilt and particle interaction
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
    const x = 5 + col * 13; // 5%, 18%, 31% ...
    const y = 8 + row * 16; // 8%, 24%, 40% ...
    const size = 2 + ((i * 3) % 4); // 2-5px
    const delay = (i % 10) * 0.6;
    const duration = 12 + (i % 6) * 3;
    return { x, y, size, delay, duration };
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    try {
      const res = await axios.post("/api/user/login", {
        email: data.email,
        password: data.password,
      });

      if (res.data) {
        // Check if email OTP verification is required
        if (res.data.requiresEmailOTP) {
          toast.success("Credentials verified. Check your email for verification code.");
          navigate('/email-otp-verify', { state: { userId: res.data.userId } });
        } else {
          // Normal login without email OTP
          toast.success("Login successful!");
          localStorage.setItem("messenger", JSON.stringify(res.data));
          setAuthUser(res.data);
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
      {/* Moving gradient background (Tailwind + custom keyframes) */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] bg-[length:200%_200%] animate-bgFlow" />

      {/* Background dotted grid overlay */}
      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px]" />

      {/* Aurora radial bands */}
      <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-60" style={{
        backgroundImage:
          'radial-gradient(40rem_26rem_at_15%_25%,rgba(123,47,247,0.18),transparent_55%), radial-gradient(36rem_24rem_at_85%_20%,rgba(0,198,255,0.18),transparent_55%), radial-gradient(52rem_38rem_at_50%_120%,rgba(236,72,153,0.12),transparent_55%)'
      }} />

      {/* Floating blurred blobs */}
      <motion.div
        className="pointer-events-none absolute top-16 left-12 w-40 h-40 rounded-full bg-gradient-to-br from-[#8a2be2]/40 to-[#00bfff]/30 blur-2xl"
        animate={{ y: [0, -24, 0], x: [0, 18, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-24 right-20 w-48 h-48 rounded-full bg-gradient-to-br from-[#22d3ee]/35 to-[#3b82f6]/25 blur-2xl"
        animate={{ y: [0, 20, 0], x: [0, -22, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/2 left-1/3 w-32 h-32 rounded-full bg-gradient-to-br from-[#ec4899]/30 to-[#8b5cf6]/20 blur-xl"
        animate={{ y: [0, -18, 0], x: [0, 16, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      />
      {/* Extra moving objects */}
      <motion.div
        className="pointer-events-none absolute top-10 right-1/3 w-24 h-24 rounded-full bg-gradient-to-br from-[#3B82F6]/30 to-[#00C6FF]/20 blur-xl"
        animate={{ y: [0, 14, 0], x: [0, 10, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-10 left-1/4 w-16 h-16 rounded-full bg-gradient-to-br from-[#7B2FF7]/30 to-transparent blur-lg"
        animate={{ y: [0, -12, 0], x: [0, -8, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
      />

      {/* Aurora sweep bands */}
      <motion.div
        className="pointer-events-none absolute -left-1/3 top-1/4 h-1/2 w-2/3 bg-gradient-to-r from-fuchsia-500/15 via-cyan-400/15 to-transparent blur-3xl"
        animate={{ x: ['-20%', '120%'] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="pointer-events-none absolute -right-1/3 bottom-1/4 h-1/2 w-2/3 bg-gradient-to-l from-blue-500/15 via-violet-500/15 to-transparent blur-3xl"
        animate={{ x: ['20%', '-120%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear', delay: 4 }}
      />
      <motion.div
        className="pointer-events-none absolute top-0 left-1/4 h-1/3 w-1/2 bg-gradient-to-b from-purple-500/10 to-transparent blur-2xl"
        animate={{ y: ['-10%', '110%'] }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear', delay: 2 }}
      />

      {/* Modern geometric shapes - Hexagons */}
      <motion.div
        className="pointer-events-none absolute top-20 right-1/4 w-20 h-20"
        style={{
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          border: '2px solid rgba(34, 211, 238, 0.25)',
          background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.05), transparent)'
        }}
        animate={{ rotate: 360, y: [0, -15, 0] }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-32 left-1/3 w-16 h-16"
        style={{
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          border: '1.5px solid rgba(168, 85, 247, 0.2)',
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.05), transparent)'
        }}
        animate={{ rotate: -360, scale: [1, 1.1, 1] }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      />

      {/* Diamond shapes */}
      <motion.div
        className="pointer-events-none absolute top-1/3 left-20 w-12 h-12 rotate-45 border border-pink-400/20"
        style={{ background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.05), transparent)' }}
        animate={{ rotate: [45, 405], y: [0, -20, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-1/4 right-1/3 w-10 h-10 rotate-45 border border-cyan-300/15"
        style={{ background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.05), transparent)' }}
        animate={{ rotate: [45, -315], x: [0, 10, 0] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating lines */}
      <motion.div
        className="pointer-events-none absolute top-1/4 left-1/3 w-24 h-0.5 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"
        animate={{ x: [0, 30, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-1/3 right-1/4 w-20 h-0.5 bg-gradient-to-r from-transparent via-purple-400/30 to-transparent rotate-45"
        animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      {/* Plus/Cross shapes */}
      <motion.div className="pointer-events-none absolute top-1/4 right-1/3">
        <div className="relative w-16 h-16">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-blue-400/20 -translate-y-1/2" />
          <div className="absolute left-1/2 top-0 w-0.5 h-full bg-blue-400/20 -translate-x-1/2" />
        </div>
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>

      {/* Small dot clusters */}
      <motion.div
        className="pointer-events-none absolute bottom-1/4 right-20"
        animate={{ y: [0, -10, 0], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-2 h-2 rounded-full bg-cyan-400/40 absolute" />
        <div className="w-2 h-2 rounded-full bg-cyan-400/30 absolute left-4" />
        <div className="w-2 h-2 rounded-full bg-cyan-400/35 absolute left-2 top-3" />
      </motion.div>

      {/* Pulsing rings (smaller and subtler) */}
      <motion.div
        className="pointer-events-none absolute top-1/2 right-1/4 w-24 h-24 rounded-full border border-violet-400/15"
        animate={{ scale: [1, 1.5, 1], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-1/3 left-1/4 w-20 h-20 rounded-full border border-fuchsia-400/15"
        animate={{ scale: [1, 1.6, 1], opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />

      {/* Diagonal lines / Scanlines */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)'
        }}
        animate={{ backgroundPosition: ['0px 0px', '0px 100px'] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      {/* Wave pattern */}
      <div className="pointer-events-none absolute bottom-0 left-0 w-full h-32 opacity-10">
        <motion.div
          className="absolute bottom-0 left-0 w-[200%] h-full"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,198,255,0.3) 0%, transparent 70%)'
          }}
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Enhanced particle field with varied colors */}
      <div className="pointer-events-none absolute inset-0">
        {particles.map((p, i) => {
          const colors = [
            'bg-cyan-300/40 shadow-[0_0_10px_2px_rgba(34,211,238,0.3)]',
            'bg-purple-300/35 shadow-[0_0_8px_2px_rgba(168,85,247,0.25)]',
            'bg-pink-300/30 shadow-[0_0_8px_2px_rgba(236,72,153,0.2)]',
            'bg-blue-300/35 shadow-[0_0_8px_2px_rgba(59,130,246,0.25)]'
          ];
          const colorClass = colors[i % colors.length];
          return (
            <motion.div
              key={i}
              className={`absolute rounded-full ${colorClass}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
              animate={{ 
                y: [0, -12, 0], 
                x: [0, (i % 2 ? 8 : -8), 0], 
                opacity: [0.3, 0.7, 0.3],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: p.duration, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
            />
          );
        })}
      </div>

      {/* Additional floating orbs with glow */}
      <motion.div
        className="pointer-events-none absolute top-1/4 left-1/4 w-3 h-3 rounded-full bg-cyan-400/60 shadow-[0_0_20px_8px_rgba(34,211,238,0.4)]"
        animate={{ y: [0, -40, 0], x: [0, 20, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-1/3 right-1/3 w-2 h-2 rounded-full bg-purple-400/70 shadow-[0_0_15px_6px_rgba(168,85,247,0.5)]"
        animate={{ y: [0, 30, 0], x: [0, -15, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />
      <motion.div
        className="pointer-events-none absolute top-2/3 left-1/2 w-2.5 h-2.5 rounded-full bg-pink-400/65 shadow-[0_0_18px_7px_rgba(236,72,153,0.45)]"
        animate={{ y: [0, -25, 0], x: [0, 12, 0], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />

      {/* Split layout */}
      <div className="relative z-10 mx-auto w-full h-[100svh] flex flex-col md:flex-row">
        {/* Vertical divider line to separate sections */}
        <div className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-white/40 to-transparent opacity-70" />
        {/* Left hero panel */}
        <div className="relative w-full md:w-1/2 flex flex-col justify-center px-8 md:px-16 py-12">
          {/* Dynamic greeting with sparkle */}
          <motion.div 
            className="mb-6 flex items-center gap-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <motion.span 
              className={`text-lg font-semibold bg-gradient-to-r ${greeting.color} bg-clip-text text-transparent`}
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              {greeting.text}
            </motion.span>
            <motion.span
              className="text-2xl"
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              {greeting.emoji}
            </motion.span>
            <motion.span
              className="text-yellow-300 text-xl"
              animate={{ 
                opacity: [0, 1, 0],
                scale: [0.5, 1.5, 0.5],
                rotate: [0, 180, 360]
              }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
            >
              ✨
            </motion.span>
          </motion.div>

          {/* Logo + brand - with hover pulse */}
          <div className="flex items-center gap-3 mb-8">
            <motion.span
              whileHover={{ scale: 1.07 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] text-white text-xl font-bold shadow-lg"
            >
              C
            </motion.span>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] bg-clip-text text-transparent bg-[length:250%_100%] animate-logoShine">
              ConvoVerse
            </span>
          </div>

          {/* Headline with sequential reveal and shimmer */}
          <motion.h2
            className="font-display text-4xl md:text-5xl font-bold leading-tight mb-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.25 } },
            }}
          >
            <motion.span variants={{ hidden: { y: 16, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>Connect.</motion.span>
            <br />
            <motion.span
              className="text-transparent bg-clip-text bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] bg-[length:200%_100%] animate-shimmer"
              variants={{ hidden: { y: 16, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            >
              Communicate.
            </motion.span>
            <br />
            <motion.span variants={{ hidden: { y: 16, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>Collaborate.</motion.span>
          </motion.h2>

          <p className="text-gray-300 mb-8 text-lg max-w-md">
            Join thousands of users experiencing seamless communication with our AI‑powered platform.
          </p>
        </div>

        {/* Right login card */}
        <div className="relative w-full md:w-1/2 flex items-center justify-center p-8 md:p-12">
          <div className="relative w-full max-w-md">
            {/* Side glows behind the card (left red, right cyan) */}
            <div className="pointer-events-none absolute -left-10 top-1/3 w-28 h-28 rounded-full bg-red-500/35 blur-2xl -z-10" />
            <div className="pointer-events-none absolute -right-10 bottom-1/3 w-28 h-28 rounded-full bg-cyan-400/35 blur-2xl -z-10" />
            {/* 3D Tilt Login card with animated neon border */}
            <motion.div
              ref={cardRef}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                transformPerspective: 1000
              }}
              onMouseLeave={handleMouseLeave}
              className="relative rounded-[20px] p-[1px] bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] bg-[length:200%_200%] animate-borderGlow overflow-hidden animate-popIn"
            >
              {/* Edge-following animated stroke (placed at wrapper level for exact edge alignment) */}
              <motion.svg
                className="pointer-events-none absolute inset-0"
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
              >
                {/* Segment A */}
                <motion.rect
                  x="1.5" y="1.5" width="997" height="997" rx="80" ry="80"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="10"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="230 3570"
                  animate={{
                    strokeDashoffset: [0, -3800],
                    stroke: ['#22D3EE', '#A855F7', '#EC4899', '#F59E0B', '#10B981', '#22D3EE']
                  }}
                  transition={{ duration: 9.5, ease: 'linear', repeat: Infinity }}
                  style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.75)) drop-shadow(0 0 14px rgba(236,72,153,0.4))' }}
                />
                {/* Segment B (half offset) */}
                <motion.rect
                  x="1.5" y="1.5" width="997" height="997" rx="80" ry="80"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="10"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="230 3570"
                  animate={{
                    strokeDashoffset: [-1900, -5700],
                    stroke: ['#10B981', '#22D3EE', '#A855F7', '#EC4899', '#F59E0B', '#10B981']
                  }}
                  transition={{ duration: 9.5, ease: 'linear', repeat: Infinity }}
                  style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.75)) drop-shadow(0 0 14px rgba(168,85,247,0.45))' }}
                />
              </motion.svg>
              <div className="relative rounded-[20px] bg-white/5 backdrop-blur-xl ring-1 ring-white/10 overflow-hidden">
                {/* Top center accent line */}
                <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[2px] h-[6px] w-14 rounded-b-full bg-gradient-to-r from-red-500 to-red-400 shadow-[0_6px_20px_-6px_rgba(239,68,68,0.8)]" />
                <div className="p-6 md:p-8">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="font-display text-2xl font-bold text-white">Welcome Back</h2>
                    <Link to="/signup" className="group relative text-sm font-semibold text-white/90 hover:text-white transition-colors">
                      <span>Create Account</span>
                      <span className="absolute left-0 -bottom-1 h-[2px] w-full scale-x-0 origin-left bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Email */}
                    <motion.div 
                      className="space-y-1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      <label htmlFor="login-email" className="text-sm font-medium text-gray-300">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? "login-email-err" : undefined}
                          placeholder="you@example.com"
                          {...register("email", { required: true })}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0f1229]/80 border border-white/10 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#7B2FF7] focus:border-transparent outline-none transition-all focus:shadow-[0_0_0_3px_rgba(123,47,247,0.15)]"
                        />
                      </div>
                      {errors.email && (
                        <p id="login-email-err" className="text-sm text-rose-400 mt-1 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Email is required
                        </p>
                      )}
                    </motion.div>

                    {/* Password */}
                    <motion.div 
                      className="space-y-1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 }}
                    >
                      <div className="flex items-center justify-between">
                        <label htmlFor="login-password" className="text-sm font-medium text-gray-300">Password</label>
                        <Link to="/forgot-password" className="group relative text-xs font-semibold text-white/90 hover:text-white transition-colors">
                          <span>Forgot password?</span>
                          <span className="absolute left-0 -bottom-1 h-[2px] w-full scale-x-0 origin-left bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] transition-transform duration-300 group-hover:scale-x-100" />
                        </Link>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <input
                          id="login-password"
                          type="password"
                          autoComplete="current-password"
                          aria-invalid={!!errors.password}
                          aria-describedby={errors.password ? "login-pass-err" : undefined}
                          placeholder="••••••••"
                          {...register("password", { required: true })}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0f1229]/80 border border-white/10 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#7B2FF7] focus:border-transparent outline-none transition-all focus:shadow-[0_0_0_3px_rgba(0,198,255,0.15)]"
                        />
                      </div>
                      {errors.password && (
                        <p id="login-pass-err" className="text-sm text-rose-400 mt-1 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Password is required
                        </p>
                      )}
                    </motion.div>

                    {/* Submit */}
                    <motion.div 
                      className="pt-2"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                    >
                      <motion.button
                        whileHover={{ 
                          scale: 1.02,
                          boxShadow: '0 0 30px rgba(123, 47, 247, 0.6), 0 0 60px rgba(0, 198, 255, 0.4)'
                        }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={isSubmitting}
                        className={`relative w-full py-3.5 rounded-xl font-semibold text-white shadow-lg overflow-hidden group ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                      >
                        {/* Animated gradient background */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] bg-[length:200%_100%]"
                          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                        />
                        {/* Ripple effect on hover */}
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          initial={{ scale: 0, opacity: 0.5 }}
                          whileHover={{ scale: 2, opacity: 0 }}
                          transition={{ duration: 0.6 }}
                        />
                        <span className="relative z-10">
                          {isSubmitting ? (
                            <span className="flex items-center justify-center">
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Signing in...
                            </span>
                          ) : "Sign In to Your Account"}
                        </span>
                      </motion.button>

                      {/* Confetti effect on success */}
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

                      <p className="mt-6 text-center text-sm text-white/80">
                        Don't have an account?{' '}
                        <Link to="/signup" className="group relative font-semibold text-white hover:text-white transition-colors">
                          <span>Sign up</span>
                          <span className="absolute left-0 -bottom-1 h-[2px] w-full scale-x-0 origin-left bg-gradient-to-r from-[#7B2FF7] via-[#00C6FF] to-[#3B82F6] transition-transform duration-300 group-hover:scale-x-100" />
                        </Link>
                      </p>
                    </motion.div>
                  </form>
                </div>
                {/* animated border removed per user request */}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}


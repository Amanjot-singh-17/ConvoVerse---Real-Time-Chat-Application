// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";

// const SplashScreen = () => {
//   const navigate = useNavigate();
//   const [showSplash, setShowSplash] = useState(true);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setShowSplash(false);
//       setTimeout(() => navigate("/login"), 800);
//     }, 4000);
//     return () => clearTimeout(timer);
//   }, [navigate]);

//   return (
//     <AnimatePresence>
//       {showSplash && (
//         <motion.div
//           className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-cyan-600"
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           exit={{ opacity: 0, transition: { duration: 0.8 } }}
//         >
//           <motion.img
//             src="/logo.png"
//             alt="App Logo"
//             initial={{ scale: 0.8, rotate: -10 }}
//             animate={{ scale: 1, rotate: 0 }}
//             transition={{ duration: 1, ease: "easeOut" }}
//             className="w-28 md:w-40 rounded-xl border-4 border-cyan-400 animate-glitter shadow-lg"
//           />

//           <p className="mt-6 text-sm md:text-md text-gray-300 tracking-wide">
//             Powered by <span className="text-cyan-400 font-semibold">3A</span>
//           </p>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default SplashScreen;
 import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const SplashScreen = () => {
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
      setTimeout(() => navigate("/login"), 800);
    }, 4000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <AnimatePresence>
      {showSplash && (
        <motion.div
          className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-cyan-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8 } }}
        >
          <motion.div
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="p-6"
          >
            <div className="rounded-full animate-glowShadow border-4 border-cyan-500 p-2">
              <img
                src="/logo2.png"
                alt="App Logo"
                className="w-40 md:w-60 lg:w-64 rounded-full mx-auto drop-shadow-lg"
              />
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-sm md:text-md text-gray-300 mt-4"
          >
            Powered by <span className="text-cyan-300 font-semibold">3A</span>
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;

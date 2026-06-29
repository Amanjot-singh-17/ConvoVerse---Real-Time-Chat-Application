//  import React, { useState } from "react";
// import { IoMdLogOut } from "react-icons/io";
// import axios from "axios";
// import Cookies from "js-cookie";
// import toast from "react-hot-toast";
// import { useNavigate } from "react-router-dom";

// export default function Logout() {
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleLogOut = async () => {
//     setLoading(true);
//     try {
//       await axios.post("/api/user/logout");
//       localStorage.removeItem("messenger");
//       Cookies.remove("jwt");
//       toast.success("Logout successfully");
//       window.location.href = "/signup";
//     } catch (error) {
//       console.log(error);
//       toast.error("Logout failed. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div
//       className="flex flex-col items-center justify-center h-screen 
//       bg-slate-950 text-white w-[12%] min-w-[64px] sm:w-[10%] md:w-[8%] 
//       border-r border-gray-700 transition-all duration-300 
//       hover:bg-gray-900 hover:shadow-[0_0_20px_4px_#00ffff80]"
//     >
//       <button
//         onClick={handleLogOut}
//         className="p-2 group"
//         disabled={loading}
//         aria-label="Logout"
//       >
//         <IoMdLogOut className="text-4xl transition-colors duration-300 group-hover:text-cyan-400 group-hover:scale-110" />
//       </button>
//     </div>
//   );
// }
import React, { useState } from "react";
import { IoMdLogOut } from "react-icons/io";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import MyProfile from "../../components/MyProfile.jsx";

export default function Logout() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogOut = async () => {
    setLoading(true);
    try {
      await axios.post("/api/user/logout");
      localStorage.removeItem("messenger");
      Cookies.remove("jwt");
      toast.success("Logout successfully");
      window.location.href = "/signup";
    } catch (error) {
      console.log(error);
      toast.error("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-between h-screen w-[5%] min-w-[64px] nova-transition fade-in-up relative"
      style={{ 
        background: 'linear-gradient(180deg, #0B0F1C 0%, #0F172A 50%, #1E293B 100%)', 
        borderRight: '1px solid rgba(34, 211, 238, 0.15)',
        boxShadow: '2px 0 20px rgba(34, 211, 238, 0.1)'
      }}
    >
      {/* Decorative gradient line on the right edge */}
      <div className="absolute right-0 top-0 bottom-0 w-[1px]" style={{
        background: 'linear-gradient(180deg, transparent, #22D3EE, transparent)'
      }}></div>

      {/* Top: My Profile trigger */}
      <div className="w-full flex items-center justify-center pt-6">
        <MyProfile />
      </div>

      <div className="flex-1" /> {/* Spacer to push logout to bottom */}

      <button
        onClick={handleLogOut}
        className="mb-8 p-3 group nova-transition rounded-xl relative"
        style={{
          background: 'rgba(34, 211, 238, 0.05)',
          border: '1px solid rgba(34, 211, 238, 0.2)'
        }}
        disabled={loading}
        aria-label="Logout"
      >
        <IoMdLogOut 
          className="text-3xl group-hover:scale-110 nova-transition" 
          style={{ color: '#94A3B8' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#22D3EE';
            e.currentTarget.parentElement.style.background = 'rgba(34, 211, 238, 0.15)';
            e.currentTarget.parentElement.style.boxShadow = '0 0 20px rgba(34, 211, 238, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#94A3B8';
            e.currentTarget.parentElement.style.background = 'rgba(34, 211, 238, 0.05)';
            e.currentTarget.parentElement.style.boxShadow = 'none';
          }}
        />
      </button>
    </div>
  );
}

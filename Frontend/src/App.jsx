// import React from "react"
// import Left from "./home/left/Left"
// import Right from "./home/right/Right"
// import Logout from "./home/left1/Logout"
// import Signup from "./components/Signup"
// import Login from "./components/Login"
// import { Routes, Route,Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthProvider"
// import Loading from "./components/Loading";
// import toast, { Toaster } from 'react-hot-toast';


// function App() {
//   const { authUser, setAuthUser } = useAuth();
//   console.log(authUser);


//   return (
//     <>
  

//       <Routes>
//         <Route path="/" element={
//           authUser ? <div className="flex h-screen">
//             <Logout></Logout>
//             <Left></Left>
//             <Right></Right>
//           </div> : <Navigate to={"/login"}></Navigate>
//         }></Route>
//         <Route path="/login" element={authUser ? <Navigate to={"/"}></Navigate> : <Login></Login>}></Route>
//         <Route path="/signup" element={authUser ? <Navigate to={"/"}></Navigate> : <Signup></Signup>}></Route>
        

//       </Routes>
//       <Toaster/>

//     </>
//   )
// }

// export default App
// import React from "react";
// import Left from "./home/left/Left";
// import Right from "./home/right/Right";
// import Logout from "./home/left1/Logout";
// import Signup from "./components/Signup";
// import Login from "./components/Login";
// import { Routes, Route, Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthProvider";
// import Loading from "./components/Loading";
// import toast, { Toaster } from 'react-hot-toast';

// function App() {
//   const { authUser, setAuthUser } = useAuth();
//   console.log(authUser);

//   return (
//     <>
//       <Routes>
//         <Route
//           path="/"
//           element={
//             authUser ? (
//               <div className="flex h-screen w-full overflow-hidden">
//                 <Logout />
//                 <Left />
//                 <Right />
//               </div>
//             ) : (
//               <Navigate to={"/login"} />
//             )
//           }
//         />
//         <Route
//           path="/login"
//           element={authUser ? <Navigate to={"/"} /> : <Login />}
//         />
//         <Route
//           path="/signup"
//           element={authUser ? <Navigate to={"/"} /> : <Signup />}
//         />
//       </Routes>
//       <Toaster />
//     </>
//   );
// }

// export default App;




import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "./context/AuthProvider";
import Loading from "./components/Loading";
import toast, { Toaster } from 'react-hot-toast';
import SplashScreen from "./components/SplashScreen";
import Left from "./home/left/Left";
import Right from "./home/right/Right";
import Logout from "./home/left1/Logout";
import Signup from "./components/Signup";
import Login from "./components/Login";
import TOTPSetup from "./components/TOTPSetup";
import TOTPVerification from "./components/TOTPVerification";
import TOTPSettings from "./components/TOTPSettings";
import EmailOTPVerification from "./components/EmailOTPVerification";
import EmailOTPSettings from "./components/EmailOTPSettings";
import ForgotPassword from "./components/ForgotPassword";
import PageTransition from "./components/PageTransition";

function App() {
  const { authUser } = useAuth();
  const location = useLocation();
  console.log(authUser);

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        {/* Splash Screen Route (starts the app) */}
        <Route path="/" element={<SplashScreen />} />

        {/* Main application routes */}
        <Route
          path="/home"
          element={authUser ? (
            <div className="flex h-screen w-full overflow-hidden">
              <Logout />
              <Left />
              <Right />
            </div>
          ) : (
            <Navigate to="/login" />
          )}
        />
        
        <Route
          path="/login"
          element={authUser ? <Navigate to="/home" /> : <Login />}
        />
        <Route
          path="/signup"
          element={authUser ? <Navigate to="/home" /> : <Signup />}
        />
        
        {/* TOTP Routes */}
        <Route
          path="/totp-setup"
          element={authUser ? <TOTPSetup /> : <Navigate to="/login" />}
        />
        <Route
          path="/totp-verify"
          element={!authUser ? <TOTPVerification /> : <Navigate to="/home" />}
        />
        <Route
          path="/totp-settings"
          element={authUser ? <TOTPSettings /> : <Navigate to="/login" />}
        />
        <Route
          path="/email-otp-verify"
          element={!authUser ? <EmailOTPVerification /> : <Navigate to="/home" />}
        />
        <Route
          path="/email-otp-settings"
          element={authUser ? <EmailOTPSettings /> : <Navigate to="/login" />}
        />
        {/* Password Reset */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </AnimatePresence>
      
      <Toaster />
    </>
  );
}

export default App;

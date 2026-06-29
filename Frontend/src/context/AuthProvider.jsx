// import React, { createContext,useState,useContext } from "react";
// import Cookies from "js-cookie";
// // import { useState } from "react";
// // import { useContext } from "react";


// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//     const initialUserState = Cookies.get("jwt") || localStorage.getItem("messenger");

//     const [authUser, setAuthUser] = useState(initialUserState ? JSON.parse(initialUserState) : undefined);
//     return (
//         <AuthContext.Provider value={{ authUser, setAuthUser }}>
//             {children}
//         </AuthContext.Provider>
//     )
// }
// export const useAuth = () => useContext(AuthContext);

import React, { createContext, useState, useContext } from "react";
import Cookies from "js-cookie";

// Create the AuthContext
export const AuthContext = createContext();

// AuthProvider Component
export const AuthProvider = ({ children }) => {
  // Try to get user data from Cookies or LocalStorage
  const initialUserState = Cookies.get("jwt") || localStorage.getItem("messenger");

  // Initialize the state with safe JSON parsing
  const [authUser, setAuthUser] = useState(() => {
    try {
      // Only parse if initialUserState exists
      return initialUserState ? JSON.parse(initialUserState) : undefined;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return undefined;  // In case of an error, return undefined
    }
  });

  // Provide context to children
  return (
    <AuthContext.Provider value={{ authUser, setAuthUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook to access AuthContext
export const useAuth = () => useContext(AuthContext);



// import { createContext,useState,useEffect,useContext } from "react"
// import {useAuth} from "./AuthProvider.jsx";
// import io from "socket.io-client"



// const socketContext=createContext();

// export  const useSocketContext=()=>{
//     return useContext(socketContext)
// };

// export  const SocketProvider=({children})=>{
//     const [socket,setSocket]=useState(null);
//     const[onlineUsers,setOnlineUsers]=useState([]);
//     const {authUser}=useAuth();
//     useEffect(()=>{
//         if (authUser){// backend url
//             const socket=io("http://localhost:5002/",{
//             query:{
//                 userId:authUser.user._id
            
//             },
//         });
//         setSocket(socket);
//         socket.on("getOnline",(users)=>{
//             setOnlineUsers(users);
//             console.log("socket disconnected")
//         });
//         return ()=>socket.close();
//     }
//     else{
//         if(socket){
//             socket.close();
//             setSocket(null);
//         }
//     }
//     },[authUser]);
//     return (
//         <socketContext.Provider value={{socket,onlineUsers}}>
//             {children}
//         </socketContext.Provider>
//     )
// }
import { createContext, useState, useEffect, useContext } from "react";
import { useAuth } from "./AuthProvider.jsx";
import io from "socket.io-client";

const socketContext = createContext();

export const useSocketContext = () => {
  return useContext(socketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { authUser } = useAuth();

  useEffect(() => {
    if (authUser) {
      const newSocket = io("http://localhost:5002/", {
        query: {
          userId: authUser.user._id,
        },
      });

      setSocket(newSocket);

      newSocket.on("getOnline", (users) => {
        setOnlineUsers(users);
        console.log("Received online users:", users);
      });

      return () => {
        newSocket.disconnect();
        setSocket(null);
      };
    } else if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  }, [authUser]);

  return (
    <socketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </socketContext.Provider>
  );
};



import React, { useEffect } from "react";
import Chatuser from "./Chatuser";
import Messages from "./Messages";
import Type from "./Type";
import useConversation from "../../statemanage/useConversation";
import toast from "react-hot-toast";
import { useSocketContext } from "../../context/SocketContext.jsx";
import { useAuth } from "../../context/AuthProvider.jsx";
import { motion } from "framer-motion";

// NoChat component shown when no chat is selected
const NoChat = () => {
  const { authUser } = useAuth();

  return (
    <div className="w-full h-screen nova-bg-animated flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="glass-nova rounded-2xl p-10 max-w-lg w-full text-center nova-glow-hover"
        style={{ boxShadow: '0 0 15px rgba(34, 211, 238, 0.3)' }}
      >
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 mb-6 drop-shadow-lg">
          💬 ConvoVerse
        </h1>
        <h2 className="text-2xl sm:text-3xl font-semibold mb-3" style={{ color: '#22D3EE' }}>
          Welcome back,
          <span className="ml-2" style={{ color: '#E2E8F0' }}>{authUser?.user?.name || "User"}!</span>
        </h2>
        <p className="text-base sm:text-lg" style={{ color: '#94A3B8' }}>
          Select a conversation to start messaging. ConvoVerse is where conversations come alive.
        </p>
      </motion.div>
    </div>
  );
};

export default function Right() {
  const { selectedConversation } = useConversation();
  const { socket } = useSocketContext();

  useEffect(() => {
    if (!socket) {
      console.log("Socket not available.");
      return;
    }

    const handleMessage = (message) => {
      console.log("🔥 Received message:", message);
      if (!selectedConversation || message.senderId !== selectedConversation._id) {
        toast.success(`📨 New message from ${message.senderName || "Someone"}`);
      }
    };

    socket.on("receiveMessage", handleMessage);

    return () => {
      socket.off("receiveMessage", handleMessage);
    };
  }, [socket, selectedConversation]);

  return (
    <div className="flex flex-col flex-1 h-screen overflow-hidden border-l border-white/10 fade-in-up" style={{ background: '#0B0F1C', color: '#E2E8F0' }}>
      {!selectedConversation ? (
        <div className="flex flex-1 items-center justify-center text-2xl font-semibold">
          <NoChat />
        </div>
      ) : (
        <>
          {/* Chat Header */}
          <div className="flex-none border-b border-white/10 glass-nova">
            <Chatuser />
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-2 scroll-smooth">
            <Messages />
          </div>

          {/* Type Box */}
          <div className="flex-none border-t border-white/10 p-2 glass-nova">
            <Type />
          </div>
        </>
      )}
    </div>
  );
}



// import React, { useEffect } from "react";
// import Chatuser from "./Chatuser";
// import Messages from "./Messages";
// import Type from "./Type";
// import useConversation from "../../statemanage/useConversation";
// import toast from "react-hot-toast";
// import { useSocketContext } from "../../context/SocketContext.jsx";
// import { useAuth } from "../../context/AuthProvider.jsx";
// import { motion } from "framer-motion";

// const NoChat = () => {
//   const { authUser } = useAuth();

//   return (
//     <div className="w-full h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 flex items-center justify-center px-4">
//       <motion.div
//         initial={{ opacity: 0, scale: 0.9, y: 50 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
//         transition={{ duration: 0.6, ease: "easeOut" }}
//         className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-10 max-w-lg w-full text-center text-white animate-rotateShadow"
//       >
//         <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 mb-6 drop-shadow-lg">
//           💬 ConvoVerse
//         </h1>

//         <h2 className="text-2xl sm:text-3xl font-semibold mb-3 text-sky-400">
//           Welcome back,
//           <span className="text-white ml-2">{authUser?.user?.name || "User"}!</span>
//         </h2>

//         <p className="text-base sm:text-lg text-gray-300">
//           Select a conversation to start messaging. ConvoVerse is where conversations come alive.
//         </p>
//       </motion.div>
//     </div>
//   );
// };

// export default function Right() {
//   const { selectedConversation } = useConversation();
//   const { socket } = useSocketContext();

//   // 🔔 Ask for notification permission on component mount
//   useEffect(() => {
//     if ("Notification" in window && Notification.permission !== "granted") {
//       Notification.requestPermission().then((permission) => {
//         if (permission === "granted") {
//           console.log("Notification permission granted.");
//         }
//       });
//     }
//   }, []);

//   // 🔥 Listen for messages
//   useEffect(() => {
//     if (!socket) {
//       console.log("Socket not available.");
//       return;
//     }

//     const handleMessage = (message) => {
//       console.log("🔥 Received message:", message);

//       const isActiveChat = selectedConversation && message.senderId === selectedConversation._id;

//       if (!isActiveChat) {
//         // Show toast
//         toast.success(`📨 New message from ${message.senderName || "Someone"}`);

//         // Show browser-level notification
//         if ("Notification" in window && Notification.permission === "granted") {
//           new Notification("💬 New Message", {
//             body: `${message.senderName || "Someone"}: ${message.message}`,
//             icon: "/chat-icon.png", // Optional icon in public folder
//           });
          
//         }
//       }
//     };

//     socket.on("receiveMessage", handleMessage);

//     return () => {
//       socket.off("receiveMessage", handleMessage);
//     };
//   }, [socket, selectedConversation]);

//   return (
//     <div className="flex flex-col flex-1 h-screen bg-slate-950 text-gray-300 rounded-r-xl overflow-hidden">
//       {!selectedConversation ? (
//         <div className="flex flex-1 items-center justify-center text-2xl font-semibold">
//           <NoChat />
//         </div>
//       ) : (
//         <>
//           <div className="flex-none border-b border-gray-700">
//             <Chatuser />
//           </div>

//           <div className="flex-1 overflow-y-auto px-4 py-2 scroll-smooth">
//             <Messages />
//           </div>

//           <div className="flex-none border-t border-gray-700 p-2">
//             <Type />
//           </div>
//         </>
//       )}
//     </div>
//   );
// }







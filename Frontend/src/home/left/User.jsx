
//  import React, { useMemo } from "react";
//  import useConversation from "../../statemanage/useConversation.js";
// import { useSocketContext } from "../../context/SocketContext.jsx";
// import { getCartoonByUserId } from "../../utils/cartoonAvatar";

// function User({ user }) {
//   const { selectedConversation, setSelectedConversation } = useConversation();
//   const isSelected = selectedConversation?._id === user._id;
  
//   const { onlineUsers } = useSocketContext();
//   const isOnline = onlineUsers.includes(user._id);

//   return (
//     <div
//       onClick={() => setSelectedConversation(user)}
//       className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-300 ease-in-out
//       ${isSelected ? "bg-gradient-to-r from-sky-600 to-blue-500 text-white" : "bg-[#1f1f1f] hover:bg-[#38bdf8]/20"}
//       ${isOnline ? "border-l-4 border-sky-400" : "border-l-2 border-gray-700"}`}
//     >
//       <div className={`avatar ${isOnline ? "online" : ""}`}>
//         <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full ring ring-[#00bcd4] ring-offset-base-100 ring-offset-2 overflow-hidden">
//           <img
//             src={user.profilePicture || getCartoonByUserId(user._id)}
//             alt="User Avatar"
//             className="object-cover w-full h-full"
//           />
//         </div>
//       </div>

//       <div className="flex-1 min-w-0">
//         <h1 className="font-semibold text-white truncate text-sm sm:text-base md:text-lg">{user.name}</h1>
//       </div>

//       {isOnline && (
//         <div className="relative">
//           <div className="w-2.5 h-2.5 rounded-full bg-sky-400 absolute top-0 right-0 animate-ping"></div>
//           <div className="w-2.5 h-2.5 rounded-full bg-sky-400"></div>
//         </div>
//       )}
//     </div>
//   );
// }
// export default User;



// import React, { useMemo } from "react";
// import useConversation from "../../statemanage/useConversation.js";
// import { useSocketContext } from "../../context/SocketContext.jsx";
// import { getCartoonByUserId } from "../../utils/cartoonAvatar";

// function User({ user }) {
//   const { selectedConversation, setSelectedConversation } = useConversation();
//   const isSelected = selectedConversation?._id === user._id;
  
//   const { onlineUsers } = useSocketContext();
//   const isOnline = onlineUsers.includes(user._id);

//   return (
//     <div
//       onClick={() => setSelectedConversation(user)}
//       className={`flex items-center space-x-2 p-1 rounded-lg cursor-pointer transition-all duration-300 ease-in-out
//       ${isSelected ? "bg-gradient-to-r from-sky-600 to-blue-500 text-white" : "bg-[#1f1f1f] hover:bg-[#38bdf8]/20"}
//       ${isOnline ? "border-l-4 border-sky-400" : "border-l-2 border-gray-700"}`}
//     >
//       <div className={`avatar ${isOnline ? "online" : ""}`}>
//         <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full ring ring-[#00bcd4] ring-offset-base-100 ring-offset-2 overflow-hidden">
//           <img
//             src={user.profilePicture || getCartoonByUserId(user._id)}
//             alt="User Avatar"
//             className="object-cover w-full h-full"
//           />
//         </div>
//       </div>

//       <div className="flex-1 min-w-0">
//         <h1 className="font-semibold text-white truncate text-sm sm:text-base">{user.name}</h1>
//       </div>

//       {isOnline && (
//         <div className="relative">
//           <div className="w-2 h-2 rounded-full bg-sky-400 absolute top-0 right-0 animate-ping"></div>
//           <div className="w-2 h-2 rounded-full bg-sky-400"></div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default User;

import React from "react";
import useConversation from "../../statemanage/useConversation.js";
import { useSocketContext } from "../../context/SocketContext.jsx";

function User({ user }) {
  const { selectedConversation, setSelectedConversation } = useConversation();
  const isSelected = selectedConversation?._id === user._id;
  
  const { onlineUsers } = useSocketContext();
  const isOnline = onlineUsers.includes(user._id);

  // Get first two initials from name
  const getInitials = (name) => {
    if (!name) return "??";
    const words = name.trim().split(" ");
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Generate a consistent color based on user ID
  const getAvatarColor = (userId) => {
    const colors = [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-red-500',
      'from-indigo-500 to-purple-500',
      'from-teal-500 to-blue-500',
    ];
    const index = userId ? userId.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  return (
    <div
      onClick={() => setSelectedConversation(user)}
      className={`flex items-center gap-2 px-2 py-1 rounded-xl cursor-pointer nova-chat-hover nova-transition w-56 ${isOnline ? "border-l-4" : "border-l-2"}`}
      style={{
        background: isSelected ? 'linear-gradient(90deg, #6366F1, #06B6D4)' : 'transparent',
        borderColor: isOnline ? '#22D3EE' : 'rgba(255, 255, 255, 0.1)',
        boxShadow: isSelected ? '0 0 15px rgba(6, 182, 212, 0.4)' : 'none'
      }}
    >
      <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden" style={{ border: '2px solid rgba(34, 211, 238, 0.3)' }}>
        {user.profilePicture ? (
          <img
            src={user.profilePicture}
            alt={user.name}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${getAvatarColor(user._id)} flex items-center justify-center text-white font-bold text-sm`}>
            {getInitials(user.name)}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center overflow-hidden">
        <h1 className="text-sm font-medium truncate uppercase" style={{ color: '#E2E8F0' }}>
          {user.name}
        </h1>
      </div>

      {isOnline && (
        <div className="relative ml-auto">
          <div className="w-2 h-2 rounded-full animate-ping absolute top-0 right-0" style={{ background: '#22D3EE' }}></div>
          <div className="w-2 h-2 rounded-full relative" style={{ background: '#22D3EE' }}></div>
        </div>
      )}
    </div>
  );
}

export default User;
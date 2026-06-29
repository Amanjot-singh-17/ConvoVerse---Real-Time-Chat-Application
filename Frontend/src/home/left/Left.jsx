// import React from "react";
// import Search from "./Search";
// import Users from "./Users";
// export default function Left(){
//     return(
//         <>
//             <div className=" w-[30%] border  text-white bg-black">
//             <h1 className="font-bold text-3xl p-2 px-11">Chats</h1>
//            <Search></Search>
//            <Users></Users>
//             </div>
//         </>
//     )

// }
// import React from "react";
// import Search from "./Search";
// import Users from "./Users";

// export default function Left() {
//   return (
//     <div className="w-full md:w-[30%] lg:w-[25%] border text-white bg-black h-screen">
//       <h1 className="font-bold text-3xl p-2 px-4 md:px-11">Chats</h1>
//       <Search />
//       <Users />
//     </div>
//   );
// }
// import React from "react";
// import Search from "./Search";
// import Users from "./Users";

// export default function Left() {
//   return (
//     <div className="w-full md:w-[30%] lg:w-[25%] border text-white bg-black h-screen p-4 md:px-3 rounded-xl shadow-[0_0_10px_2px_#00FFFF] animate-shadow-pulse">
//       <h1 className="font-bold text-3xl p-2 px-4 md:px-11">Chats</h1>
//       <Search />
//       <Users />
//     </div>
//   );
// }




// import React from "react";
// import Search from "./Search";
// import Users from "./Users";

// export default function Left() {
//   return (
//     <div className="w-full md:w-[30%] lg:w-[25%] border text-white bg-black h-screen p-4 md:px-3 rounded-xl shadow-[0_0_10px_2px_#00FFFF] animate-shadow-pulse">
//       <h1 className="font-bold text-3xl p-2 px-4 md:px-11">Chats</h1>
//       <div className="flex flex-col gap-4">
//         <Search />
//         <Users />
//       </div>
//     </div>
//   );
// }


// import React from "react";
import Search from "./Search";
import Users from "./Users";

export default function Left() {
  return (
    <div className="flex flex-col w-full md:w-[26%] overflow-hidden h-screen border-r border-white/10 fade-in-up" style={{ background: 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)', color: '#E2E8F0' }}>
      {/* Chats heading */}
      <div className="px-6 py-4 glass-nova">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">Chats</h1>
        {/* Animated gradient line */}
        <div className="nova-gradient-line"></div>
      </div>

      {/* Search and Users */}
      <div className="flex flex-col flex-1 gap-4 overflow-y-auto px-4 py-4">
        <Search />
        <Users />
      </div>
    </div>
  );
}

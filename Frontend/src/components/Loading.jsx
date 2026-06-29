// import React from "react";


// function Loading(){
//     return (
//     <div className="flex h-screen items-center justify-center bg-slate-600">
// <div className="flex w-52 flex-col gap-4">
//   <div className="skeleton h-32 w-full"></div>
//   <div className="skeleton h-4 w-28"></div>
//   <div className="skeleton h-4 w-full"></div>
//   <div className="skeleton h-4 w-full"></div>
// </div>

//     </div>
//     )
// }
// export default Loading;

import React from "react";
import './Loading.css';

function Loading() {
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-r from-blue-900 via-purple-800 to-pink-900">
      <div className="flex w-60 sm:w-80 flex-col gap-4 px-4 sm:px-8 py-8 rounded-lg backdrop-blur-lg bg-white/10 border border-white/20 shadow-2xl">
        <div className="skeleton h-32 w-full rounded-md"></div>
        <div className="skeleton h-4 w-28 sm:w-40 rounded-md"></div>
        <div className="skeleton h-4 w-full rounded-md"></div>
        <div className="skeleton h-4 w-full rounded-md"></div>
      </div>
    </div>
  );
}

export default Loading;



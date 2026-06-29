// import React from "react";
// import User from "./User";
// import userGetAllUsers from "../../context/userGetAllUsers";
// function Users() {
//     const [allUsers,loading]=userGetAllUsers();
//     console.log(allUsers);
//     return (
//         <div style={{maxHeight:"calc(84vh - 1vh)"}} className="py-2 flex-ConvoVerse overflow-y-auto">
            
// {allUsers.map((user,index)=>{
//     return <User key={index} user={user}/>
// })}
//         </div>

//     );
// }
// export default Users;




// import React from "react";
// import User from "./User";
// import userGetAllUsers from "../../context/userGetAllUsers";

// function Users() {
//     const [allUsers, loading] = userGetAllUsers();
//     console.log(allUsers);

//     return (
//         <div style={{ maxHeight: "calc(84vh - 1vh)" }} className="py-2 flex-ConvoVerse overflow-y-auto">
//             {loading ? (
//                 <p className="text-center w-full">Loading users...</p>
//             ) : Array.isArray(allUsers) ? (
//                 allUsers.map((user, index) => (
//                     <User key={index} user={user} />
//                 ))
//             ) : (
//                 <p className="text-center w-full">No users found.</p>
//             )}
//         </div>
//     );
// }

// export default Users;
// import React from "react";
// import User from "./User";
// import userGetAllUsers from "../../context/userGetAllUsers";

// function Users() {
//     const [allUsers, loading] = userGetAllUsers();
//     console.log(allUsers);

//     return (
//         <div className="flex-1 overflow-y-auto px-2 custom-scrollbar" style={{ maxHeight: "calc(88vh - 10vh)" }}>
//             <div className="space-y-2">
//                 {loading ? (
//                     <p className="text-center text-gray-400">Loading users...</p>
//                 ) : Array.isArray(allUsers) ? (
//                     allUsers.map((user, index) => (
//                         <User key={index} user={user} />
//                     ))
//                 ) : (
//                     <p className="text-center text-gray-400">No users found.</p>
//                 )}
//             </div>
//         </div>
//     );
// }

// export default Users;
// import React from "react";
import User from "./User";
import userGetAllUsers from "../../context/userGetAllUsers";

function Users() {
    const [allUsers, loading] = userGetAllUsers();
    console.log(allUsers);

    return (
        <div className="flex-1 overflow-y-auto px-2 custom-scrollbar"
             style={{ maxHeight: "calc(88vh - 12vh)" }}>
            <div className="flex flex-col space-y-2">
                {loading ? (
                    <p className="text-center text-gray-300">Loading users...</p>
                ) : Array.isArray(allUsers) ? (
                    allUsers.map((user, index) => (
                        <div key={index} 
                            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 flex items-center space-x-4 shadow-md hover:border-blue-400/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all duration-300 
                            h-[70px] md:h-[80px] lg:h-[90px]">
                            <User user={user} />
                        </div>
                    ))
                ) : (
                    <p className="text-center text-gray-300">No users found.</p>
                )}
            </div>
        </div>
    );
}

export default Users;

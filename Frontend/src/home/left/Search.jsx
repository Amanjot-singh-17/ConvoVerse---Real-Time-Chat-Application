

// import React, { useState } from "react";
// import { IoSearchCircle } from "react-icons/io5";
// import userGetAllUsers from "../../context/userGetAllUsers.jsx";
// import useConversation from "../../statemanage/useConversation.js";
// import { toast } from "react-hot-toast"; // Assuming you're using react-hot-toast

// function Search() {
//     const [search, setSearch] = useState("");
//     const [allUsers] = userGetAllUsers();
//     const { setSelectedConversation } = useConversation();

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (!search) return;

//         const conversation = allUsers.find((user) =>
//             user.name.toLowerCase().includes(search.toLowerCase())
//         );

//         if (conversation) {
//             setSelectedConversation(conversation);
//             setSearch(""); // Clear search field after selection
//         } else {
//             toast.error("User not found");
//         }
//     };

//     return (
//         <div className="h-[12vh] md:h-[15vh] lg:h-[20vh] px-4 py-5">
//             <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto flex items-center space-x-4 bg-[#121212] rounded-2xl shadow-xl p-4">
//                 <input
//                     type="text"
//                     className="w-full bg-transparent text-white border border-gray-600 focus:border-[#00bcd4] rounded-full p-3 outline-none placeholder:text-gray-400 transition-all duration-300 ease-in-out"
//                     placeholder="Search for user..."
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                 />
//                 <button type="submit" className="text-[#00bcd4] hover:text-white transition duration-300">
//                     <IoSearchCircle className="text-4xl" />
//                 </button>
//             </form>
//         </div>
//     );
// }

// export default Search;

// import React, { useState } from "react";
// import { IoSearch } from "react-icons/io5";
// import userGetAllUsers from "../../context/userGetAllUsers.jsx";
// import useConversation from "../../statemanage/useConversation.js";
// import { toast } from "react-hot-toast";

// function Search() {
//     const [search, setSearch] = useState("");
//     const [allUsers] = userGetAllUsers();
//     const { setSelectedConversation } = useConversation();

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (!search) return;

//         const conversation = allUsers.find((user) =>
//             user.name.toLowerCase().includes(search.toLowerCase())
//         );

//         if (conversation) {
//             setSelectedConversation(conversation);
//             setSearch("");
//         } else {
//             toast.error("User not found");
//         }
//     };

//     return (
//         <div className="h-[60px] px-4 py-2">
//             <form
//                 onSubmit={handleSubmit}
//                 className="w-full flex items-center bg-[#121212] rounded-2xl shadow-xl px-4 py-2"
//             >
//                 <IoSearch className="text-gray-400 text-xl mr-2" />
//                 <input
//                     type="text"
//                     className="w-full bg-transparent text-white outline-none placeholder:text-gray-400 text-sm"
//                     placeholder="Search"
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                 />
//             </form>
//         </div>
//     );
// }

// export default Search;
import React, { useState } from "react";
import { IoSearch } from "react-icons/io5";
import userGetAllUsers from "../../context/userGetAllUsers.jsx";
import useConversation from "../../statemanage/useConversation.js";
import { toast } from "react-hot-toast";

function Search() {
    const [search, setSearch] = useState("");
    const [allUsers] = userGetAllUsers();
    const { setSelectedConversation } = useConversation();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!search) return;

        const conversation = allUsers.find((user) =>
            user.name.toLowerCase().includes(search.toLowerCase())
        );

        if (conversation) {
            setSelectedConversation(conversation);
            setSearch("");
        } else {
            toast.error("User not found");
        }
    };

    return (
        <div className="h-[60px] px-4 py-2">
            <form
                onSubmit={handleSubmit}
                className="w-full flex items-center glass-nova rounded-2xl px-4 py-2 nova-glow-hover nova-transition"
            >
                <IoSearch className="text-xl mr-2" style={{ color: '#22D3EE' }} />
                <input
                    type="text"
                    className="w-full bg-transparent outline-none text-sm"
                    style={{ color: '#E2E8F0' }}
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </form>
        </div>
    );
}

export default Search;

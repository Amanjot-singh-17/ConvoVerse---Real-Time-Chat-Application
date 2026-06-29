// import React, { useEffect, useState } from "react";
// import Cookies from "js-cookie";
// import axios from "axios";
// function userGetAllUsers() {
//     const [allUsers, setAllUsers] = useState([])
//     const [loading, setLoading] = useState([]);
//     useEffect(() => {
//         const getUsers = async(() => {
//             setLoading(true);
//             try {
//                 const token = Cookies.get("jwt");
//            const response=await axios.get("http://localhost:5002/user/getUserProfile", {
//                     Credentials: "include",
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                     },
//                 });
//                 setAllUsers(response);
//             setLoading(false);
//             }
            
//             catch (error) {
//                 console.log("error in usergetall users" + error);
//             }

//         };

// getUsers()

//     }, []);
//     return [allUsers,loading]
// }
// export default userGetAllUsers;






import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";

function userGetAllUsers() {
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(false); // should be a boolean, not an array

    useEffect(() => {
        const getUsers = async () => {
            setLoading(true);
            try {
                const token = Cookies.get("jwt");
                const response = await axios.get("/api/user/getUserProfile", {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.data && response.data.filteredUsers) {
                    setAllUsers(response.data.filteredUsers);
                } else {
                    console.error("Unexpected response format:", response.data);
                }
            } catch (error) {
                console.error("Error in userGetAllUsers:", error);
                // Log more detailed error information
                if (error.response) {
                    console.error("Response data:", error.response.data);
                    console.error("Response status:", error.response.status);
                    console.error("Response headers:", error.response.headers);
                } else if (error.request) {
                    console.error("No response received:", error.request);
                } else {
                    console.error("Error setting up request:", error.message);
                }
            } finally {
                setLoading(false);
            }
        };

        getUsers();
    }, []);

    return [allUsers, loading];
}

export default userGetAllUsers;

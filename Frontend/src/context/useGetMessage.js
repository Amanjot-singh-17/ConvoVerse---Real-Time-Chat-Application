import  React,{ useEffect, useState } from "react";
import useConversation from "../statemanage/useConversation.js";
import axios from "axios";
import { decryptMessage } from "../utils/encryption.js";

function useGetMessage() {
    
        const selectedConversation = useConversation((state) => state.selectedConversation);
        const setMessages = useConversation((state) => state.setMessages);
        const messages = useConversation((state) => state.messages);
        const [loading, setLoading] = useState(false);
    
        const fetchMessages = async () => {
            if (selectedConversation?._id) {
                try {
                    const response = await axios.get(`/api/message/get/${selectedConversation._id}`);
                    const raw = Array.isArray(response.data?.messages) ? response.data.messages : [];
                    const decrypted = raw.map(m => ({
                        ...m,
                        text: typeof m.message === 'string' ? decryptMessage(m.message) : "",
                    }));
                    setMessages(decrypted);
                } catch (error) {
                    console.error('Error in useGetMessage:', error);
                }
            }
        };
    
        useEffect(() => {
            setMessages([]); // Clear old messages
            setLoading(true);
            fetchMessages().finally(() => setLoading(false));
    
            // Poll every 5 seconds
            const interval = setInterval(fetchMessages, 1000);
    
            return () => clearInterval(interval); // Cleanup
        }, [selectedConversation?._id, setMessages]);
    
        return { messages, loading };
    }


export default useGetMessage;


// import React, { useEffect, useState } from "react";
// import useConversation from "../statemanage/useConversation.js";
// import axios from "axios";

// function useGetMessage() {
//   const selectedConversation = useConversation((state) => state.selectedConversation);
//   const setMessages = useConversation((state) => state.setMessages);
//   const messages = useConversation((state) => state.messages);
//   const [loading, setLoading] = useState(false);

//   const fetchMessages = async () => {
//     if (selectedConversation?._id) {
//       try {
//         const token = localStorage.getItem("token");

//         const response = await axios.get(`/api/message/get/${selectedConversation._id}`, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         // If backend returns raw array
//         setMessages(response.data);
//       } catch (error) {
//         console.error("Error in useGetMessage:", error);
//       }
//     }
//   };

//   useEffect(() => {
//     setMessages([]); // Clear old messages
//     setLoading(true);
//     fetchMessages().finally(() => setLoading(false));

//     const interval = setInterval(fetchMessages, 1000);
//     return () => clearInterval(interval);
//   }, [selectedConversation?._id, setMessages]);

//   return { messages, loading };
// }

// export default useGetMessage;
// import { useEffect, useState } from "react";
// import useConversation from "../statemanage/useConversation.js";
// import axios from "axios";

// function useGetMessage() {
//   const { selectedConversation, setMessages, messages } = useConversation();
//   const [loading, setLoading] = useState(false);

//   const fetchMessages = async () => {
//     if (!selectedConversation?._id) return;

//     try {
//       setLoading(true);

//       const token = localStorage.getItem("token");

//       const response = await axios.get(`/api/message/get/${selectedConversation._id}`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (Array.isArray(response.data)) {
//         setMessages(response.data); // ✅ Ensures it's a valid array
//       } else {
//         console.error("Response is not an array:", response.data);
//         setMessages([]); // Fallback to avoid map error
//       }

//     } catch (error) {
//       console.error("Error in useGetMessage:", error);
//       setMessages([]); // Avoid undefined on failure
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setMessages([]); // Clear old messages when conversation changes
//     fetchMessages();

//     const interval = setInterval(fetchMessages, 5000); // ✅ Fetch every 5 seconds instead of 1s

//     return () => clearInterval(interval);
//   }, [selectedConversation?._id]);

//   return { messages, loading };
// }

// export default useGetMessage;

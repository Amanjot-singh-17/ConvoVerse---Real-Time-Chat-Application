// import React, { useState } from "react";
// import useConversation from "../statemanage/useConversation.js";
// import axios from "axios";
import { decryptMessage } from "../utils/encryption.js";

// function useSendMessage() {
//     const [loading, setLoading] = useState(false);
//     const { messages, setMessages, selectedConversation } = useConversation();

//     const sendMessages = async (message) => {
//         if (selectedConversation && selectedConversation._id) {
//             setLoading(true);
//             try {
//                 const response = await axios.post(
//                     `/api/message/send/${selectedConversation._id}`,
//                     { message } // Send the message in the body
//                 );
//                 // Log response to verify the structure
//                 console.log("Sent message response:", response.data);

//                 // Assuming response.data contains the newly sent message
//                 setMessages([...(messages || []), response.data.newMessage]);

//                 // setMessages([...messages, response.data.newMessage]); // Adjust based on actual structure of response
//                 setLoading(false);
//             } catch (error) {
//                 console.log("Error in useSendMessage", error);
//                 // Optionally, you can show an error message here
//                 setLoading(false);
//             }
//         }
//     };

//     return { loading, sendMessages };
// }

//  export default useSendMessage;


import React, { useState } from "react";
import useConversation from "../statemanage/useConversation.js";
import axios from "axios";

function useSendMessage() {
    const [loading, setLoading] = useState(false);
    const { messages = [], setMessages, selectedConversation } = useConversation();

    const sendMessages = async (message, imageFile = null, audioFile = null, videoFile = null, plainText = "") => {
        if (!selectedConversation?._id) {
            console.error('No conversation selected');
            return { success: false, error: 'No conversation selected' };
        }

        // Create optimistic message for instant UI update
        const authUser = JSON.parse(localStorage.getItem("messenger"));
        const tempId = `temp-${Date.now()}-${Math.random()}`;
        
        const optimisticMessage = {
            _id: tempId,
            senderId: authUser?.user?._id,
            receiverId: selectedConversation._id,
            message: message || "",
            text: plainText || "", // Use plain text passed from Type component
            createdAt: new Date().toISOString(),
            image: imageFile ? URL.createObjectURL(imageFile) : null,
            audio: audioFile ? URL.createObjectURL(audioFile) : null,
            video: videoFile ? URL.createObjectURL(videoFile) : null,
            isPending: true, // Flag to show loading state
            sentiment: 0, // Default neutral sentiment for optimistic message
        };

        // Add optimistic message immediately for instant UI feedback
        setMessages((prevMessages) => 
            Array.isArray(prevMessages) 
                ? [...prevMessages, optimisticMessage] 
                : [optimisticMessage]
        );

        setLoading(true);
        try {
            const formData = new FormData();
            
            // Always append the message if it exists
            if (message) {
                formData.append('message', message);
            }
            
            // Handle file uploads - only one file at a time
            if (imageFile) {
                formData.append('file', imageFile);
                formData.append('fileType', 'image');
            } 
            if (audioFile) {
                formData.append('file', audioFile);
                formData.append('fileType', 'audio');
            } 
            if (videoFile) {
                formData.append('file', videoFile);
                formData.append('fileType', 'video');
            }

            // Use the proxy path in Vite config
            const url = `/api/message/send/${selectedConversation._id}`;
            
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                withCredentials: true,
            };

            const response = await axios.post(url, formData, config);

            if (response.data && response.data.newMessage) {
                const newMessage = response.data.newMessage;
                // Ensure plaintext is available for immediate render
                const withText = {
                    ...newMessage,
                    text: typeof newMessage.message === 'string' ? decryptMessage(newMessage.message) : "",
                };
                
                // Replace optimistic message with real message
                setMessages((prevMessages) => {
                    if (!Array.isArray(prevMessages)) return [withText];
                    
                    // Check if real message already exists (from socket)
                    const realMessageExists = prevMessages.some(msg => msg._id === withText._id);
                    
                    if (realMessageExists) {
                        // Remove temp message, keep real one
                        return prevMessages.filter(msg => msg._id !== tempId);
                    }
                    
                    // Replace temp with real message
                    return prevMessages.map(msg => 
                        msg._id === tempId ? withText : msg
                    );
                });
                
                return { success: true, message: newMessage };
            } else {
                // Remove optimistic message on error
                setMessages((prevMessages) => 
                    prevMessages.filter(msg => msg._id !== tempId)
                );
                console.error('Unexpected response format:', response.data);
                return { 
                    success: false, 
                    error: 'Unexpected response from server' 
                };
            }
        } catch (error) {
            // Remove optimistic message on error
            setMessages((prevMessages) => 
                prevMessages.filter(msg => msg._id !== tempId)
            );
            console.log("Error in useSendMessage", error);
            return { success: false, error };
        } finally {
            setLoading(false);
        }
    };

    return { loading, sendMessages };
}

export default useSendMessage;

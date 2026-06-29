import { useEffect } from 'react';
import { useSocketContext } from "./SocketContext.jsx";
import useConversation from '../statemanage/useConversation';
import { decryptMessage } from "../utils/encryption.js";

export default function useGetSocketMessage() {
    const { socket } = useSocketContext();
    const { messages, setMessages } = useConversation();

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (newMessage) => {
            try {
                const decrypted = decryptMessage(newMessage.message || "");
                const augmented = {
                    ...newMessage,
                    text: decrypted || newMessage.message || "",
                };
                setMessages((prevMessages = []) => {
                    // Check if message already exists (prevent duplicates from optimistic updates)
                    const messageExists = prevMessages.some(msg => msg._id === newMessage._id);
                    if (messageExists) {
                        // Replace the existing message (in case it was optimistic/pending)
                        return prevMessages.map(msg => 
                            msg._id === newMessage._id || msg.isPending ? augmented : msg
                        );
                    }
                    return [...prevMessages, augmented];
                });
            } catch (error) {
                console.error("Error processing new message:", error);
            }
        };

        const handleDeletedMessage = (messageId) => {
            setMessages((prevMessages) => prevMessages.filter((msg) => msg._id !== messageId));
        };

        const handleMessageHidden = ({ messageId }) => {
            setMessages((prevMessages = []) => prevMessages.map((m) => (
                m._id === messageId ? { ...m, hiddenByMe: true } : m
            )));
        };

        // Support both cases due to backend emission naming
        socket.on("newMessage", handleNewMessage);
        socket.on("newmessage", handleNewMessage);
        socket.on("messageDeleted", handleDeletedMessage);
        socket.on("messageHidden", handleMessageHidden);

        return () => {
            socket.off("newMessage", handleNewMessage);
            socket.off("newmessage", handleNewMessage);
            socket.off("messageDeleted", handleDeletedMessage);
            socket.off("messageHidden", handleMessageHidden);
        };
    }, [socket, setMessages]); // Note: `messages` is removed from deps to avoid re-subscribing on every message
}

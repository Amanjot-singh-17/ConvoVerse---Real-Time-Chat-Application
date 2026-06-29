import { useState } from 'react';
import axios from 'axios';
import useConversation from '../statemanage/useConversation';

const useDeleteMessage = () => {
  const [loading, setLoading] = useState(false);
  const { messages, setMessages } = useConversation();

  const deleteMessage = async (messageId) => {
    setLoading(true);
    try {
      await axios.delete(`/api/message/${messageId}`);
      
      // Remove the message from the state
      const updatedMessages = messages.filter((msg) => msg._id !== messageId);
      setMessages(updatedMessages);

    } catch (error) {
      console.error('Error deleting message:', error);
      // Optionally, show a toast notification for the error
    } finally {
      setLoading(false);
    }
  };

  return { loading, deleteMessage };
};

export default useDeleteMessage;

import { useState } from 'react';
import axios from 'axios';
import useConversation from '../statemanage/useConversation';

const useHideMessageForMe = () => {
  const [loading, setLoading] = useState(false);
  const { messages, setMessages } = useConversation();

  const hideMessageForMe = async (messageId) => {
    setLoading(true);
    try {
      await axios.delete(`/api/message/me/${messageId}`);
      // Mark hidden locally instead of removing
      setMessages((prev = []) => prev.map((m) => (
        m._id === messageId ? { ...m, hiddenByMe: true } : m
      )));
    } catch (err) {
      console.error('Error hiding message:', err);
    } finally {
      setLoading(false);
    }
  };

  return { loading, hideMessageForMe };
};

export default useHideMessageForMe;

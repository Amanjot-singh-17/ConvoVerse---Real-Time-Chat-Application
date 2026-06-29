// import { create } from 'zustand'

// const useConversation = create((set) => ({
//   selectedConversation: null,
//   setSelectedConversation: (selectedConversation) => set({selectedConversation}),
//   messages:[],
//   setMessages:(messages)=>set({setMessages}),
// }));

// export default useConversation;
// import { create } from 'zustand';

// const useConversation = create((set) => ({
//   selectedConversation: null,
//   setSelectedConversation: (selectedConversation) => set({ selectedConversation }),
//   messages: [],
//   setMessages: (messages) => set({ messages }),
// }));

// export default useConversation;
import { create } from 'zustand';

const useConversation = create((set) => ({
  selectedConversation: null,
  setSelectedConversation: (selectedConversation) => set({ selectedConversation }),

  messages: [],
  setMessages: (messages) => set({ messages }),

  loading: true, // ✅ Add loading state
  setLoading: (loading) => set({ loading }), // ✅ Add setter

  // Block state for current selected conversation
  blockStatus: { iBlockedThem: false, theyBlockedMe: false },
  setBlockStatus: (blockStatus) => set({ blockStatus }),
}));

 export default useConversation;



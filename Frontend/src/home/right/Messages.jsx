




// import React, { useRef, useEffect } from "react";
// import Message from './Message';
// import useGetMessage from "../../context/useGetMessage.js";
// import Loading from "../../components/Loading.jsx";
// import useGetSocketMessage from "../../context/useGetSocketMessage.jsx";
// import { decryptMessage } from "../../utils/encryption.js"; // 👈 Import decryption utility
// import { motion } from "framer-motion";
// import { Lock } from "lucide-react"; // or use any lock icon from lucide
// import useConversation from "../../statemanage/useConversation.js";




// const WelcomeBanner = ({ username = "User" }) => {
//   const { selectedConversation } = useConversation();

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: -20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//       className="w-full max-w-md mx-auto text-center py-6 px-4 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 shadow-lg animate-rotateShadow"
//     >
//       <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-sky-500 bg-clip-text text-transparent uppercase italic">
//         👋 Hi, {selectedConversation.name || username}!
//       </h1>
//       <div className="mt-2 flex items-center justify-center text-sm text-gray-300">
//         <Lock className="w-4 h-4 mr-2 text-sky-400" />
//         <span>Chat is end-to-end encrypted</span>
//       </div>
//     </motion.div>
//   );
// };




// function Messages() {
//   const { messages, loading } = useGetMessage();
//   useGetSocketMessage();
//   const lastMessageRef = useRef();

//   useEffect(() => {
//     setTimeout(() => {
//       if (lastMessageRef.current) {
//         lastMessageRef.current.scrollIntoView({ behavior: "smooth" });
//       }
//     }, 100);
//   }, [messages]);

//   return (
//     <>
//       {loading ? (
//         <Loading />
//       ) : (
//         <>
//           {messages.length > 0 ? (
//             messages.map((message) => (
//               <div key={message._id} ref={lastMessageRef}>
//                 <Message 
//                   message={{
//                     ...message,
//                     text: decryptMessage(message.message) // 👈 Decrypt message text before passing
//                   }} 
//                 />
//               </div>
//             ))
//           ) : (
//             <div className="text-center mt-[20%]">
//               <WelcomeBanner></WelcomeBanner>
//             </div>
//           )}
//         </>
//       )}
//       <div className="" style={{ minHeight: "calc(88vh - 10vh)" }}>
//         {/* This is already covered by the messages.length check */}
//       </div>
//     </>
//   );
// }

// export default Messages;



// import React, { useRef, useEffect } from "react";
// import Message from './Message';
// import useGetMessage from "../../context/useGetMessage.js";
// import Loading from "../../components/Loading.jsx";
// import useGetSocketMessage from "../../context/useGetSocketMessage.jsx";
// // Decryption removed: backend stores plaintext for sentiment analysis
// import { motion } from "framer-motion";
// import { Lock } from "lucide-react";
// import useConversation from "../../statemanage/useConversation.js";

// const WelcomeBanner = ({ username = "User" }) => {
//   const { selectedConversation } = useConversation();

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: -20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//       className="w-full max-w-md mx-auto text-center py-6 px-4 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 shadow-lg animate-rotateShadow"
//     >
//       <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-sky-500 bg-clip-text text-transparent uppercase italic">
//         👋 Hi, {selectedConversation?.name || username}!
//       </h1>
//       <div className="mt-2 flex items-center justify-center text-sm text-gray-300">
//         <Lock className="w-4 h-4 mr-2 text-sky-400" />
//         <span>Chat is end-to-end encrypted</span>
//       </div>
//     </motion.div>
//   );
// };

// function Messages() {
//   const { messages, loading } = useGetMessage();
//   useGetSocketMessage();
//   const lastMessageRef = useRef();

//   useEffect(() => {
//     setTimeout(() => {
//       if (lastMessageRef.current) {
//         lastMessageRef.current.scrollIntoView({ behavior: "smooth" });
//       }
//     }, 100);
//   }, [messages]);

//   const safeMessages = Array.isArray(messages) ? messages : [];

//   return (
//     <>
//       {loading ? (
//         <Loading />
//       ) : (
//         <>
//           {safeMessages.length > 0 ? (
//             safeMessages.map((message, index) => (
//               <div
//                 key={message._id || index}
//                 ref={index === safeMessages.length - 1 ? lastMessageRef : null}
//               >
//                 <Message
//                   message={{
//                     ...message,
//                     text: decryptMessage(message.message),
//                   }}
//                 />
//               </div>
//             ))
//           ) : (
//             <div className="text-center mt-[20%]">
//               <WelcomeBanner />
//             </div>
//           )}
//         </>
//       )}
//       <div style={{ minHeight: "calc(88vh - 10vh)" }} />
//     </>
//   );
// }

// export default Messages;
import React, { useRef, useEffect, useState, useMemo, useCallback } from "react";
import Message from './Message';
import useGetMessage from "../../context/useGetMessage.js";
import Loading from "../../components/Loading.jsx";
import useGetSocketMessage from "../../context/useGetSocketMessage.jsx";
import { decryptMessage } from "../../utils/encryption.js";
import { motion } from "framer-motion";
import { Lock, ArrowDown } from "lucide-react";
import useConversation from "../../statemanage/useConversation.js";
import clsx from "clsx";

const WelcomeBanner = React.memo(({ username = "User" }) => {
  const { selectedConversation } = useConversation();
  return (
    <div
      className="w-full max-w-md mx-auto text-center py-6 px-4 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
    >
      <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent uppercase italic">
        👋 Hi, {selectedConversation?.name || username}!
      </h1>
      <div className="mt-2 flex items-center justify-center text-sm text-gray-300">
        <Lock className="w-4 h-4 mr-2 text-blue-400" />
        <span>Chat is end-to-end encrypted</span>
      </div>
    </div>
  );
});

function Messages() {
  const { messages, loading } = useGetMessage();
  useGetSocketMessage();

  const lastMessageRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [hasUserScrolled, setHasUserScrolled] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const hasHadMessagesRef = useRef(false); // Track if conversation ever had messages

  const { selectedConversation } = useConversation();

  // Memoize messages array and filter out hidden messages
  const safeMessages = useMemo(() => {
    if (!Array.isArray(messages)) return [];
    // Don't filter - show all messages including hidden ones
    return messages;
  }, [messages]);

  // Count visible messages (not hidden) for welcome banner logic
  const visibleMessageCount = useMemo(() => 
    safeMessages.filter(msg => !msg.hiddenByMe).length,
    [safeMessages]
  );

  // Memoize the rendered message list to prevent re-rendering all messages
  const renderedMessages = useMemo(() => {
    return safeMessages.map((message, index) => {
      const isLast = index === safeMessages.length - 1;
      const messageKey = message._id || `msg-${index}`;
      return (
        <div
          key={messageKey}
          ref={isLast ? lastMessageRef : null}
        >
          <Message message={message} />
        </div>
      );
    });
  }, [safeMessages]);

  // Track if we've ever had messages in this conversation
  useEffect(() => {
    if (visibleMessageCount > 0 || safeMessages.some(msg => msg.isPending)) {
      hasHadMessagesRef.current = true;
    }
  }, [visibleMessageCount, safeMessages]);

  // Reset when conversation changes
  useEffect(() => {
    hasHadMessagesRef.current = false;
  }, [selectedConversation?._id]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const nearBottom =
      container.scrollHeight - container.scrollTop <= container.clientHeight + 150;

    if (!nearBottom) {
      setHasUserScrolled(true);
      setShowScrollToBottom(true);
    } else {
      setHasUserScrolled(false);
      setShowScrollToBottom(false);
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Scroll to bottom if chat opened or new message and user hasn't scrolled
  useEffect(() => {
    if (!hasUserScrolled && lastMessageRef.current) {
      setTimeout(() => {
        lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [safeMessages.length, hasUserScrolled]);

  useEffect(() => {
    setHasUserScrolled(false);
  }, [selectedConversation?._id]);

  const handleScrollToBottom = useCallback(() => {
    lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
    setHasUserScrolled(false);
  }, []);

  return (
    <div className="relative h-full">
      <div
        ref={scrollContainerRef}
        className="overflow-y-auto h-full px-2 pb-14"
        style={{ maxHeight: "calc(100vh - 10vh)" }}
      >
        {loading ? (
          <Loading />
        ) : (
          <>
            {visibleMessageCount > 0 || safeMessages.some(msg => msg.isPending) || hasHadMessagesRef.current ? (
              renderedMessages
            ) : selectedConversation?._id && !hasHadMessagesRef.current ? (
              <div className="text-center mt-[20%]" key={`welcome-${selectedConversation._id}`}>
                <WelcomeBanner />
              </div>
            ) : null}
          </>
        )}
      </div>

      {/* Scroll to Bottom Button */}
      <button
        className={clsx(
          "fixed bottom-20 right-6 z-50 transition-opacity duration-300 p-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]",
          showScrollToBottom ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={handleScrollToBottom}
      >
        <ArrowDown size={20} />
      </button>
    </div>
  );
}

export default Messages;



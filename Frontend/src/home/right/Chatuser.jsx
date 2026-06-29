

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useConversation from "../../statemanage/useConversation.js";
import { useSocketContext } from "../../context/SocketContext.jsx";
import { motion } from "framer-motion";
import useBlockStatus from "../../context/useBlockStatus.js";
import ConfirmModal from "../../components/ConfirmModal.jsx";
import { FiMoreVertical } from "react-icons/fi";
import SentimentAnalytics from "../../components/SentimentAnalytics.jsx";
import UserProfile from "../../components/UserProfile.jsx";

function Chatuser() {
    const { selectedConversation, messages } = useConversation();
    const { onlineUsers } = useSocketContext();
    const { blockStatus, block, unblock, loading } = useBlockStatus();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmMode, setConfirmMode] = useState("block"); // 'block' | 'unblock'
    const [menuOpen, setMenuOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    const menuRef = useRef(null);
    const menuButtonRef = useRef(null);
    const [analyticsOpen, setAnalyticsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    // Debug: Log analytics state changes
    useEffect(() => {
        console.log("Analytics open state:", analyticsOpen);
    }, [analyticsOpen]);

    // Calculate menu position when it opens
    useEffect(() => {
        if (menuOpen && menuButtonRef.current) {
            const rect = menuButtonRef.current.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + 8,
                left: rect.right - 176 // 176px = w-44 (11rem * 16px)
            });
        }
    }, [menuOpen]);

    // Get first two initials from name
    const getInitials = (name) => {
        if (!name) return "??";
        const words = name.trim().split(" ");
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    // Generate a consistent color based on user ID
    const getAvatarColor = (userId) => {
        const colors = [
            'from-blue-500 to-cyan-500',
            'from-purple-500 to-pink-500',
            'from-green-500 to-emerald-500',
            'from-orange-500 to-red-500',
            'from-indigo-500 to-purple-500',
            'from-teal-500 to-blue-500',
        ];
        const index = userId ? userId.charCodeAt(0) % colors.length : 0;
        return colors[index];
    };

    // Close menu on outside click or Escape
    useEffect(() => {
      if (!menuOpen) return;
      const onClick = (e) => {
        if (menuRef.current && !menuRef.current.contains(e.target)) {
          setMenuOpen(false);
        }
      };
      const onKey = (e) => {
        if (e.key === 'Escape') setMenuOpen(false);
      };
      document.addEventListener('mousedown', onClick);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('mousedown', onClick);
        document.removeEventListener('keydown', onKey);
      };
    }, [menuOpen]);

    if (!selectedConversation) return null;

    const isOnline = onlineUsers.includes(selectedConversation._id);

    const getOnlineUserStatus = (userId) => {
        return onlineUsers.includes(userId) ? "Online" : "Offline";
    };

    const handleViewProfile = () => {
        setProfileOpen(true);
    };

    return (
        <>
        <motion.div 
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4 }}
  className="pl-3 pr-3 py-2 h-[65px] w-full flex items-center space-x-4 glass-nova border-b border-white/10 rounded-b-2xl"
  style={{ boxShadow: '0 0 15px rgba(34, 211, 238, 0.2)' }}
>
  {/* Avatar with green dot if online - Clickable */}
  <button 
    onClick={handleViewProfile}
    className="relative w-10 h-10 cursor-pointer hover:opacity-80 transition-opacity"
    title="View Profile"
  >
    <div className="rounded-full overflow-hidden w-full h-full" style={{ border: '2px solid rgba(34, 211, 238, 0.5)' }}>
      {selectedConversation.profilePicture ? (
        <img
          src={selectedConversation.profilePicture}
          alt={selectedConversation.fullName || selectedConversation.name}
          className="object-cover w-full h-full"
        />
      ) : (
        <div className={`w-full h-full bg-gradient-to-br ${getAvatarColor(selectedConversation._id)} flex items-center justify-center text-white font-bold text-sm`}>
          {getInitials(selectedConversation.fullName || selectedConversation.name)}
        </div>
      )}
    </div>
    {isOnline && (
      <span className="absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full" style={{ background: '#22D3EE' }}></span>
    )}
  </button>

  {/* User Info - Clickable */}
  <button 
    onClick={handleViewProfile}
    className="flex flex-col overflow-hidden text-left hover:opacity-80 transition-opacity cursor-pointer"
    title="View Profile"
  >
    <h1 className="text-sm font-semibold truncate uppercase" style={{ color: '#E2E8F0' }}>
      {selectedConversation.fullName || selectedConversation.name}
    </h1>
    <span className="text-xs" style={{ color: '#94A3B8' }}>
      {getOnlineUserStatus(selectedConversation._id)}
    </span>
    {(blockStatus.theyBlockedMe || blockStatus.iBlockedThem) && (
      <span className="text-[10px] mt-1" style={{ color: '#ef4444' }}>
        {blockStatus.theyBlockedMe ? "They blocked you" : "You blocked this user"}
      </span>
    )}
  </button>

  {/* Actions menu */}
  <div className="ml-auto relative z-50">
    <button
      ref={menuButtonRef}
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log("Menu button clicked");
        setMenuOpen((v) => !v);
      }}
      className="p-2 rounded-full hover:bg-white/10 text-gray-300 transition-colors"
      aria-label="Open actions"
    >
      <FiMoreVertical size={18} />
    </button>
  </div>

  {/* Render dropdown menu using portal */}
  {menuOpen && createPortal(
    <div 
      ref={menuRef}
      className="fixed w-44 bg-gray-900/95 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl z-[9999] overflow-hidden"
      style={{
        top: `${menuPosition.top}px`,
        left: `${menuPosition.left}px`
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 text-white transition-colors border-b border-white/10 cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log("View Profile clicked!");
          setMenuOpen(false);
          handleViewProfile();
        }}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        View Profile
      </button>
      <button
        type="button"
        className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 text-white transition-colors border-b border-white/10 cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log("Block/Unblock clicked!");
          setMenuOpen(false);
          if (blockStatus.iBlockedThem) {
            setConfirmMode("unblock");
          } else {
            setConfirmMode("block");
          }
          setConfirmOpen(true);
        }}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        disabled={loading}
      >
        {blockStatus.iBlockedThem ? "Unblock" : "Block"}
      </button>
      <button
        type="button"
        className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 text-white transition-colors cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log("Analytics clicked from portal!");
          setMenuOpen(false);
          setAnalyticsOpen(true);
          console.log("Analytics state set to true");
        }}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        Analytics
      </button>
    </div>,
    document.body
  )}


</motion.div>

{/* Confirmation Modal - Render using portal at body level */}
{confirmOpen && createPortal(
  <ConfirmModal
    open={confirmOpen}
    title={confirmMode === "block" ? `Block ${selectedConversation.fullName || selectedConversation.name}?` : `Unblock ${selectedConversation.fullName || selectedConversation.name}?`}
    message={confirmMode === "block" ? "You won't be able to send or receive messages with this user until you unblock them." : "You will be able to exchange messages again."}
    confirmText={confirmMode === "block" ? "Block" : "Unblock"}
    cancelText="Cancel"
    loading={loading}
    onCancel={() => {
      console.log("Modal cancelled");
      setConfirmOpen(false);
    }}
    onConfirm={async () => {
      console.log("Modal confirmed, mode:", confirmMode);
      try {
        if (confirmMode === "block") {
          console.log("Calling block function...");
          await block();
        } else {
          console.log("Calling unblock function...");
          await unblock();
        }
        console.log("Operation completed successfully");
      } catch (error) {
        console.error("Error in modal confirm:", error);
      } finally {
        setConfirmOpen(false);
      }
    }}
  />,
  document.body
)}

{/* Analytics Modal - Render using portal at body level */}
{analyticsOpen && createPortal(
  <SentimentAnalytics
    messages={Array.isArray(messages) ? messages : []}
    onClose={() => setAnalyticsOpen(false)}
  />,
  document.body
)}

{/* User Profile Modal - Render using portal at body level */}
{profileOpen && createPortal(
  <UserProfile
    userId={selectedConversation._id}
    onClose={() => setProfileOpen(false)}
  />,
  document.body
)}
</>
    );
}

export default Chatuser;

import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FiMail, FiUser, FiX } from "react-icons/fi";

export default function UserProfile({ userId, onClose }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`/api/user/user/${userId}`, {
          withCredentials: true,
        });
        setUser(data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
        toast.error(error?.response?.data?.message || "Failed to load user profile");
        onClose();
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUser();
    }
  }, [userId, onClose]);

  const getInitials = (fullName = "") => {
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0]?.[0] || "";
    const second = parts[1]?.[0] || "";
    return (first + second).toUpperCase() || (first || "").toUpperCase();
  };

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

  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md mx-4 glass-nova rounded-2xl overflow-hidden"
        style={{ boxShadow: '0 0 30px rgba(34, 211, 238, 0.2)' }}
      >
        {/* Header with close button */}
        <div className="p-4 border-b border-white/10" style={{ background: 'rgba(34, 211, 238, 0.05)' }}>
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              User Profile
            </h1>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm nova-transition text-white"
            >
              Close
            </button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative mb-3">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-blue-400/50 shadow-xl"
                />
              ) : (
                <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${getAvatarColor(user._id)} flex items-center justify-center text-white font-bold text-3xl ring-4 ring-blue-400/50 shadow-xl`}>
                  {getInitials(user.name)}
                </div>
              )}
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">{user.name}</h2>
          </div>

          {/* User Details */}
          <div className="space-y-3">
            {/* Email */}
            <div className="glass-nova rounded-xl p-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg" style={{ background: 'rgba(34, 211, 238, 0.2)' }}>
                  <FiMail style={{ color: '#22D3EE' }} size={16} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#94A3B8' }}>Email</p>
                  <p className="font-medium text-sm" style={{ color: '#E2E8F0' }}>{user.email}</p>
                </div>
              </div>
            </div>

            {/* Gender */}
            {user.gender && (
              <div className="glass-nova rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg" style={{ background: 'rgba(99, 102, 241, 0.2)' }}>
                    <FiUser style={{ color: '#6366F1' }} size={16} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#94A3B8' }}>Gender</p>
                    <p className="font-medium text-sm capitalize" style={{ color: '#E2E8F0' }}>{user.gender}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

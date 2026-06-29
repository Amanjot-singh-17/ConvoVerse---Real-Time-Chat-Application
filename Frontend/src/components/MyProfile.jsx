import React, { useRef, useState } from "react";
import { useAuth } from "../context/AuthProvider.jsx";
import axios from "axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiUpload, FiTrash2, FiX } from "react-icons/fi";

export default function MyProfile() {
  const { authUser, setAuthUser } = useAuth();
  const user = authUser?.user;
  const [open, setOpen] = useState(false);
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  if (!user) return null;

  const getInitials = (fullName = "") => {
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0]?.[0] || "";
    const second = parts[1]?.[0] || "";
    return (first + second).toUpperCase() || (first || "").toUpperCase();
  };

  const removePicture = async () => {
    try {
      setUploading(true);
      await axios.delete('/api/user/profile-picture');
      const updated = { ...authUser, user: { ...authUser.user, profilePicture: null } };
      setAuthUser(updated);
      localStorage.setItem('messenger', JSON.stringify(updated));
      toast.success('Profile picture removed');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to remove image');
    } finally {
      setUploading(false);
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    void uploadImage(file);
  };

  const uploadImage = async (file) => {
    try {
      setUploading(true);
      const form = new FormData();
      form.append("image", file);
      const { data } = await axios.post("/api/user/profile-picture", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile picture updated");
      // update auth state and localStorage
      const updated = { ...authUser, user: { ...authUser.user, profilePicture: data?.user?.profilePicture || null } };
      setAuthUser(updated);
      localStorage.setItem("messenger", JSON.stringify(updated));
      setPreviewUrl(null);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Trigger: small avatar button at top of left1 column */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="p-1 rounded-full nova-transition group relative"
        style={{
          background: 'rgba(34, 211, 238, 0.05)',
          border: '2px solid rgba(34, 211, 238, 0.3)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(34, 211, 238, 0.15)';
          e.currentTarget.style.borderColor = '#22D3EE';
          e.currentTarget.style.boxShadow = '0 0 20px rgba(34, 211, 238, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(34, 211, 238, 0.05)';
          e.currentTarget.style.borderColor = 'rgba(34, 211, 238, 0.3)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        aria-label="Open My Profile"
        title="My Profile"
      >
        {user.profilePicture ? (
          <img
            src={previewUrl || user.profilePicture}
            alt="My Avatar"
            className="w-11 h-11 rounded-full object-cover"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-500 via-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
            {getInitials(user.name)}
          </div>
        )}
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-[90%] max-w-md rounded-2xl glass-nova overflow-hidden" style={{ boxShadow: '0 0 30px rgba(34, 211, 238, 0.2)' }}>
            {/* Header */}
            <div className="p-4 border-b border-white/10" style={{ background: 'rgba(34, 211, 238, 0.05)' }}>
              <div className="flex items-center justify-between mb-3">
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  My Profile
                </h1>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close"
                >
                  <FiX size={18} />
                </button>
              </div>
              <div className="flex items-center gap-4">
                {user.profilePicture ? (
                  <img src={previewUrl || user.profilePicture} alt="avatar" className="w-16 h-16 rounded-full object-cover ring-4 ring-blue-400/50" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold ring-4 ring-blue-400/50">
                    {getInitials(user.name)}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-white">{user.name}</h3>
                  <p className="text-sm text-gray-300 flex items-center gap-1">
                    <FiMail size={12} />
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-5">
              {/* Profile picture upload */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <FiUser size={14} />
                  Profile Picture
                </h4>
                <div className="flex items-center gap-2">
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                  <button
                    type="button"
                    onClick={openFilePicker}
                    disabled={uploading}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600/20 border border-blue-400/30 text-blue-300 hover:bg-blue-600/30 disabled:opacity-60 transition-colors"
                  >
                    <FiUpload size={16} />
                    {uploading ? "Uploading..." : user.profilePicture ? "Change" : "Upload"}
                  </button>
                  {user.profilePicture && (
                    <button
                      type="button"
                      onClick={removePicture}
                      disabled={uploading}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-600/20 border border-red-400/30 text-red-300 hover:bg-red-600/30 disabled:opacity-60 transition-colors"
                    >
                      <FiTrash2 size={16} />
                      Remove
                    </button>
                  )}
                </div>
                {previewUrl && (
                  <p className="text-xs text-blue-400 mt-2">Uploading...</p>
                )}
              </div>

              {/* Gender */}
              {user.gender && (
                <div className="mb-4 bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-500/20 rounded-lg">
                      <FiUser className="text-purple-400" size={16} />
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs">Gender</p>
                      <p className="text-white font-medium text-sm capitalize">{user.gender}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Change Password */}
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => setShowChangePwd((v) => !v)}
                  className="flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <FiLock size={14} />
                  {showChangePwd ? "Hide" : "Change"} Password
                </button>

                {showChangePwd && (
                <div className="mt-3 grid gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-300 mb-1 block">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 placeholder-gray-500 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-300 mb-1 block">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 placeholder-gray-500 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="At least 6 characters"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-300 mb-1 block">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 placeholder-gray-500 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder="Repeat new password"
                    />
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowChangePwd(false);
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                      }}
                      className="px-4 py-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving || !currentPassword || !newPassword || !confirmPassword}
                      onClick={async () => {
                        if (newPassword !== confirmPassword) {
                          toast.error("Passwords do not match");
                          return;
                        }
                        try {
                          setSaving(true);
                          await axios.post("/api/user/change-password", {
                            currentPassword,
                            newPassword,
                            confirmPassword,
                          });
                          toast.success("Password changed successfully");
                          setShowChangePwd(false);
                          setCurrentPassword("");
                          setNewPassword("");
                          setConfirmPassword("");
                        } catch (e) {
                          toast.error(e?.response?.data?.message || "Failed to change password");
                        } finally {
                          setSaving(false);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                    >
                      {saving ? "Saving..." : "Save Password"}
                    </button>
                  </div>
                  <div className="mt-3 text-right">
                    <Link to="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Forgot password?
                    </Link>
                  </div>
                </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

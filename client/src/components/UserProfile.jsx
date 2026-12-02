import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  BellOff,
  Camera,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RotateCcw,
  Settings,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";
import Avatar from "./Avatar";
import { ChatState } from "../context/ChatProvider";
import { SERVER_URL, toastTheme } from "../constants";

const DEFAULT_PIC =
  "https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png";

const UserProfile = ({ user, onLogout }) => {
  const { setUser, chatPrefs, setSoundEnabled } = ChatState();
  const [showSettings, setShowSettings] = useState(false);

  const [name, setName] = useState(user?.name || "");
  const [pic, setPic] = useState(user?.pic || "");
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (showSettings && user) {
      setName(user.name || "");
      setPic(user.pic || "");
      setCurrentPassword("");
      setNewPassword("");
      setShowPasswordSection(false);
    }
  }, [showSettings, user]);

  const notifStatus =
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported";

  const requestDesktopNotif = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  };

  const handlePicUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warn("Please select an image file", toastTheme);
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      toast.warn("Image must be under 12 MB", toastTheme);
      return;
    }

    setUploadingPic(true);
    try {
      const formData = new FormData();
      formData.append("files", file);

      const res = await fetch(`${SERVER_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        body: formData,
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          res.status === 404
            ? "Upload endpoint not found — restart your backend server."
            : "Failed to upload image"
        );
      }
      if (!res.ok || !Array.isArray(data.files) || !data.files[0]?.url) {
        throw new Error(data?.message || "Failed to upload image");
      }

      setPic(data.files[0].url);
      toast.success("Photo uploaded — click Save changes to apply", toastTheme);
    } catch (error) {
      toast.error(error?.message || "Image upload failed", toastTheme);
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warn("Display name cannot be empty", toastTheme);
      return;
    }

    if (showPasswordSection && newPassword && newPassword.length < 8) {
      toast.warn("New password must be at least 8 characters", toastTheme);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        pic: pic || DEFAULT_PIC,
        ...(showPasswordSection && newPassword
          ? { currentPassword, newPassword }
          : {}),
      };

      const res = await fetch(`${SERVER_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let result = {};
      try {
        result = JSON.parse(rawText);
      } catch {
        throw new Error(
          res.status === 404
            ? "Profile endpoint not found — restart your backend server."
            : "Failed to update profile"
        );
      }
      if (!res.ok || !result?._id) {
        throw new Error(result?.message || "Failed to update profile");
      }

      localStorage.setItem("userInfo", JSON.stringify(result));
      setUser(result);
      toast.success("Profile updated", toastTheme);
      setShowSettings(false);
    } catch (error) {
      toast.error(error?.message || "Unable to update profile", toastTheme);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="px-3.5 py-3 border-t border-[rgba(148,163,184,0.12)] bg-[#070B14]/70 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition"
          title="Open account settings"
        >
          <Avatar
            src={user?.pic}
            name={user?.name}
            size="sm"
            online
            ringClass="ring-[#070B14]"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#F1F5F9] truncate">
              {user?.name || "Account"}
            </p>
            <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            title="Account settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] active:scale-95 transition"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F87171] hover:bg-[#F87171]/10 active:scale-95 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Account & Preferences Modal rendered in document.body */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showSettings && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0B1220] border border-[rgba(148,163,184,0.16)] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-[rgba(148,163,184,0.12)] bg-[#0B1220]/95 backdrop-blur-md">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#F1F5F9]">
                    Account settings
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Update your profile photo, name, and preferences
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  aria-label="Close settings"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="p-5 space-y-5">
                {/* Profile Picture Editor */}
                <div className="flex items-center gap-4 p-3.5 rounded-xl bg-[#101B2D]/60 border border-[rgba(148,163,184,0.12)]">
                  <div className="relative">
                    <Avatar
                      src={pic}
                      name={name || user?.name}
                      size="xl"
                      ringClass="ring-[#0B1220]"
                    />
                    <button
                      type="button"
                      disabled={uploadingPic}
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload photo"
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white flex items-center justify-center border-2 border-[#0B1220] shadow-md transition"
                    >
                      {uploadingPic ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Camera className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePicUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div>
                      <p className="text-xs font-semibold text-[#F1F5F9]">
                        Profile picture
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        JPG, PNG, or WebP up to 12 MB
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingPic}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 border border-[#3B82F6]/30 text-[11px] font-medium text-[#3B82F6] transition"
                      >
                        {uploadingPic ? "Uploading..." : "Change photo"}
                      </button>
                      {pic && pic !== DEFAULT_PIC && (
                        <button
                          type="button"
                          onClick={() => setPic(DEFAULT_PIC)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#070B14] hover:bg-[#111D30] border border-[rgba(148,163,184,0.14)] text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] transition"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Display Name & Email */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#94A3B8]">
                      Display name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#94A3B8]">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="w-full h-10 px-3.5 rounded-xl bg-[#070B14]/50 border border-[rgba(148,163,184,0.08)] text-xs text-[#64748B] cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Optional Password Change */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPasswordSection((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] hover:text-[#22D3EE] transition"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {showPasswordSection
                      ? "Hide password change"
                      : "Change password"}
                  </button>

                  {showPasswordSection && (
                    <div className="p-3.5 rounded-xl bg-[#070B14]/70 border border-[rgba(148,163,184,0.12)] space-y-2.5">
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Current password"
                          className="w-full h-9 px-3 pr-9 rounded-lg bg-[#0B1220] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((p) => !p)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F1F5F9]"
                        >
                          {showPass ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <input
                        type={showPass ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (min 8 characters)"
                        className="w-full h-9 px-3 rounded-lg bg-[#0B1220] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                  )}
                </div>

                {/* App Preferences */}
                <div className="space-y-2 pt-1 border-t border-[rgba(148,163,184,0.1)]">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] pt-2">
                    Preferences
                  </span>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#101B2D]/45 border border-[rgba(148,163,184,0.1)]">
                    <div className="flex items-center gap-2.5">
                      {chatPrefs.soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-[#3B82F6]" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-[#64748B]" />
                      )}
                      <div>
                        <p className="text-xs font-medium text-[#F1F5F9]">
                          Message sounds
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Play tone on incoming messages
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(!chatPrefs.soundEnabled)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${
                        chatPrefs.soundEnabled
                          ? "bg-[#3B82F6]"
                          : "bg-[#070B14] border border-[rgba(148,163,184,0.2)]"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                          chatPrefs.soundEnabled
                            ? "translate-x-5"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#101B2D]/45 border border-[rgba(148,163,184,0.1)]">
                    <div className="flex items-center gap-2.5">
                      {notifStatus === "granted" ? (
                        <Bell className="w-4 h-4 text-[#22D3EE]" />
                      ) : (
                        <BellOff className="w-4 h-4 text-[#64748B]" />
                      )}
                      <div>
                        <p className="text-xs font-medium text-[#F1F5F9]">
                          Desktop notifications
                        </p>
                        <p className="text-[11px] text-[#64748B] capitalize">
                          Status: {notifStatus}
                        </p>
                      </div>
                    </div>
                    {notifStatus === "default" && (
                      <button
                        type="button"
                        onClick={requestDesktopNotif}
                        className="px-2.5 py-1 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[11px] font-medium text-[#3B82F6] hover:bg-[#3B82F6]/25 transition"
                      >
                        Enable
                      </button>
                    )}
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="h-9 px-4 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingPic}
                    className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-95 disabled:opacity-60 text-xs font-medium text-white inline-flex items-center gap-2 transition shadow-[0_0_18px_rgba(59,130,246,0.3)]"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save changes"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </>
  );
};

export default UserProfile;

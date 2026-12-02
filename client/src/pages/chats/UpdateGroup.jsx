import React, { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search as SearchIcon, Settings2, X } from "lucide-react";
import { toast } from "react-toastify";
import { ChatState } from "../../context/ChatProvider";
import { SERVER_URL, toastTheme } from "../../constants";
import Chat from "../../components/Chat";
import ChatsLoader from "../../loaders/ChatsLoader";

const UpdateGroup = ({ show, setShow }) => {
  const [loader, setLoader] = useState(false);
  const { selectedChat, setSelectedChat, user, setGroups } = ChatState();
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [showResults, setShowResults] = useState(false);

  const fetchUsers = async (query) => {
    const URL = `${SERVER_URL}/api/users?search=${encodeURIComponent(query)}`;
    const response = await fetch(URL, {
      headers: { Authorization: `Bearer ${user.token}` },
    });
    const result = await response.json();
    if (!response.ok || !Array.isArray(result)) {
      throw new Error(result?.message || "Unable to search");
    }
    return result;
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) {
      toast.warn("Type a name or email to search", toastTheme);
      return;
    }
    setShowResults(true);
    setLoader(true);
    try {
      const users = await fetchUsers(search.trim());
      setData(users);
    } catch (error) {
      toast.error("Unable to search", toastTheme);
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  const addUser = async (name, id) => {
    const userFound = selectedChat?.users?.some((u) => u._id === id);
    if (userFound) {
      toast.error("Member already exists in group", toastTheme);
      return;
    }

    try {
      const URL = `${SERVER_URL}/api/chats/groupadd`;
      const response = await fetch(URL, {
        method: "PUT",
        body: JSON.stringify({
          chatId: selectedChat._id,
          userId: id,
        }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        toast.error(result?.message || "Failed to add member", toastTheme);
        return;
      }
      setSelectedChat(result);
      setGroups((prev) =>
        prev.map((g) => (g._id === result._id ? result : g))
      );
      toast.success("Member added", toastTheme);
      setSearch("");
      setShowResults(false);
    } catch (error) {
      toast.error(error.message, toastTheme);
      console.log(error);
    }
  };

  const removeUser = async (e, id) => {
    e.preventDefault();
    try {
      const URL = `${SERVER_URL}/api/chats/groupremove`;
      const response = await fetch(URL, {
        method: "PUT",
        body: JSON.stringify({
          chatId: selectedChat._id,
          userId: id,
        }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        toast.error(result?.message || "Failed to remove member", toastTheme);
        return;
      }
      setSelectedChat(result);
      setGroups((prev) =>
        prev.map((g) => (g._id === result._id ? result : g))
      );
      toast.success("Member removed", toastTheme);
    } catch (error) {
      toast.error(error.message, toastTheme);
      console.log(error);
    }
  };

  const renameGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) {
      toast.warn("Enter a new group name", toastTheme);
      return;
    }

    try {
      const URL = `${SERVER_URL}/api/chats/renamegroup`;
      const response = await fetch(URL, {
        method: "PUT",
        body: JSON.stringify({
          chatId: selectedChat._id,
          chatName: groupName.trim(),
        }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        toast.error(result?.message || "Failed to rename group", toastTheme);
        return;
      }
      setSelectedChat(result);
      setGroups((prev) =>
        prev.map((g) => (g._id === result._id ? result : g))
      );
      toast.success("Group renamed", toastTheme);
      setGroupName("");
    } catch (error) {
      toast.error(error.message, toastTheme);
      console.log(error);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {show && selectedChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShow(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#0B1220] border border-[rgba(148,163,184,0.16)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[rgba(148,163,184,0.12)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
                  <Settings2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#F1F5F9] capitalize">
                    {selectedChat.chatName}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Manage members and group settings
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShow(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#94A3B8]">
                  Members ({(selectedChat.users || []).length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedChat.users || []).map((member) => (
                    <span
                      key={member._id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#101B2D] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9]"
                    >
                      <span className="capitalize">{member.name}</span>
                      <button
                        type="button"
                        onClick={(e) => removeUser(e, member._id)}
                        className="text-[#94A3B8] hover:text-[#F87171] transition"
                        aria-label={`Remove ${member.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <form onSubmit={renameGroup} className="space-y-1.5">
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Rename group
                </label>
                <div className="flex items-center gap-2">
                  <input
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Enter new group name..."
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-95 text-xs font-medium text-white transition shrink-0 shadow-[0_0_16px_rgba(59,130,246,0.28)]"
                  >
                    Save
                  </button>
                </div>
              </form>

              <form onSubmit={handleSearch} className="space-y-1.5">
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Add member
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <SearchIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search people to add..."
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-xl bg-[#101B2D] hover:bg-[#111D30] border border-[rgba(148,163,184,0.16)] text-xs font-medium text-[#F1F5F9] transition shrink-0"
                  >
                    Find
                  </button>
                </div>
              </form>

              {showResults && (
                <div className="max-h-48 overflow-y-auto rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.12)] p-1 space-y-0.5">
                  {loader ? (
                    <ChatsLoader />
                  ) : data.length === 0 ? (
                    <p className="text-xs text-[#64748B] text-center py-4">
                      No matching users found
                    </p>
                  ) : (
                    data.map((value) => (
                      <button
                        type="button"
                        key={value._id}
                        onClick={() => addUser(value.name, value._id)}
                        className="w-full block text-left"
                      >
                        <Chat
                          name={value.name}
                          src={value.pic}
                          subText={value.email}
                        />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default UpdateGroup;

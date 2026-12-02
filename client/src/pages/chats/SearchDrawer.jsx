import React, { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search as SearchIcon, X } from "lucide-react";
import { toast } from "react-toastify";
import { SERVER_URL, toastTheme } from "../../constants";
import { ChatState } from "../../context/ChatProvider";
import Chat from "../../components/Chat";
import ChatsLoader from "../../loaders/ChatsLoader";

const SearchDrawer = ({ showSearch, searchFun, onSelectChat }) => {
  const [loader, setLoader] = useState(false);
  const { user, setSelectedChat, chats, setChats, setMessages, onlineUsers } =
    ChatState();
  const [search, setSearch] = useState("");
  const [data, setData] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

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

  const fetchChat = async (id, name) => {
    try {
      const URL = `${SERVER_URL}/api/chats`;
      const response = await fetch(URL, {
        method: "POST",
        body: JSON.stringify({ userId: id, chatName: name }),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        throw new Error(result?.message || "Unable to open chat");
      }
      return result;
    } catch (error) {
      toast.error("Unable to open chat", toastTheme);
      console.log(error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) {
      toast.warn("Type a name or email to search", toastTheme);
      return;
    }
    setLoader(true);
    setHasSearched(true);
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

  const fetchCurrentChats = async (id) => {
    try {
      const URL = `${SERVER_URL}/api/messages/${id}`;
      const response = await fetch(URL, {
        method: "GET",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result)) {
        throw new Error(result?.message || "Unable to load messages");
      }
      setMessages(() => result);
    } catch (error) {
      toast.error(error.message, toastTheme);
    }
  };

  const accessChat = async (id, name) => {
    const chat = await fetchChat(id, name);
    if (!chat || !chat._id) return;
    await fetchCurrentChats(chat._id);
    setSelectedChat(chat);
    if (!chats.find((c) => c._id === chat._id)) setChats([chat, ...chats]);
    onSelectChat?.();
    searchFun();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {showSearch && (
        <div className="fixed inset-0 z-40 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={searchFun}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: -32, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -32, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-50 flex flex-col w-full max-w-[380px] h-full bg-[#0A1020] border-r border-[rgba(148,163,184,0.14)] shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-[rgba(148,163,184,0.12)] shrink-0">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#F1F5F9]">
                  New conversation
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  Search users by name or email
                </p>
              </div>
              <button
                type="button"
                onClick={searchFun}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSearch}
              className="p-4 border-b border-[rgba(148,163,184,0.1)]"
            >
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <SearchIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] transition"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-95 text-xs font-medium text-white transition shrink-0 shadow-[0_0_16px_rgba(59,130,246,0.28)]"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loader ? (
                <ChatsLoader />
              ) : data.length === 0 ? (
                <div className="py-12 text-center px-6">
                  <p className="text-xs text-[#64748B]">
                    {hasSearched
                      ? "No users found matching that query."
                      : "Enter a name or email above to find people."}
                  </p>
                </div>
              ) : (
                data.map((value) => (
                  <button
                    type="button"
                    key={value._id}
                    onClick={() => accessChat(value._id, value.name)}
                    className="w-full block text-left"
                  >
                    <Chat
                      name={value.name}
                      src={value.pic}
                      subText={value.email}
                      online={onlineUsers.includes(value._id)}
                    />
                  </button>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default SearchDrawer;

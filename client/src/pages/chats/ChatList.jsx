import React, { useCallback, useEffect, useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import { toast } from "react-toastify";
import Chat from "../../components/Chat";
import { ChatState } from "../../context/ChatProvider";
import {
  SERVER_URL,
  fetchChatName,
  formatMessageTime,
  getChatUser,
  toastTheme,
} from "../../constants";
import ChatsLoader from "../../loaders/ChatsLoader";

const ChatList = ({ chatFun, activeNav = "all", filterQuery = "", onSearchClick }) => {
  const {
    chats,
    user,
    setChats,
    selectedChat,
    setSelectedChat,
    setMessages,
    notification,
    setNotification,
    onlineUsers,
    chatPrefs,
  } = ChatState();

  const [loading, setLoading] = useState(true);

  const fetchChats = useCallback(async () => {
    if (!user?.token) return;
    try {
      const URL = `${SERVER_URL}/api/chats`;
      const response = await fetch(URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.message || "Unable to get chats");
      }
      setChats(data);
    } catch (error) {
      toast.error("Unable to get chats", toastTheme);
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [setChats, user?.token]);

  const fetchCurrentChats = async (id) => {
    try {
      const URL = `${SERVER_URL}/api/messages/${id}`;
      const response = await fetch(URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.message || "Unable to load messages");
      }
      setMessages(() => data);
    } catch (error) {
      toast.error(error.message, toastTheme);
    }
  };

  const clickChat = async (chat) => {
    setNotification((prev) => prev.filter((n) => n?.chat?._id !== chat._id));
    await fetchCurrentChats(chat._id);
    setSelectedChat(chat);
    chatFun();
  };

  const checkUnread = (id) => {
    let count = 0;
    notification.forEach((notif) => {
      if (notif?.chat?._id === id) {
        count += 1;
      }
    });
    return count;
  };

  useEffect(() => {
    fetchChats();
  }, [fetchChats, notification.length]);

  const filteredChats = chats
    .filter((chat) => {
      const isArchived = chatPrefs.archived.includes(chat._id);
      const isFavorite = chatPrefs.favorites.includes(chat._id);
      const unreadCount = checkUnread(chat._id);

      if (activeNav === "archived") return isArchived;
      if (isArchived) return false;
      if (activeNav === "unread") return unreadCount > 0;
      if (activeNav === "favorites") return isFavorite;
      return true;
    })
    .filter((chat) =>
      fetchChatName(chat, user)
        .toLowerCase()
        .includes(filterQuery.trim().toLowerCase())
    )
    .sort((a, b) => {
      const aPinned = chatPrefs.pinned.includes(a._id) ? 1 : 0;
      const bPinned = chatPrefs.pinned.includes(b._id) ? 1 : 0;
      return bPinned - aPinned;
    });

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="px-4 pt-3 pb-2 flex items-center justify-between shrink-0">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          {activeNav === "all"
            ? "All Messages"
            : activeNav === "unread"
            ? "Unread"
            : activeNav === "favorites"
            ? "Favorites"
            : "Archived"}
        </h2>
        <span className="text-[10px] font-mono text-[#64748B]">
          {filteredChats.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
        {loading ? (
          <ChatsLoader />
        ) : filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center px-6 py-12 space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-[#101B2D] border border-[rgba(148,163,184,0.14)] flex items-center justify-center text-[#3B82F6] shadow-[0_0_24px_rgba(59,130,246,0.12)]">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#F1F5F9]">
                {filterQuery
                  ? "No matching conversations"
                  : activeNav === "all"
                  ? "No conversations yet"
                  : `No ${activeNav} conversations`}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {filterQuery
                  ? "Try searching another name."
                  : activeNav === "all"
                  ? "Find someone to start messaging."
                  : "Pin, star, or archive chats from the conversation menu."}
              </p>
            </div>
            {!filterQuery && activeNav === "all" && (
              <button
                type="button"
                onClick={onSearchClick}
                className="px-3.5 py-1.5 rounded-xl bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 border border-[#3B82F6]/30 text-xs font-medium text-[#3B82F6] transition"
              >
                New conversation
              </button>
            )}
          </div>
        ) : (
          filteredChats.map((chat) => {
            const otherUser = getChatUser(chat, user);
            const isOnline = otherUser?._id
              ? onlineUsers.includes(otherUser._id)
              : false;
            const latest = chat.latestMessage;
            const preview = latest
              ? latest.messageType && latest.messageType !== "text"
                ? `Attachment: ${latest.mediaName || "file"}`
                : latest.content
              : "Start the conversation";

            return (
              <button
                type="button"
                onClick={() => clickChat(chat)}
                key={chat._id}
                className="w-full block text-left focus:outline-none active:scale-[0.99] transition-transform"
              >
                <Chat
                  name={fetchChatName(chat, user)}
                  src={otherUser?.pic}
                  subText={preview}
                  time={formatMessageTime(latest?.updatedAt || chat.updatedAt)}
                  count={checkUnread(chat._id)}
                  active={selectedChat?._id === chat._id}
                  online={isOnline}
                  pinned={chatPrefs.pinned.includes(chat._id)}
                  favorite={chatPrefs.favorites.includes(chat._id)}
                  muted={chatPrefs.muted.includes(chat._id)}
                />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatList;

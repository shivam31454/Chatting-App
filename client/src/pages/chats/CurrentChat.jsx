import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import EmojiPicker from "emoji-picker-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  Archive,
  ArrowLeft,
  Bell,
  BellOff,
  MessageSquarePlus,
  MoreVertical,
  PanelRight,
  Paperclip,
  Pin,
  Search as SearchIcon,
  SendHorizonal,
  Settings2,
  Smile,
  Star,
  Users,
  X,
} from "lucide-react";
import ChatBubble from "../../components/ChatBubble";
import Avatar from "../../components/Avatar";
import Uploadcare from "../../components/UploadCare";
import UpdateGroup from "./UpdateGroup";
import ContactPanel from "./ContactPanel";
import { ChatState } from "../../context/ChatProvider";
import {
  SERVER_URL,
  fetchChatName,
  formatDateSeparator,
  formatLastSeen,
  getChatUser,
  toastTheme,
} from "../../constants";
import { received } from "../../assets";

var selectedChatCompare;

const CurrentChat = ({ onBack, onSearchClick }) => {
  const {
    user,
    selectedChat,
    setSelectedChat,
    setChats,
    messages,
    setMessages,
    setNotification,
    onlineUsers,
    setOnlineUsers,
    replyingTo,
    setReplyingTo,
    editingMessage,
    setEditingMessage,
    chatPrefs,
    togglePin,
    toggleFavorite,
    toggleArchive,
    toggleMute,
    socket,
  } = ChatState();

  const [showUpdateDiv, setShowUpdateDiv] = useState(false);
  const [showContactPanel, setShowContactPanel] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [searchInChat, setSearchInChat] = useState("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showFileUploadOption, setShowFileUploadOption] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [online, setOnline] = useState(false);
  const [typing, setTyping] = useState(false);

  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const chatPrefsRef = useRef(chatPrefs);
  chatPrefsRef.current = chatPrefs;

  const showBrowserNotification = (message) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`New message from ${message?.sender?.name || "User"}`, {
        body:
          message.messageType && message.messageType !== "text"
            ? `Sent an attachment: ${message.mediaName || "file"}`
            : message.content,
        icon: "/chat.png",
      });
    }
  };

  useEffect(() => {
    if (!user?._id || !user?.token) return;

    const s = io(SERVER_URL || undefined, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      auth: { token: user.token },
    });
    socket.current = s;

    s.emit("setup", user._id);

    s.on("onlineusers", (users) => {
      setOnlineUsers(users);
    });

    s.on("typing", (typingUserId) => {
      if (
        !selectedChatCompare?.users?.some(
          (u) => String(u?._id) === String(typingUserId)
        )
      ) {
        return;
      }
      setTyping(true);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        setTyping(false);
      }, 2000);
    });

    s.on("message received", (newMessageReceived) => {
      const chatId = newMessageReceived.chat?._id;
      const isMuted = chatPrefsRef.current.muted.includes(chatId);
      const soundOn = chatPrefsRef.current.soundEnabled;

      setChats((prev) =>
        prev.map((c) =>
          c._id === chatId ? { ...c, latestMessage: newMessageReceived } : c
        )
      );

      if (!selectedChatCompare || selectedChatCompare._id !== chatId) {
        setNotification((prev) => {
          if (prev.some((n) => n._id === newMessageReceived._id)) {
            return prev;
          }
          if (!isMuted) {
            showBrowserNotification(newMessageReceived);
          }
          return [newMessageReceived, ...prev];
        });
      } else {
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMessageReceived._id)) {
            return prev;
          }
          return [...prev, newMessageReceived];
        });
        if (!isMuted && soundOn && String(newMessageReceived?.sender?._id) !== String(user._id)) {
          new Audio(received).play().catch(() => {});
        }
      }
    });

    s.on("message updated", (updatedMsg) => {
      if (
        selectedChatCompare &&
        selectedChatCompare._id === updatedMsg.chat?._id
      ) {
        setMessages((prev) =>
          prev.map((m) => (m._id === updatedMsg._id ? updatedMsg : m))
        );
      }
      setChats((prev) =>
        prev.map((c) =>
          c._id === updatedMsg.chat?._id &&
          c.latestMessage?._id === updatedMsg._id
            ? { ...c, latestMessage: updatedMsg }
            : c
        )
      );
    });

    s.on("message deleted", (payload) => {
      if (selectedChatCompare && selectedChatCompare._id === payload.chatId) {
        setMessages((prev) => prev.filter((m) => m._id !== payload._id));
      }
    });

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      s.disconnect();
      socket.current = null;
    };
  }, [user?._id, user?.token, setChats, setMessages, setNotification, setOnlineUsers, socket]);

  useEffect(() => {
    selectedChatCompare = selectedChat;
    setSearchInChat("");
    setShowSearchBar(false);
    setShowFileUploadOption(false);
    setShowEmojiPicker(false);
    setShowMoreMenu(false);
    setReplyingTo(null);
    setEditingMessage(null);
    setNewMessage("");
  }, [selectedChat, setReplyingTo, setEditingMessage]);

  useEffect(() => {
    if (
      !selectedChat ||
      !Array.isArray(selectedChat.users) ||
      onlineUsers.length === 0
    ) {
      setOnline(false);
      return;
    }

    const isOtherOnline = selectedChat.users.some(
      (u) => u?._id !== user?._id && onlineUsers.includes(u?._id)
    );
    setOnline(isOtherOnline);
  }, [selectedChat, onlineUsers, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedChat?._id]);

  const resizeTextarea = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  };

  const handleChange = (e) => {
    setNewMessage(e.target.value);
    resizeTextarea(e.target);
    if (!selectedChat?.users || !socket.current) return;
    selectedChat.users.forEach((u) => {
      if (u?._id && u._id !== user?._id) {
        socket.current.emit("typing", u._id);
      }
    });
  };

  const sendMessage = async (contentToSend) => {
    if (!contentToSend || !contentToSend.trim()) {
      toast.warn("Write a message first", toastTheme);
      return;
    }

    if (editingMessage) {
      try {
        const response = await fetch(
          `${SERVER_URL}/api/messages/item/${editingMessage._id}`,
          {
            method: "PUT",
            body: JSON.stringify({ content: contentToSend.trim() }),
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${user.token}`,
            },
          }
        );
        const result = await response.json();
        if (!response.ok || !result?._id) {
          toast.error(result?.message || "Failed to edit message", toastTheme);
          return;
        }
        setMessages((prev) =>
          prev.map((m) => (m._id === result._id ? result : m))
        );
        socket.current?.emit("message updated", result);
        setEditingMessage(null);
      } catch (error) {
        toast.error(error.message, toastTheme);
      }
      return;
    }

    try {
      const URL = `${SERVER_URL}/api/messages`;
      const body = {
        chatId: selectedChat._id,
        content: contentToSend.trim(),
        messageType: "text",
        mediaName: "none",
        ...(replyingTo?._id ? { replyTo: replyingTo._id } : {}),
      };
      const response = await fetch(URL, {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });
      const result = await response.json();
      if (!response.ok || !result?._id) {
        toast.error(result?.message || "Failed to send message", toastTheme);
        return;
      }
      setMessages((prev) => [...prev, result]);
      setChats((prev) =>
        prev.map((c) =>
          c._id === selectedChat._id ? { ...c, latestMessage: result } : c
        )
      );
      socket.current?.emit("new message", result);
      setReplyingTo(null);
    } catch (error) {
      toast.error(error.message, toastTheme);
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!newMessage.trim()) return;
    const contentToSend = newMessage;
    setNewMessage("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setShowEmojiPicker(false);
    sendMessage(contentToSend);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text || "");
      toast.success("Copied to clipboard", toastTheme);
    } catch {
      toast.error("Unable to copy", toastTheme);
    }
  };

  const handleEditMessage = (msg) => {
    setReplyingTo(null);
    setEditingMessage(msg);
    setNewMessage(msg.content || "");
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        resizeTextarea(textareaRef.current);
      }
    }, 0);
  };

  const handleDeleteMessage = async (msg) => {
    try {
      const response = await fetch(
        `${SERVER_URL}/api/messages/item/${msg._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      const result = await response.json();
      if (!response.ok) {
        toast.error(result?.message || "Unable to delete message", toastTheme);
        return;
      }
      setMessages((prev) => prev.filter((m) => m._id !== msg._id));
      setChats((prev) =>
        prev.map((c) =>
          c._id === selectedChat._id
            ? { ...c, latestMessage: result.latestMessage }
            : c
        )
      );
      socket.current?.emit("message deleted", {
        _id: msg._id,
        chatId: selectedChat._id,
        users: selectedChat.users,
        senderId: user._id,
      });
    } catch (error) {
      toast.error(error?.message || "Unable to delete message", toastTheme);
    }
  };

  const displayedMessages = searchInChat.trim()
    ? (messages || []).filter((m) =>
        (m.content || "").toLowerCase().includes(searchInChat.toLowerCase())
      )
    : messages || [];

  if (!selectedChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#070B14] relative overflow-hidden">
        <div className="w-80 h-80 rounded-full bg-[#3B82F6]/[0.08] blur-[120px] pointer-events-none absolute" />
        <div className="relative z-10 max-w-sm space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#0B1220] border border-[#3B82F6]/30 flex items-center justify-center shadow-[0_0_32px_rgba(59,130,246,0.18)]">
            <MessageSquarePlus className="w-6 h-6 text-[#3B82F6]" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">
              ChatKaro
            </h2>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Select a conversation from the sidebar or start a new thread to
              experience real-time messaging.
            </p>
          </div>
          <button
            type="button"
            onClick={onSearchClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-[0.98] text-xs font-medium text-white transition shadow-[0_0_22px_rgba(59,130,246,0.3)]"
          >
            <SearchIcon className="w-3.5 h-3.5" />
            New conversation
          </button>
        </div>
      </div>
    );
  }

  const otherUser = getChatUser(selectedChat, user);
  const chatTitle = fetchChatName(selectedChat, user);
  const isPinned = chatPrefs.pinned.includes(selectedChat._id);
  const isFavorite = chatPrefs.favorites.includes(selectedChat._id);
  const isArchived = chatPrefs.archived.includes(selectedChat._id);
  const isMuted = chatPrefs.muted.includes(selectedChat._id);

  return (
    <>
      <div className="relative flex flex-col flex-1 h-full min-w-0 min-h-0 bg-[#070B14]">
        <UpdateGroup show={showUpdateDiv} setShow={setShowUpdateDiv} />

        {/* Sticky Chat Header */}
        <header className="h-16 px-4 flex items-center justify-between border-b border-[rgba(148,163,184,0.12)] midnight-glass shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="md:hidden w-8 h-8 -ml-1 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] transition"
              aria-label="Back to chats"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <Avatar
              src={selectedChat.isGroupChat ? null : otherUser?.pic}
              name={chatTitle}
              size="md"
              online={!selectedChat.isGroupChat && online}
              ringClass="ring-[#0B1220]"
              icon={
                selectedChat.isGroupChat ? (
                  <Users className="w-4 h-4" />
                ) : null
              }
            />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-semibold text-[#F1F5F9] truncate capitalize">
                  {chatTitle}
                </h2>
                {isMuted && (
                  <BellOff className="w-3 h-3 text-[#64748B] shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                {typing ? (
                  <span className="text-[#22D3EE] font-medium inline-flex items-center gap-1">
                    typing
                    <span className="inline-flex gap-0.5">
                      <span className="w-1 h-1 rounded-full bg-[#22D3EE] animate-bounce" />
                      <span
                        className="w-1 h-1 rounded-full bg-[#22D3EE] animate-bounce"
                        style={{ animationDelay: "0.12s" }}
                      />
                      <span
                        className="w-1 h-1 rounded-full bg-[#22D3EE] animate-bounce"
                        style={{ animationDelay: "0.24s" }}
                      />
                    </span>
                  </span>
                ) : selectedChat.isGroupChat ? (
                  <span className="text-[#94A3B8]">
                    {selectedChat.users?.length || 0} members
                    {online ? " · active now" : ""}
                  </span>
                ) : online ? (
                  <span className="text-[#22C55E] font-medium">Online</span>
                ) : (
                  <span className="text-[#64748B]">
                    {formatLastSeen(
                      selectedChat.latestMessage?.updatedAt ||
                        selectedChat.updatedAt
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 relative">
            {showSearchBar ? (
              <div className="flex items-center h-8 px-2 rounded-lg bg-[#070B14] border border-[rgba(148,163,184,0.16)] focus-within:border-[#3B82F6] w-28 sm:w-52">
                <SearchIcon className="w-3.5 h-3.5 text-[#64748B] mr-1.5 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchInChat}
                  onChange={(e) => setSearchInChat(e.target.value)}
                  placeholder="Search messages..."
                  className="w-full bg-transparent text-xs text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchInChat("");
                    setShowSearchBar(false);
                  }}
                  className="text-[#64748B] hover:text-[#F1F5F9] ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSearchBar(true)}
                title="Search messages"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] active:scale-95 transition"
              >
                <SearchIcon className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowContactPanel((prev) => !prev)}
              title="Toggle contact info"
              className={`w-8 h-8 rounded-lg flex items-center justify-center active:scale-95 transition ${
                showContactPanel
                  ? "bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30"
                  : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D]"
              }`}
            >
              <PanelRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowMoreMenu((prev) => !prev)}
              title="Conversation options"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D] active:scale-95 transition"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-11 w-48 rounded-xl bg-[#0B1220] border border-[rgba(148,163,184,0.16)] shadow-2xl p-1.5 z-30"
                >
                  <button
                    type="button"
                    onClick={() => {
                      togglePin(selectedChat._id);
                      setShowMoreMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    <Pin className="w-3.5 h-3.5 text-[#22D3EE]" />
                    {isPinned ? "Unpin conversation" : "Pin conversation"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleFavorite(selectedChat._id);
                      setShowMoreMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    <Star
                      className={`w-3.5 h-3.5 text-amber-400 ${
                        isFavorite ? "fill-amber-400" : ""
                      }`}
                    />
                    {isFavorite ? "Remove from favorites" : "Add to favorites"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleMute(selectedChat._id);
                      setShowMoreMenu(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    {isMuted ? (
                      <Bell className="w-3.5 h-3.5 text-[#3B82F6]" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5 text-[#94A3B8]" />
                    )}
                    {isMuted ? "Unmute notifications" : "Mute notifications"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleArchive(selectedChat._id);
                      setShowMoreMenu(false);
                      if (!isArchived) setSelectedChat(null);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#F1F5F9] hover:bg-[#101B2D] transition"
                  >
                    <Archive className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {isArchived ? "Unarchive chat" : "Archive chat"}
                  </button>

                  {selectedChat.isGroupChat &&
                    selectedChat.groupAdmin?._id === user?._id && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowUpdateDiv(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#3B82F6] hover:bg-[#101B2D] transition border-t border-[rgba(148,163,184,0.1)] mt-1 pt-2"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Group settings
                      </button>
                    )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 min-h-0">
          {displayedMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#94A3B8]">
                  {searchInChat
                    ? "No messages match your search."
                    : "No messages yet."}
                </p>
                {!searchInChat && (
                  <p className="text-[11px] text-[#64748B]">
                    Send a message below to start the conversation.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              {displayedMessages.map((message, index) => {
                const prev = displayedMessages[index - 1];
                const currentDate = formatDateSeparator(
                  message?.createdAt || message?.updatedAt
                );
                const prevDate = prev
                  ? formatDateSeparator(prev?.createdAt || prev?.updatedAt)
                  : null;
                const showDateSeparator =
                  currentDate && currentDate !== prevDate;

                const isSameSender =
                  !showDateSeparator &&
                  prev?.sender?._id &&
                  message?.sender?._id &&
                  prev.sender._id === message.sender._id;

                return (
                  <div key={message._id || index}>
                    {showDateSeparator && (
                      <div className="flex items-center justify-center my-4">
                        <span className="px-3 py-1 rounded-full bg-[#0B1220] border border-[rgba(148,163,184,0.12)] text-[10px] font-mono text-[#94A3B8]">
                          {currentDate}
                        </span>
                      </div>
                    )}

                    <ChatBubble
                      message={message}
                      position={
                        message.sender?._id === user._id ? "end" : "start"
                      }
                      showAvatar={!isSameSender}
                      isGrouped={isSameSender}
                      isGroup={selectedChat.isGroupChat}
                      isRecipientOnline={online}
                      onReply={(m) => {
                        setEditingMessage(null);
                        setReplyingTo(m);
                        textareaRef.current?.focus();
                      }}
                      onCopy={handleCopyMessage}
                      onEdit={handleEditMessage}
                      onDelete={handleDeleteMessage}
                    />
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Tactile Composer */}
        <div className="px-4 sm:px-6 pb-4 pt-2 shrink-0 relative">
          {showFileUploadOption && (
            <div className="absolute bottom-24 left-4 sm:left-6 z-20">
              <Uploadcare
                socket={socket.current}
                selectedChat={selectedChat}
                setShowFileUploadOption={setShowFileUploadOption}
              />
            </div>
          )}

          {showEmojiPicker && (
            <div className="absolute bottom-24 left-4 sm:left-14 z-20 shadow-2xl rounded-2xl overflow-hidden border border-[rgba(148,163,184,0.16)]">
              <EmojiPicker
                theme="dark"
                height={360}
                width={310}
                onEmojiClick={(emojiData) => {
                  setNewMessage((prev) => prev + emojiData.emoji);
                  textareaRef.current?.focus();
                }}
              />
            </div>
          )}

          <div className="rounded-2xl bg-[#0B1220] border border-[rgba(148,163,184,0.14)] focus-within:border-[#3B82F6]/60 focus-within:shadow-[0_0_24px_rgba(59,130,246,0.14)] transition-all overflow-hidden">
            {/* Reply or Edit Context Banner */}
            {(replyingTo || editingMessage) && (
              <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#101B2D]/80 border-b border-[rgba(148,163,184,0.1)] text-xs">
                <div className="min-w-0 border-l-2 border-[#22D3EE] pl-2.5">
                  <p className="text-[11px] font-semibold text-[#22D3EE]">
                    {editingMessage
                      ? "Editing message"
                      : `Replying to ${replyingTo?.sender?.name || "message"}`}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] truncate">
                    {(editingMessage || replyingTo)?.messageType &&
                    (editingMessage || replyingTo)?.messageType !== "text"
                      ? `Attachment: ${
                          (editingMessage || replyingTo)?.mediaName || "file"
                        }`
                      : (editingMessage || replyingTo)?.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(null);
                    setEditingMessage(null);
                    if (editingMessage) setNewMessage("");
                  }}
                  className="text-[#64748B] hover:text-[#F1F5F9] p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 px-3 py-2.5"
            >
              <button
                type="button"
                onClick={() => {
                  setShowEmojiPicker(false);
                  setShowFileUploadOption((prev) => !prev);
                }}
                title="Attach file"
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition active:scale-95 ${
                  showFileUploadOption
                    ? "bg-[#3B82F6]/20 text-[#22D3EE]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D]"
                }`}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowFileUploadOption(false);
                  setShowEmojiPicker((prev) => !prev);
                }}
                title="Emoji picker"
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition active:scale-95 ${
                  showEmojiPicker
                    ? "bg-[#3B82F6]/20 text-[#22D3EE]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#101B2D]"
                }`}
              >
                <Smile className="w-4 h-4" />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={newMessage}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Write a message..."
                className="flex-1 bg-transparent text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none resize-none py-1.5 px-1 max-h-32 leading-relaxed"
              />

              <button
                type="submit"
                disabled={!newMessage.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-95 disabled:bg-[#101B2D] disabled:from-[#101B2D] disabled:to-[#101B2D] disabled:text-[#64748B] disabled:shadow-none text-white flex items-center justify-center transition shrink-0 shadow-[0_0_18px_rgba(59,130,246,0.35)]"
              >
                <SendHorizonal className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL – Contact Information */}
      <ContactPanel
        show={showContactPanel}
        onClose={() => setShowContactPanel(false)}
        searchInChat={searchInChat}
        setSearchInChat={setSearchInChat}
        onOpenGroupSettings={() => setShowUpdateDiv(true)}
      />
    </>
  );
};

export default CurrentChat;

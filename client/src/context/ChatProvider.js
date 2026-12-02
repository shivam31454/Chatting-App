import { createContext, useContext, useEffect, useRef, useState } from "react";

const ChatContext = createContext();

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("userInfo")) || null;
  } catch {
    return null;
  }
};

const defaultPrefs = {
  pinned: [],
  favorites: [],
  archived: [],
  muted: [],
  soundEnabled: true,
};

const loadPrefs = (userId) => {
  if (!userId) return defaultPrefs;
  try {
    const raw = localStorage.getItem(`mb_prefs_${userId}`);
    if (!raw) return defaultPrefs;
    return { ...defaultPrefs, ...JSON.parse(raw) };
  } catch {
    return defaultPrefs;
  }
};

const ChatProvider = ({ children }) => {
  const [groups, setGroups] = useState([]);
  const [user, setUser] = useState(getStoredUser);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notification, setNotification] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [chatPrefs, setChatPrefs] = useState(() => loadPrefs(getStoredUser()?._id));
  const socket = useRef(null);

  useEffect(() => {
    setChatPrefs(loadPrefs(user?._id));
  }, [user?._id]);

  useEffect(() => {
    if (!user?._id) return;
    try {
      localStorage.setItem(`mb_prefs_${user._id}`, JSON.stringify(chatPrefs));
    } catch {
      // ignore storage quota errors
    }
  }, [chatPrefs, user?._id]);

  const togglePrefList = (key, chatId) => {
    if (!chatId) return;
    setChatPrefs((prev) => {
      const list = prev[key] || [];
      const exists = list.includes(chatId);
      return {
        ...prev,
        [key]: exists ? list.filter((id) => id !== chatId) : [...list, chatId],
      };
    });
  };

  const togglePin = (chatId) => togglePrefList("pinned", chatId);
  const toggleFavorite = (chatId) => togglePrefList("favorites", chatId);
  const toggleArchive = (chatId) => togglePrefList("archived", chatId);
  const toggleMute = (chatId) => togglePrefList("muted", chatId);
  const setSoundEnabled = (enabled) =>
    setChatPrefs((prev) => ({ ...prev, soundEnabled: Boolean(enabled) }));

  return (
    <ChatContext.Provider
      value={{
        user,
        setUser,
        selectedChat,
        setSelectedChat,
        chats,
        setChats,
        groups,
        setGroups,
        messages,
        setMessages,
        notification,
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
        setSoundEnabled,
        socket,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const ChatState = () => {
  return useContext(ChatContext);
};

export default ChatProvider;

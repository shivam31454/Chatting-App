const rawServerUrl =
  process.env.REACT_APP_SERVER_PORT ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000");
const SERVER_URL = rawServerUrl.replace(/\/+$/, "");

const toastTheme = {
  position: "top-right",
  autoClose: 2200,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: "dark",
};

const fetchChatName = (chat, user) => {
  if (!chat) return "";
  if (chat.isGroupChat) {
    return chat.chatName || "Group";
  }
  if (!Array.isArray(chat.users) || chat.users.length === 0) {
    return chat.chatName || "Chat";
  }
  const otherUser = chat.users.find((u) => u?._id !== user?._id) || chat.users[0];
  return otherUser?.name || chat.chatName || "Chat";
};

const getChatUser = (chat, user) => {
  if (!chat || chat.isGroupChat || !Array.isArray(chat.users)) return null;
  return chat.users.find((u) => u?._id !== user?._id) || chat.users[0] || null;
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatMessageTime = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateSeparator = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfDate) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

const formatLastSeen = (isoDate) => {
  if (!isoDate) return "Offline";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Offline";
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (sameDay) return `Last active today at ${time}`;
  const day = date.toLocaleDateString([], { month: "short", day: "numeric" });
  return `Last active ${day} at ${time}`;
};

export {
  SERVER_URL,
  toastTheme,
  fetchChatName,
  getChatUser,
  getInitials,
  formatMessageTime,
  formatDateSeparator,
  formatLastSeen,
};
